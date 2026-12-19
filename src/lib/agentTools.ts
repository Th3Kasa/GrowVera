/**
 * The tools Grokbot agents call over HTTP (POST /api/agent/<tool>). Anything
 * touching clients, money or production goes through here, never through a
 * bot's own email/Stripe/GitHub connector, because the rules live in code:
 *
 *  - per-role allowlist (a bot can only call its own tools)
 *  - per-role daily caps per tool (counted from AgentLog)
 *  - master kill switch (Settings agents_enabled / env AGENTS_ENABLED)
 *  - recipients limited to the lead's own email; throttle + suppression in src/lib/clientMail
 *  - refunds capped at what was paid, once (src/lib/refund)
 *  - repo changes only as PRs, only on allowed paths, gated by CI
 *  - Stripe-only statuses (audit_paid) can't be set by a bot
 *  - founding free audits capped at FOUNDING_FREE_AUDITS
 *  - founding.* tools (Founding Offer count): client-safe output only, never the webhook secret, salt or homeowner details
 *    (founding.showed sets or clears ShowedAt on a visit; the Meta lead webhook and instant reply live in src/app/api/founding-meta)
 *    (founding.stages and founding.stage_update track the trial stages F0 to F6 in D1; blocker, note and link reject emails and phones)
 *  - clients.* tools (Client CRM and per-service delivery tracker, src/lib/clientCrm.ts, D1 only): installer business data only;
 *    free text (notes, next action, blocker, evidence) rejects emails and phones so no homeowner details are stored
 *
 * Spec for importing into Grokbot: public/agent-openapi.json.
 */
import { listRecords, createRecords, isConfigured, TABLES, eq, withinHours, type Where } from "./store";
import { getClient, updateClient, listByStatus, type ClientFields } from "./clients";
import { sendClientEmail } from "./clientMail";
import { refundAudit } from "./refund";
import { dispatchDelivery, dispatchLeadEngine, GITHUB_USER_AGENT } from "./dispatch";
import { getSetting, setSetting, agentsEnabled } from "./settings";
import { getSummary } from "./dashboard";
import { notifyFounder } from "./notify";
import { FOUNDING_FREE_AUDITS, paidAuditEnabled } from "./tiers";
import { EXCLUDE_REASONS, summarise, type ExcludeReason } from "./founding";
import { clientSafeCount, createFoundingClient, foundingReady, getClientById, getClientByPageId, listClients, listLeads, listVisits, pauseClient, publicClient, setVisitShowed, setVisitState } from "./foundingStore";
import { ensureStages, redactContactDeep, stageView, updateStage, validateStageUpdate } from "./foundingStages";
import * as crm from "./clientCrm";
import type { Role } from "./agentAuth";

type Args = Record<string, unknown>;
export interface ToolResult {
  status: number;
  body: unknown;
}

interface Tool {
  roles: Role[] | "all";
  /** Max successful calls per role per 24h. */
  dailyCap?: number;
  /** Read-only tools keep working when agents are paused. */
  readOnly?: boolean;
  run(args: Args, role: Role): Promise<ToolResult>;
}

const ok = (body: unknown): ToolResult => ({ status: 200, body });
const bad = (error: string, status = 400): ToolResult => ({ status, body: { error } });
const str = (v: unknown, max = 5000) => (typeof v === "string" ? v.trim().slice(0, max) : "");

/** Strip heavy/secret fields before returning a record to a bot. */
function slim(f: ClientFields) {
  const { AuditData, ReportKey, PromptSet, ...rest } = f;
  void AuditData;
  void ReportKey;
  let promptCount = 0;
  try {
    promptCount = PromptSet ? (JSON.parse(PromptSet) as unknown[]).length : 0;
  } catch {
    /* malformed prompt set: report 0 */
  }
  return { ...rest, hasAudit: !!f.AuditData, promptCount };
}

/** Statuses a bot may set. Payment-driven stages are Stripe-webhook only. */
const AGENT_STATUSES = new Set(["New", "replied", "lost", "suppressed", "churned"]);

/** Settings a CEO bot may change. Caps and budgets are env-only on purpose. */
const SETTABLE: Record<string, RegExp> = { outreach_enabled: /^(true|false)$/, agents_enabled: /^(true|false)$/ };

/** Repo paths each role may propose changes to (PR → CI → the owner merges). */
const REPO_PATHS: Partial<Record<Role, RegExp[]>> = {
  ceo: [/^ops\//, /^src\/lib\/tiers\.ts$/, /^pipeline\/targets\.json$/],
  sop: [/^ops\//],
  aeo_expert: [/^ops\/skills\//, /^pipeline\/aeo\/prompts\.ts$/],
  writing: [/^ops\/skills\/writing\//, /^ops\/skills\/client-comms\.md$/],
  website: [/^src\/app\/(?!api\/)[\w\-/[\].]+\.(tsx|ts|css)$/, /^src\/components\/[\w\-/]+\.tsx$/, /^public\/[\w\-/.]+$/],
  acquisition: [/^pipeline\/targets\.json$/, /^pipeline\/pitcher\.ts$/, /^pipeline\/research\/[\w\-.]+\.(md|json)$/],
};

async function countToday(role: Role, tool: string): Promise<number> {
  if (!isConfigured()) return 0;
  const recs = await listRecords(TABLES.agentLog(), {
    where: [eq("Role", role), eq("Tool", tool), eq("Ok", 1), withinHours("At", 24)],
    fields: ["At"],
  });
  return recs.length;
}

async function log(role: Role, tool: string, args: Args, res: ToolResult) {
  if (!isConfigured()) return;
  // A rejected call (status 300+) may hold exactly the email or phone its validator refused, and clients.* calls carry
  // client data: neither keeps contact details in the audit trail.
  const scrub = res.status >= 300 || tool.startsWith("clients.");
  const loggedArgs = scrub ? redactContactDeep(args) : args;
  const loggedBody = scrub ? redactContactDeep(res.body) : res.body;
  await createRecords(TABLES.agentLog(), [
    {
      At: new Date().toISOString(),
      Role: role,
      Tool: tool,
      Args: JSON.stringify(loggedArgs).slice(0, 5000),
      Status: res.status,
      Ok: res.status < 300,
      Result: JSON.stringify(loggedBody).slice(0, 5000),
    },
  ]);
}

async function proposeRepoChange(role: Role, args: Args): Promise<ToolResult> {
  const path = str(args.path, 300);
  const content = typeof args.content === "string" ? args.content : "";
  const title = str(args.title, 120) || `${role}: update ${path}`;
  const allowed = REPO_PATHS[role] ?? [];
  if (!path || path.includes("..") || !allowed.some((re) => re.test(path))) return bad(`path not allowed for ${role}`, 403);
  if (!content || content.length > 200_000) return bad("content missing or over 200KB");
  const token = process.env.GITHUB_DISPATCH_TOKEN;
  const repo = process.env.GITHUB_REPO || "th3kasa/growvera";
  if (!token) return bad("GITHUB_DISPATCH_TOKEN not configured", 503);

  const gh = async (p: string, init: RequestInit = {}) => {
    const res = await fetch(`https://api.github.com/repos/${repo}${p}`, {
      ...init,
      headers: { Authorization: `Bearer ${token}`, Accept: "application/vnd.github+json", "X-GitHub-Api-Version": "2022-11-28", "Content-Type": "application/json", "User-Agent": GITHUB_USER_AGENT },
    });
    return { res, json: (await res.json().catch(() => ({}))) as Record<string, unknown> };
  };

  const main = await gh("/git/ref/heads/main");
  const sha = (main.json.object as { sha?: string } | undefined)?.sha;
  if (!sha) return bad("could not read main", 502);
  const branch = `agent/${role}-${Date.now()}`;
  const ref = await gh("/git/refs", { method: "POST", body: JSON.stringify({ ref: `refs/heads/${branch}`, sha }) });
  if (!ref.res.ok) return bad("could not create branch", 502);
  const existing = await gh(`/contents/${encodeURI(path)}?ref=main`);
  const put = await gh(`/contents/${encodeURI(path)}`, {
    method: "PUT",
    body: JSON.stringify({
      message: title,
      content: Buffer.from(content).toString("base64"),
      branch,
      ...(existing.res.ok && typeof existing.json.sha === "string" ? { sha: existing.json.sha } : {}),
    }),
  });
  if (!put.res.ok) return bad("could not commit file", 502);
  const pr = await gh("/pulls", {
    method: "POST",
    body: JSON.stringify({
      title,
      head: branch,
      base: "main",
      body: `${str(args.reason, 3000) || "Proposed by the " + role + " agent."}\n\nOpened by the GrowVera \`${role}\` agent via the agent API. Merges automatically only if CI passes.`,
      draft: args.draft === true,
    }),
  });
  if (!pr.res.ok) return bad("could not open PR", 502);
  return ok({ pr: pr.json.html_url, branch });
}

export const TOOLS: Record<string, Tool> = {
  "crm.list": {
    roles: "all",
    readOnly: true,
    async run(args) {
      const statuses = Array.isArray(args.status) ? args.status.map(String) : args.status ? [String(args.status)] : [];
      const recs = statuses.length
        ? await listByStatus(statuses)
        : await listRecords<ClientFields>(TABLES.leads(), { maxRecords: Math.min(Number(args.limit) || 50, 200), sort: [{ field: "UpdatedAt", direction: "desc" }] });
      return ok({ count: recs.length, leads: recs.slice(0, 200).map((r) => slim(r.fields)) });
    },
  },
  "crm.get": {
    roles: "all",
    readOnly: true,
    async run(args) {
      const c = await getClient(str(args.leadId, 100));
      if (!c) return bad("lead not found", 404);
      const messages = await listRecords(TABLES.messages(), {
        where: [eq("LeadId", c.fields.LeadId ?? "")],
        sort: [{ field: "SentAt", direction: "desc" }],
        maxRecords: 20,
        fields: ["SentAt", "Subject", "Kind", "Sender"],
      });
      return ok({ lead: slim(c.fields), messages: messages.map((m) => m.fields) });
    },
  },
  "crm.update": {
    roles: ["client_relations", "delivery", "ceo"],
    dailyCap: 300,
    async run(args, role) {
      const c = await getClient(str(args.leadId, 100));
      if (!c) return bad("lead not found", 404);
      const patch: ClientFields = {};
      const status = str(args.status, 40);
      if (status) {
        if (!AGENT_STATUSES.has(status)) return bad(`status "${status}" can't be set by an agent (payment stages come from Stripe)`, 403);
        if (c.fields.Status === "paid_unmatched") return bad("this lead has an unmatched payment; only the founder changes its status", 403);
        patch.Status = status;
      }
      const note = str(args.note, 2000);
      if (note) patch.Notes = `${c.fields.Notes ? `${c.fields.Notes}\n` : ""}[${new Date().toISOString().slice(0, 16)} ${role}] ${note}`.slice(-5000);
      if (!Object.keys(patch).length) return bad("nothing to update");
      await updateClient(c.id, patch);
      return ok({ updated: Object.keys(patch) });
    },
  },
  "email.send": {
    roles: ["client_relations"],
    dailyCap: 150,
    async run(args, role) {
      const c = await getClient(str(args.leadId, 100));
      if (!c?.fields.Email) return bad("lead not found or has no email", 404);
      const kind = args.kind === "reply" ? "reply" : "transactional";
      const subject = str(args.subject, 200);
      const text = str(args.text, 10_000);
      if (!subject || !text) return bad("subject and text required");
      const res = await sendClientEmail({ to: c.fields.Email, subject, text, kind, leadId: c.fields.LeadId, sender: role });
      if (res.ok) await updateClient(c.id, { LastEmailAt: new Date().toISOString() });
      return res.ok ? ok({ sent: true }) : bad(res.reason ?? "not sent", 429);
    },
  },
  "messages.list": {
    roles: "all",
    readOnly: true,
    async run(args) {
      const leadId = str(args.leadId, 100);
      const recs = await listRecords(TABLES.messages(), {
        ...(leadId ? { where: [eq("LeadId", leadId)] } : {}),
        sort: [{ field: "SentAt", direction: "desc" }],
        maxRecords: Math.min(Number(args.limit) || 30, 100),
      });
      return ok({ messages: recs.map((r) => r.fields) });
    },
  },
  "audit.queue": {
    roles: ["delivery", "aeo_expert", "ceo", "client_relations"],
    dailyCap: 60,
    async run(args, role) {
      const c = await getClient(str(args.leadId, 100));
      if (!c) return bad("lead not found", 404);
      if (!c.fields.Email) return bad("lead has no email; get one first");
      const tier = args.tier === "full" ? "full" : "mini";
      if (tier === "mini") {
        await updateClient(c.id, { Status: "mini_requested" });
      } else {
        // Full audits are paid, except the founding free slots (capped in code).
        if (role !== "ceo" && role !== "delivery") return bad("only ceo/delivery may grant a free full audit", 403);
        const used = Number((await getSetting("founding_free_audits_used")) ?? 0);
        if (used >= FOUNDING_FREE_AUDITS) return bad(`all ${FOUNDING_FREE_AUDITS} founding free audits are used; ${paidAuditEnabled() ? "send the /buy/audit link instead" : "the paid audit is not on sale, so offer the free check instead"}`, 403);
        await setSetting("founding_free_audits_used", String(used + 1));
        await updateClient(c.id, { Status: "audit_paid", AuditPaid: 0, AuditPaymentIntent: `founding-free-${used + 1}` });
      }
      await dispatchDelivery(c.fields.LeadId);
      return ok({ queued: tier });
    },
  },
  "refund.issue": {
    roles: ["client_relations", "ceo"],
    dailyCap: 5,
    async run(args, role) {
      const c = await getClient(str(args.leadId, 100));
      if (!c) return bad("lead not found", 404);
      const reason = str(args.reason, 500);
      if (!reason) return bad("reason required");
      const r = await refundAudit(c, `${role}: ${reason}`);
      if (r.ok) await notifyFounder(`[GrowVera] Refund issued: ${c.fields.Business}`, `audit A$${r.amount} by ${role}: ${reason}`);
      return r.ok ? ok(r) : bad(r.reason ?? "refund failed", 409);
    },
  },
  "leadengine.run": {
    roles: ["acquisition", "ceo"],
    dailyCap: 8,
    async run(args) {
      const limit = String(Math.min(Math.max(Number(args.limit) || 5, 1), 10));
      const sent = await dispatchLeadEngine({ region: str(args.region, 80), category: str(args.category, 60), limit });
      return sent ? ok({ started: true, limit }) : bad("dispatch failed (GITHUB_DISPATCH_TOKEN?)", 503);
    },
  },
  "metrics.get": {
    roles: "all",
    readOnly: true,
    async run() {
      return ok(await getSummary());
    },
  },
  "settings.get": {
    roles: ["ceo"],
    readOnly: true,
    async run() {
      const keys = [...Object.keys(SETTABLE), "founding_free_audits_used"];
      const values = await Promise.all(keys.map((k) => getSetting(k)));
      return ok({
        settings: Object.fromEntries(keys.map((k, i) => [k, values[i]])),
        envCaps: { DAILY_OUTREACH_CAP: process.env.DAILY_OUTREACH_CAP ?? "15", AEO_DAILY_BUDGET_USD: process.env.AEO_DAILY_BUDGET_USD ?? "50" },
      });
    },
  },
  "settings.set": {
    roles: ["ceo"],
    dailyCap: 20,
    readOnly: true, // must work while paused, so the CEO can un-pause
    async run(args) {
      const key = str(args.key, 60);
      const value = str(args.value, 20);
      if (!SETTABLE[key] || !SETTABLE[key].test(value)) return bad(`settable keys: ${Object.keys(SETTABLE).join(", ")} (true|false). Caps and budgets are env-only.`, 403);
      await setSetting(key, value);
      await notifyFounder(`[GrowVera] CEO set ${key}=${value}`, `Changed via agent API at ${new Date().toISOString()}.`);
      return ok({ key, value });
    },
  },
  "repo.propose": {
    roles: ["ceo", "sop", "aeo_expert", "writing", "website", "acquisition"],
    dailyCap: 20,
    run: (args, role) => proposeRepoChange(role, args),
  },
  "founding.list": {
    roles: "all",
    readOnly: true,
    async run() {
      if (!foundingReady()) return bad("founding store needs CRM_BACKEND=d1 and the 0014 migration", 503);
      const clients = await listClients();
      const rows = await Promise.all(clients.map(async (c) => ({ ...publicClient(c), count: summarise((await listVisits(c.id)).map((v) => v.fields), c.fields) })));
      return ok({ count: rows.length, clients: rows });
    },
  },
  "founding.count": {
    roles: "all",
    readOnly: true,
    async run(args) {
      if (!foundingReady()) return bad("founding store needs CRM_BACKEND=d1 and the 0014 migration", 503);
      const c = await getClientById(str(args.clientId, 60));
      if (!c) return bad("founding client not found", 404);
      const [visits, leads] = await Promise.all([listVisits(c.id), listLeads(c.id)]);
      // Bots get the client-safe list (date, reference, suburb) plus the visit ids of items that are not counted, with reason and note, so they can restore or exclude.
      const review = visits
        .filter((v) => v.fields.Status !== "counted")
        .map((v) => ({ visitId: v.id, ref: v.fields.BookingRef, status: v.fields.Status, reason: v.fields.ExcludeReason, note: v.fields.Note }));
      const counted = visits.filter((v) => v.fields.Status === "counted").map((v) => ({ visitId: v.id, ref: v.fields.BookingRef }));
      return ok({ ...clientSafeCount(c, visits.map((v) => v.fields), new Date(), leads.map((l) => l.fields)), countedVisitIds: counted, notCounted: review });
    },
  },
  "founding.exclude": {
    roles: ["delivery", "ceo"],
    dailyCap: 100,
    async run(args, role) {
      if (!foundingReady()) return bad("founding store needs CRM_BACKEND=d1 and the 0014 migration", 503);
      const c = await getClientById(str(args.clientId, 60));
      if (!c) return bad("founding client not found", 404);
      const reason = str(args.reason, 30) as ExcludeReason;
      if (!EXCLUDE_REASONS.includes(reason)) return bad(`reason must be one of: ${EXCLUDE_REASONS.join(", ")}`);
      const note = str(args.note, 500);
      if (!note) return bad("note required");
      const r = await setVisitState(c, str(args.visitId, 60) || str(args.bookingRef, 100), { status: "excluded", reason }, note, role);
      return r.ok ? ok({ excluded: true, reason }) : bad(r.error ?? "failed", 404);
    },
  },
  "founding.restore": {
    roles: ["delivery", "ceo"],
    dailyCap: 100,
    async run(args, role) {
      if (!foundingReady()) return bad("founding store needs CRM_BACKEND=d1 and the 0014 migration", 503);
      const c = await getClientById(str(args.clientId, 60));
      if (!c) return bad("founding client not found", 404);
      const note = str(args.note, 500);
      if (!note) return bad("note required");
      const r = await setVisitState(c, str(args.visitId, 60) || str(args.bookingRef, 100), { status: "counted" }, note, role);
      return r.ok ? ok({ restored: true }) : bad(r.error ?? "failed", 404);
    },
  },
  "founding.showed": {
    roles: ["delivery", "ceo"],
    dailyCap: 100,
    async run(args, role) {
      if (!foundingReady()) return bad("founding store needs CRM_BACKEND=d1 and the 0014 and 0015 migrations", 503);
      const c = await getClientById(str(args.clientId, 60));
      if (!c) return bad("founding client not found", 404);
      const note = str(args.note, 500);
      if (!note) return bad("note required (who said the homeowner turned up, or why it is cleared)");
      const showed = args.showed !== false;
      const r = await setVisitShowed(c, str(args.visitId, 60) || str(args.bookingRef, 100), showed, note, role);
      return r.ok ? ok({ showed }) : bad(r.error ?? "failed", 404);
    },
  },
  "founding.create": {
    roles: ["ceo"],
    dailyCap: 10,
    async run(args) {
      if (!foundingReady()) return bad("founding store needs CRM_BACKEND=d1 and the 0014 migration", 503);
      const business = str(args.business, 120);
      const trade = str(args.trade, 80);
      const areas = Array.isArray(args.areas) ? args.areas.map((a) => str(a, 60)).filter(Boolean).slice(0, 200) : [];
      if (!business || !trade || !areas.length) return bad("business, trade and areas (suburbs or 4-digit postcodes) are required");
      const startDate = str(args.startDate, 40);
      if (startDate && Number.isNaN(new Date(startDate).getTime())) return bad("startDate must be an ISO date-time");
      const pageId = str(args.pageId, 40);
      if (pageId && !/^\d{1,40}$/.test(pageId)) return bad("pageId must be the Facebook Page id (digits only)");
      if (pageId && (await getClientByPageId(pageId))) return bad("another founding client already has this pageId", 409);
      const bookingUrl = str(args.bookingUrl, 300);
      if (bookingUrl && !/^https:\/\/[^\s]+$/.test(bookingUrl)) return bad("bookingUrl must be an https link");
      const replyTo = str(args.replyTo, 200);
      if (replyTo && !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(replyTo)) return bad("replyTo must be an email address (the installer's)");
      const datasetId = str(args.datasetId, 32);
      if (datasetId && !/^\d{5,32}$/.test(datasetId)) return bad("datasetId must be the Meta dataset id (digits only)");
      const made = await createFoundingClient({
        business,
        trade,
        areas,
        ...(startDate ? { startDate: new Date(startDate).toISOString() } : {}),
        ...(str(args.leadId, 100) ? { clientId: str(args.leadId, 100) } : {}),
        ...(Number(args.target) > 0 ? { target: Number(args.target) } : {}),
        repeatHashing: args.repeatHashing === true,
        ...(args.requireAdSource === false || datasetId ? { options: { ...(args.requireAdSource === false ? { requireAdSource: false } : {}), ...(datasetId ? { datasetId } : {}) } } : {}),
        ...(pageId ? { pageId } : {}),
        ...(bookingUrl ? { bookingUrl } : {}),
        ...(str(args.senderName, 120) ? { senderName: str(args.senderName, 120) } : {}),
        ...(replyTo ? { replyTo } : {}),
      });
      if (!made) return bad("could not create the founding client", 502);
      // Seed the 7 trial stages. A failure (for example migration 0016 not applied yet) must not undo the client; founding.stages seeds again on first read.
      let stagesSeeded = false;
      try {
        stagesSeeded = (await ensureStages(made.id, startDate ? new Date(startDate).toISOString() : undefined, 0)).length === 7;
      } catch (err) {
        console.error("[agent] founding.create could not seed stages:", err);
      }
      // The webhook secret is deliberately not returned (results are logged); the owner reads it from D1 to set up Cal.com.
      return ok({ id: made.id, webhookPath: made.webhookPath, viewPath: made.viewPath, stagesSeeded, secret: "stored in D1 FoundingClients.WebhookSecret; not returned" });
    },
  },
  "founding.stages": {
    roles: "all",
    readOnly: true,
    async run(args) {
      if (!foundingReady()) return bad("founding store needs CRM_BACKEND=d1 and the 0016 migration", 503);
      const c = await getClientById(str(args.clientId, 60));
      if (!c) return bad("founding client not found", 404);
      const rows = await ensureStages(c.id, c.fields.StartDate, c.fields.PausedDays ?? 0);
      return ok({ clientId: c.id, business: c.fields.Business, stages: rows.map(stageView) });
    },
  },
  "founding.stage_update": {
    roles: ["delivery", "ceo"],
    dailyCap: 100,
    async run(args, role) {
      if (!foundingReady()) return bad("founding store needs CRM_BACKEND=d1 and the 0016 migration", 503);
      const c = await getClientById(str(args.clientId, 60));
      if (!c) return bad("founding client not found", 404);
      const v = validateStageUpdate({ stage: args.stage, done: args.done, doneAt: args.doneAt, hours: args.hours, blocker: args.blocker, evidenceUrl: args.evidenceUrl, note: args.note }, role);
      if (!v.ok) return bad(v.error);
      if (!(await updateStage(c.id, c.fields.StartDate, c.fields.PausedDays ?? 0, v.stage, v.fields))) return bad("update failed", 502);
      const row = (await ensureStages(c.id, c.fields.StartDate, c.fields.PausedDays ?? 0)).find((r) => r.fields.Stage === v.stage);
      return ok({ updated: v.stage, stage: row ? stageView(row) : null });
    },
  },
  "founding.pause": {
    roles: ["delivery", "ceo"],
    dailyCap: 20,
    async run(args, role) {
      if (!foundingReady()) return bad("founding store needs CRM_BACKEND=d1 and the 0014 migration", 503);
      const c = await getClientById(str(args.clientId, 60));
      if (!c) return bad("founding client not found", 404);
      const days = Math.floor(Number(args.days));
      if (!(days >= 1 && days <= 60)) return bad("days must be 1 to 60");
      const note = str(args.note, 500);
      if (!note) return bad("note required (why the ads were off)");
      return (await pauseClient(c, days, note, role)) ? ok({ pausedDays: (c.fields.PausedDays ?? 0) + days }) : bad("update failed", 502);
    },
  },
  "clients.list": {
    roles: "all",
    readOnly: true,
    async run(args) {
      if (!crm.crmReady()) return bad("client CRM needs CRM_BACKEND=d1 and the 0017 migration", 503);
      const board = await crm.loadBoard();
      const status = str(args.status, 20);
      const rows = board.clients
        .filter((c) => !status || c.rec.fields.Status === status)
        .map((c) => ({ id: c.rec.id, code: c.rec.fields.ClientId, business: c.rec.fields.Business, trade: c.rec.fields.Trade, status: c.rec.fields.Status, nextAction: c.rec.fields.NextAction || "", nextActionAt: c.rec.fields.NextActionAt || null, monthlyValue: c.rec.fields.MonthlyValue ?? 0, activeServices: c.activeServices, overdueStages: c.overdueCount }));
      return ok({ count: rows.length, mrr: board.mrr, pipeline: board.counts, clients: rows });
    },
  },
  "clients.get": {
    // The full client record: contact name, email and phone, ABN, money and notes, plus 50 activity notes. Only the roles
    // that work with clients get it; the others have clients.list (no contact details).
    roles: ["ceo", "client_relations", "delivery"],
    readOnly: true,
    async run(args) {
      if (!crm.crmReady()) return bad("client CRM needs CRM_BACKEND=d1 and the 0017 migration", 503);
      const d = await crm.loadClientDetail(str(args.clientId, 60));
      if (!d) return bad("client not found", 404);
      return ok({
        client: crm.clientView(d.client),
        engagements: d.engagements.map((e) => ({ id: e.rec.id, service: e.rec.fields.Service, label: e.label, billing: e.rec.fields.Billing, price: e.rec.fields.Price ?? null, startDate: e.rec.fields.StartDate ?? null, targetDate: e.rec.fields.TargetDate ?? null, status: e.rec.fields.Status, stages: e.stages.map((s) => crm.stageView(s.rec, e.rec.fields.Service)) })),
        activity: d.activity.slice(0, 50).map((a) => ({ at: a.fields.At, type: a.fields.Type, summary: a.fields.Summary, by: a.fields.By })),
      });
    },
  },
  "clients.create": {
    roles: ["ceo"],
    dailyCap: 10,
    async run(args, role) {
      if (!crm.crmReady()) return bad("client CRM needs CRM_BACKEND=d1 and the 0017 migration", 503);
      const r = await crm.createClient(args, role);
      if (!r.ok) return bad(r.error, r.status ?? 400);
      return ok({ id: r.client.id, code: r.client.fields.ClientId, status: r.client.fields.Status, saleEngagementId: r.saleEngagementId });
    },
  },
  "clients.status": {
    roles: ["delivery", "ceo"],
    dailyCap: 50,
    async run(args, role) {
      if (!crm.crmReady()) return bad("client CRM needs CRM_BACKEND=d1 and the 0017 migration", 503);
      const c = await crm.getClient(str(args.clientId, 60));
      if (!c) return bad("client not found", 404);
      const fields: Record<string, unknown> = {};
      for (const k of ["nextAction", "nextActionAt", "monthlyValue", "lifetimeValue"]) if (args[k] !== undefined) fields[k] = args[k];
      const r = await crm.setClientStatus(c, args.status, { note: args.note, fields }, role);
      return r.ok ? ok({ from: r.from, to: r.to, logged: r.logged }) : bad(r.error, r.status ?? 400);
    },
  },
  "clients.engage": {
    roles: ["ceo"],
    dailyCap: 20,
    async run(args, role) {
      if (!crm.crmReady()) return bad("client CRM needs CRM_BACKEND=d1 and the 0017 migration", 503);
      const c = await crm.getClient(str(args.clientId, 60));
      if (!c) return bad("client not found", 404);
      const r = await crm.addEngagement(c, { service: args.service, price: args.price, startDate: args.startDate, targetDate: args.targetDate, notes: args.notes }, role);
      return r.ok ? ok({ engagementId: r.engagement.id, service: r.engagement.fields.Service, targetDate: r.engagement.fields.TargetDate ?? null, stages: r.stages }) : bad(r.error, r.status ?? 400);
    },
  },
  "clients.stage": {
    roles: ["delivery", "ceo"],
    dailyCap: 100,
    async run(args, role) {
      if (!crm.crmReady()) return bad("client CRM needs CRM_BACKEND=d1 and the 0017 migration", 503);
      const eng = await crm.getEngagement(str(args.engagementId, 60));
      if (!eng) return bad("engagement not found", 404);
      const r = await crm.updateEngagementStage(eng, { stage: args.stage, done: args.done, doneAt: args.doneAt, hours: args.hours, blocker: args.blocker, evidenceUrl: args.evidenceUrl, note: args.note }, role);
      return r.ok ? ok({ updated: r.stage, engagementStatus: r.engagementStatus, stage: r.row ? crm.stageView(r.row, eng.fields.Service) : null }) : bad(r.error, r.status ?? 400);
    },
  },
  "clients.overdue": {
    roles: "all",
    readOnly: true,
    async run() {
      if (!crm.crmReady()) return bad("client CRM needs CRM_BACKEND=d1 and the 0017 migration", 503);
      const items = await crm.listOverdue();
      return ok({ count: items.length, overdue: items });
    },
  },
  "clients.note": {
    roles: ["delivery", "ceo"],
    dailyCap: 100,
    async run(args, role) {
      if (!crm.crmReady()) return bad("client CRM needs CRM_BACKEND=d1 and the 0017 migration", 503);
      const c = await crm.getClient(str(args.clientId, 60));
      if (!c) return bad("client not found", 404);
      const r = await crm.addNote(c, args.type, args.summary, role);
      return r.ok ? ok({ logged: true, type: r.type }) : bad(r.error, r.status ?? 400);
    },
  },
  "log.read": {
    roles: ["ceo", "sop"],
    readOnly: true,
    async run(args) {
      const parts: Where = [];
      if (args.role) parts.push(eq("Role", str(args.role, 40)));
      const recs = await listRecords(TABLES.agentLog(), {
        ...(parts.length ? { where: parts } : {}),
        sort: [{ field: "At", direction: "desc" }],
        maxRecords: Math.min(Number(args.limit) || 50, 200),
      });
      return ok({ entries: recs.map((r) => r.fields) });
    },
  },
};

export async function runTool(name: string, role: Role, args: Args): Promise<ToolResult> {
  const tool = TOOLS[name];
  if (!tool) return bad(`unknown tool. Available: ${Object.keys(TOOLS).join(", ")}`, 404);
  if (tool.roles !== "all" && !tool.roles.includes(role)) return bad(`${role} may not call ${name}`, 403);
  if (!tool.readOnly && !(await agentsEnabled())) return bad("agents are paused (agents_enabled=false)", 423);
  if (tool.dailyCap && (await countToday(role, name)) >= tool.dailyCap) return bad(`daily cap reached for ${name} (${tool.dailyCap}/24h)`, 429);

  let res: ToolResult;
  try {
    res = await tool.run(args, role);
  } catch (err) {
    console.error(`[agent] ${role} ${name} failed:`, err);
    res = bad("tool error", 500);
  }
  await log(role, name, args, res);
  return res;
}
