/**
 * Sending through Instantly (launch plan, 12 Dec 2026: plans/2027-launch/ws4-outbound.md).
 *
 * The lead system stays the system of record and the place every gate runs;
 * Instantly only warms the outreach mailboxes, rotates them and sends the
 * three emails on its schedule. One `providerTick`, in order:
 *
 *   1. Sync, always (even with LEADGEN_AUTOSEND off): replies, bounces,
 *      unsubscribes and sends are pulled from Instantly (Growth has no webhooks).
 *      "3", "no", anything unclear, a bounce or an Instantly unsubscribe
 *      suppresses the lead everywhere (CRM, Instantly blocklist) the same tick.
 *      A yes, a not-now or an unclear reply alerts Basem at once.
 *   2. Decide whether the campaign may run: LEADGEN_AUTOSEND is batch or auto,
 *      today is a Sydney business day (no public holiday: 26 January is a
 *      no-send day), no incident is open, the bounce brake is off, every
 *      outreach domain passes SPF, DKIM and DMARC, the campaign's settings are
 *      the safe ones (plain text, no tracking, stop on reply). Otherwise the
 *      campaign is paused. Fail closed: an error here pauses too.
 *   3. Upload approved sequences, one lead at a time, only while the campaign
 *      may run: lint on all three drafts, every claim matches stored data, the
 *      finding is still on their live site, the address is not on the
 *      do-not-contact list, the live Privacy Policy describes first contact,
 *      and the weekly caps (all tiers, and Tier A) are not reached. Each email
 *      carries its own signed unsubscribe link.
 *
 * Approval: Basem approves the first 3 prospects one by one
 * (`npm run leads -- queue approve KEY --confirmed`); after that auto mode
 * approves on its own (gates.ts). Batch mode keeps the daily one-click batch.
 */
import { lintBatch, sydneyToday } from "../../src/lib/outreachLint";
import { ownWords, approveBatch, bounceBrake, findingStillTrue, type OutreachState } from "./autosend";
import type { FetchDeps } from "./fetchSafe";
import { autoApprovalAllowed, findingMatchesData, openIncidents, suppressEverywhere, type SuppressTargets } from "./gates";
import { campaignProblems, LEAD_STATUS, type InstantlyClient, type InstantlyEmail } from "./instantly";
import { draftBody, GENERIC_NAME, type Sender } from "./letters";
import { enqueue } from "./queue";
import { draftSequence, gateExtras, SEQUENCE_TEMPLATE, type SequenceDeps } from "./sequence";
import { isSuppressed } from "./outcomes";
import { classifyReply, treatAsOptOut } from "./replies";
import { sendingHoursOk, sydneyYmd } from "./schedule";
import type { LeadStore } from "./store";
import type { QueueItem } from "./types";
import type { SpendLedger } from "../llmRoute";

export interface ProviderConfig {
  mode: "off" | "batch" | "auto";
  /** Instantly campaign for Tier B (required to sync or send). */
  campaignB: string;
  /** Instantly campaign for Tier A (optional; Tier A is not uploaded without it). */
  campaignA: string;
  /** First contacts uploaded per 7 days, all tiers (LEADGEN_WEEKLY_CAP; launch: 50, from 27 Jan: 170). */
  weeklyCap: number;
  /** Tier A first contacts per 7 days (LEADGEN_WEEKLY_CAP_A; default 0 = none until Basem sets it). */
  weeklyCapA: number;
  bounceMax: number;
  /** Every sending domain, checked for SPF, DKIM and DMARC once a day. */
  domains: string[];
  dkimSelector: string;
}

export function providerConfig(env: Record<string, string | undefined> = process.env): ProviderConfig {
  const mode = (env.LEADGEN_AUTOSEND || "off").toLowerCase();
  const int = (v: string | undefined, d: number) => (v !== undefined && v !== "" && Number.isInteger(Number(v)) && Number(v) >= 0 ? Number(v) : d);
  const bounce = Number(env.LEADGEN_BOUNCE_MAX);
  return {
    mode: mode === "batch" || mode === "auto" ? mode : "off",
    campaignB: (env.INSTANTLY_CAMPAIGN_B || "").trim(),
    campaignA: (env.INSTANTLY_CAMPAIGN_A || "").trim(),
    weeklyCap: int(env.LEADGEN_WEEKLY_CAP, 20),
    weeklyCapA: int(env.LEADGEN_WEEKLY_CAP_A, 0),
    bounceMax: Number.isFinite(bounce) && bounce > 0 ? bounce : 0.02,
    domains: (env.OUTREACH_DOMAINS || env.OUTREACH_DOMAIN || "").split(",").map((d) => d.trim().toLowerCase()).filter(Boolean),
    dkimSelector: (env.OUTREACH_DKIM_SELECTOR || "").trim(),
  };
}

/** What the provider tick talks to, all swappable in tests. */
export interface ProviderDeps {
  client: InstantlyClient;
  /** The do-not-contact list, read strictly (throws when it cannot be read). */
  assertNotSuppressed(email: string): Promise<void>;
  /** Every address on the CRM Suppression table, lowercased, read strictly (throws when it cannot be read). The web unsubscribe link writes only there. */
  listSuppressed(): Promise<string[]>;
  /** The live Privacy Policy describes first contact (throws when not). */
  assertPolicyLive(): Promise<void>;
  /** The signed unsubscribe page URL for one address (throws when UNSUBSCRIBE_SECRET is missing). */
  unsubscribeUrl(email: string): string;
  /** Adds addresses to the CRM's Suppression table (send.ts syncSuppression). */
  crmSuppress: SuppressTargets["crm"];
  dnsOk(domain: string, selector: string): Promise<{ ok: boolean; detail: string }>;
  notify(subject: string, text: string): Promise<unknown>;
  persist?(): Promise<void>;
  fetch: FetchDeps;
}

/** The provider part of the sender's saved state (OutreachState.provider). */
export interface ProviderState {
  /** Per campaign id: the newest received and sent email time already handled. */
  receivedSince: Record<string, string>;
  sentSince: Record<string, string>;
  /** Instantly email ids already handled (the newest few hundred), so an inclusive `since` never double-counts. */
  seen: string[];
  /** Emails Instantly has sent per lead, to number follow-ups. */
  sentCount: Record<string, number>;
  /** The Sydney day the DNS of every domain last passed, and the result. */
  dns?: { day: string; ok: boolean; detail: string };
  /** Last campaign state set, per campaign id. */
  running?: Record<string, boolean>;
  /** Model spend in USD per "model|Sydney day", kept with the state so daily caps hold across runs (llmRoute.ts). */
  spend?: Record<string, number>;
}

/** A spend ledger kept in the sender's saved state. */
export function stateLedger(state: OutreachState): SpendLedger {
  const p = stateOf(state);
  p.spend ??= {};
  const spend = p.spend;
  return {
    spent: (model, day) => spend[`${model}|${day}`] ?? 0,
    add: (model, day, usd) => {
      spend[`${model}|${day}`] = (spend[`${model}|${day}`] ?? 0) + usd;
      // Keep two weeks of days.
      const keys = Object.keys(spend).sort((a, b) => (a.split("|")[1] < b.split("|")[1] ? -1 : 1));
      while (keys.length > 200) delete spend[keys.shift()!];
    },
  };
}

/** Hides addresses from error text before it goes into a status, a log line or an incident. Same pattern as gates.ts. */
const redact = (s: string) => s.replace(/[^\s@<>()"']+@[^\s@<>()"']+/g, "[address]");

/** Suppression target for one provider tick: Instantly's blocklist AND removal from every configured campaign. Throws (after trying every campaign) if any step fails. */
export function providerSuppressTarget(cfg: Pick<ProviderConfig, "campaignA" | "campaignB">, client: InstantlyClient): NonNullable<SuppressTargets["provider"]> {
  return {
    async blocklist(email) {
      // Block and every campaign delete are independent: attempt all, then report every failure (steps only, no address).
      const failures: string[] = [];
      const attempt = async (what: string, fn: () => Promise<unknown>) => {
        try {
          await fn();
        } catch (e) {
          failures.push(`${what}: ${redact(e instanceof Error ? e.message : String(e))}`);
        }
      };
      await attempt("block", () => client.block(email));
      for (const id of [cfg.campaignB, cfg.campaignA].filter(Boolean)) await attempt(`delete from campaign ${id}`, () => client.deleteLeadByEmail(id, email));
      if (failures.length) throw new Error(`provider suppression failed (${failures.join("; ")})`);
    },
  };
}

/**
 * Carries every local suppression to Instantly (block + delete from every campaign) and records
 * `provider_suppressed` only when that worked for all of the lead's addresses. Runs every tick for
 * each suppressed lead that was ever uploaded and is not yet recorded, whoever suppressed it. A
 * failure opens an "all" incident (sending stays paused) and is retried next tick. Never throws.
 */
export async function ensureProviderSuppression(store: LeadStore, cfg: Pick<ProviderConfig, "campaignA" | "campaignB">, client: InstantlyClient, now: Date, who: string): Promise<string[]> {
  const log: string[] = [];
  const at = now.toISOString();
  let pending: string[] = [];
  try {
    const kinds = new Map<string, Set<string>>();
    for (const e of store.events()) {
      if (e.type === "suppress" || e.type === "send_attempt" || e.type === "provider_suppressed") {
        if (!kinds.has(e.leadId)) kinds.set(e.leadId, new Set());
        kinds.get(e.leadId)!.add(e.type);
      }
    }
    pending = [...kinds].filter(([, k]) => k.has("suppress") && k.has("send_attempt") && !k.has("provider_suppressed")).map(([id]) => id);
  } catch (e) {
    pending = [];
    log.push(`could NOT read events to carry suppressions to Instantly: ${redact(e instanceof Error ? e.message : String(e))}`);
    try {
      store.appendEvent({ type: "incident", leadId: "-", at, scope: "all", open: true, detail: `read suppressions for Instantly: ${redact(e instanceof Error ? e.message : String(e))}`, by: who });
    } catch {
      /* the log line above is all that can be said */
    }
  }
  const target = providerSuppressTarget(cfg, client);
  for (const leadId of pending) {
    try {
      for (const c of store.contacts(leadId)) await target.blocklist(c.email);
      store.appendEvent({ type: "provider_suppressed", leadId, at, by: who });
      log.push(`${leadId}: blocked and removed at Instantly`);
    } catch (e) {
      const detail = `suppress at the provider ${leadId}: ${redact(e instanceof Error ? e.message : String(e))}`;
      log.push(`could NOT ${detail}`);
      try {
        store.appendEvent({ type: "incident", leadId, at, scope: "all", open: true, detail, by: who });
      } catch {
        log.push(`could NOT record the incident for ${leadId}`);
      }
    }
  }
  return log;
}

const SEEN_KEEP = 2000;
const by = "instantly";

function stateOf(s: OutreachState): ProviderState {
  s.provider ??= { seen: [], sentCount: {}, receivedSince: {}, sentSince: {} };
  s.provider.seen ??= [];
  s.provider.sentCount ??= {};
  s.provider.receivedSince ??= {};
  s.provider.sentSince ??= {};
  return s.provider;
}

/** lead id for an address, from the evidence records (the only place an address lives). */
function leadFor(store: LeadStore, email: string | null | undefined): string | undefined {
  const e = (email ?? "").trim().toLowerCase();
  if (!e) return undefined;
  return store.contacts().find((c) => c.email.trim().toLowerCase() === e)?.leadId;
}

const COMPLAINT = /\b(spam|reported|report (?:you|this)|abuse|harass)/i;

async function allEmails(client: InstantlyClient, campaignId: string, type: "received" | "sent", since?: string): Promise<InstantlyEmail[]> {
  const out: InstantlyEmail[] = [];
  let cursor: string | undefined;
  for (let page = 0; page < 50; page++) {
    const r = await client.listEmails({ campaignId, type, since, cursor });
    out.push(...r.items);
    if (!r.next) break;
    cursor = r.next;
  }
  return out;
}

function remember(p: ProviderState, id: string) {
  p.seen.push(id);
  if (p.seen.length > SEEN_KEEP) p.seen.splice(0, p.seen.length - SEEN_KEEP);
}

/**
 * Step 1: pull replies, sends, bounces and unsubscribes. Returns log lines
 * (lead ids only). Suppression goes to the CRM and Instantly's blocklist.
 */
export async function syncFromProvider(store: LeadStore, cfg: ProviderConfig, deps: ProviderDeps, state: OutreachState, now: Date): Promise<{ log: string[]; alerts: string[] }> {
  const p = stateOf(state);
  const log: string[] = [];
  const alerts: string[] = [];
  // Instantly's side is carried out by ensureProviderSuppression (every tick, retried until it works).
  const targets: SuppressTargets = { crm: deps.crmSuppress };
  const at = now.toISOString();
  const campaigns = [cfg.campaignB, cfg.campaignA].filter(Boolean);
  const suppressed = (leadId: string) => store.events(leadId).some((e) => e.type === "suppress");

  // The web unsubscribe link writes only the CRM Suppression table: read it once and carry every match to Instantly.
  const listed = new Set((await deps.listSuppressed()).map((e) => e.trim().toLowerCase()));
  if (listed.size) {
    const attempted = new Set(store.events().filter((e) => e.type === "send_attempt").map((e) => e.leadId));
    for (const leadId of attempted) {
      if (suppressed(leadId) || !store.contacts(leadId).some((c) => listed.has(c.email.trim().toLowerCase()))) continue;
      const lines = await suppressEverywhere(store, leadId, "unsubscribed (link or Suppression list)", now, by, targets);
      log.push(`${leadId}: unsubscribed (list); ${lines.join("; ")}`);
    }
  }

  for (const campaignId of campaigns) {
    // Replies.
    for (const m of await allEmails(deps.client, campaignId, "received", p.receivedSince[campaignId])) {
      if (p.seen.includes(m.id)) continue;
      // The id and the cursor move only after the reply and any suppression are recorded: a failure retries it next tick.
      const handled = () => {
        remember(p, m.id);
        if (!p.receivedSince[campaignId] || m.timestamp_created > p.receivedSince[campaignId]) p.receivedSince[campaignId] = m.timestamp_created;
      };
      const leadId = leadFor(store, m.lead);
      if (!leadId) {
        log.push(`reply ${m.id}: not one of our contacts; left for Basem in the Unibox`);
        handled();
        continue;
      }
      const text = ownWords(m.body?.text ?? m.content_preview ?? "");
      const c = m.is_auto_reply === 1 ? { kind: "ooo" as const, needsCheck: false } : classifyReply(text, m.subject, { email3Variant: store.queue().find((q) => q.leadId === leadId)?.drafting?.step3Variant });
      const optOut = treatAsOptOut(c.kind);
      const complaint = optOut && COMPLAINT.test(text);
      store.appendEvent({ type: "reply", leadId, at, bounce: false, optOut, by, kind: c.kind, needsCheck: c.needsCheck, ...(complaint ? { complaint } : {}) });
      if (optOut) {
        const lines = await suppressEverywhere(store, leadId, c.kind === "unclear" ? "unclear reply: treated as an opt-out" : `replied ${c.kind}`, now, by, targets);
        log.push(`${leadId}: ${c.kind}; ${lines.join("; ")}`);
      } else log.push(`${leadId}: ${c.kind}`);
      // An opt-out without a local suppress event is not handled. Stop this campaign's replies here, so the cursor
      // never moves past it (a later reply would otherwise advance it); the next tick reprocesses from this one.
      if (optOut && !suppressed(leadId)) break;
      if (c.kind === "yes" || c.kind === "trial" || c.kind === "not_now" || c.kind === "unclear") alerts.push(`${leadId} ${c.kind}`);
      handled();
    }
    // Sends: the first one for a lead is email 1 (recorded at upload), then follow-ups 1 and 2.
    for (const m of await allEmails(deps.client, campaignId, "sent", p.sentSince[campaignId])) {
      if (p.seen.includes(m.id)) continue;
      const leadId = leadFor(store, m.lead);
      if (leadId) {
        const n = (p.sentCount[leadId] ?? 0) + 1;
        if (n === 2 || n === 3) store.appendEvent({ type: "email_sent", leadId, at: m.timestamp_created, step: n === 2 ? "followup1" : "followup2", by });
        p.sentCount[leadId] = n;
      }
      remember(p, m.id);
      if (!p.sentSince[campaignId] || m.timestamp_created > p.sentSince[campaignId]) p.sentSince[campaignId] = m.timestamp_created;
    }
    // Bounces and unsubscribes Instantly recorded (including its List-Unsubscribe header).
    // Read every page first: suppression deletes the lead from the campaign, which must not move the paging cursor.
    const gone: { leadId: string; bounce: boolean }[] = [];
    let cursor: string | undefined;
    for (let page = 0; page < 200; page++) {
      const r = await deps.client.listLeads(campaignId, cursor);
      for (const l of r.items) {
        if (l.status !== LEAD_STATUS.bounced && l.status !== LEAD_STATUS.unsubscribed) continue;
        const leadId = leadFor(store, l.email);
        if (leadId) gone.push({ leadId, bounce: l.status === LEAD_STATUS.bounced });
      }
      if (!r.next) break;
      cursor = r.next;
    }
    for (const { leadId, bounce } of gone) {
      if (suppressed(leadId)) continue;
      store.appendEvent({ type: "reply", leadId, at, bounce, optOut: true, by, kind: "unsubscribe" });
      const lines = await suppressEverywhere(store, leadId, bounce ? "bounced" : "unsubscribed through Instantly", now, by, targets);
      log.push(`${leadId}: ${bounce ? "bounced" : "unsubscribed"}; ${lines.join("; ")}`);
    }
  }
  return { log, alerts };
}

/** Step 2: may the campaigns run right now? The first reason found, or null. */
export async function holdReason(store: LeadStore, cfg: ProviderConfig, deps: ProviderDeps, state: OutreachState, now: Date): Promise<string | null> {
  if (cfg.mode === "off") return "LEADGEN_AUTOSEND is off";
  if (!cfg.campaignB) return "INSTANTLY_CAMPAIGN_B is not set";
  const day = sydneyYmd(now);
  // A business day in Sydney: any time between 00:00 and 23:59 on Mon-Fri that is not a listed holiday.
  if (!sendingHoursOk(new Date(`${day}T12:00:00+10:00`))) return `${day} is not a sending day (weekend or public holiday)`;
  // An upload incident does not pause the campaign (already uploaded leads keep their follow-ups); it blocks nothing and closes itself after the next upload that succeeds.
  const open = openIncidents(store).filter((i) => i.scope !== "upload");
  if (open.length) return `open incident (${open[0].scope}): ${open[0].detail}`;
  const brake = bounceBrake(store, now, cfg.bounceMax);
  if (brake.paused) return `bounce brake: ${brake.bounces} bounces in ${brake.sends} sends over 14 days`;
  if (!cfg.domains.length || !cfg.dkimSelector) return "OUTREACH_DOMAINS and OUTREACH_DKIM_SELECTOR are needed for the daily DNS check";
  const p = stateOf(state);
  if (p.dns?.day !== day) {
    const bad: string[] = [];
    for (const d of cfg.domains) {
      const r = await deps.dnsOk(d, cfg.dkimSelector);
      if (!r.ok) bad.push(`${d}: ${r.detail}`);
    }
    p.dns = { day, ok: !bad.length, detail: bad.join("; ") || "SPF, DKIM and DMARC pass on every domain" };
  }
  if (!p.dns.ok) return `DNS check failed: ${p.dns.detail}`;
  for (const id of [cfg.campaignB, cfg.campaignA].filter(Boolean)) {
    const problems = campaignProblems(await deps.client.getCampaign(id));
    if (problems.length) return `campaign ${id} settings are not the safe ones: ${problems.join("; ")}`;
  }
  return null;
}

async function setRunning(cfg: ProviderConfig, deps: ProviderDeps, state: OutreachState, run: boolean): Promise<void> {
  const p = stateOf(state);
  p.running ??= {};
  for (const id of [cfg.campaignB, cfg.campaignA].filter(Boolean)) {
    if (run) await deps.client.activateCampaign(id);
    else await deps.client.pauseCampaign(id);
    p.running[id] = run;
  }
}

const WEEK_MS = 7 * 86_400_000;

/** First contacts uploaded in the 7 days before `now`: all, and Tier A. */
export function uploadsThisWeek(store: LeadStore, now: Date): { all: number; a: number } {
  const since = now.getTime() - WEEK_MS;
  const keys = store.events().filter((e) => e.type === "send_attempt" && e.key.endsWith(":email") && Date.parse(e.at) > since && Date.parse(e.at) <= now.getTime());
  return { all: keys.length, a: keys.filter((e) => store.getLead(e.leadId)?.tier === "A").length };
}

/** The three emails as Instantly custom variables, each with its own signed unsubscribe link. Line breaks as <br/> (Instantly turns them into plain-text line breaks with text_only). */
export function customVariables(q: QueueItem, unsubscribeUrl: string): Record<string, string> {
  const drafts = [q.draft, ...(q.sequence ?? [])];
  if (drafts.length !== 3) throw new Error(`${q.key}: a v2 sequence has 3 emails, found ${drafts.length}`);
  const vars: Record<string, string> = {};
  drafts.forEach((d, i) => {
    const subject = d.match(/^subject:\s*(.+)$/m)?.[1]?.trim() ?? "";
    const body = draftBody(d).replace("{{unsubscribe_url}}", unsubscribeUrl).trim();
    if (!subject || body.includes("{{")) throw new Error(`${q.key}: email ${i + 1} has no subject or an unfilled placeholder`);
    vars[`s${i + 1}_subject`] = subject;
    vars[`s${i + 1}_body`] = body.split("\n").join("<br/>");
  });
  return vars;
}

/** Every reason one approved sequence may not be uploaded now; empty = upload. Never throws. */
export async function uploadProblems(store: LeadStore, q: QueueItem, deps: ProviderDeps, now: Date): Promise<string[]> {
  const out: string[] = [];
  try {
    const lead = store.getLead(q.leadId);
    const contact = store.contacts(q.leadId).at(-1);
    if (!lead || !contact) return ["no lead or no evidenced address"];
    if (store.events(q.leadId).some((e) => e.type === "suppress" || e.type === "reply")) return ["suppressed or replied"];
    if (q.drafting?.verdict !== "pass") out.push(`drafting verdict is ${q.drafting?.verdict ?? "missing"}`);
    const drafts = [q.draft, ...(q.sequence ?? [])];
    if (drafts.length !== 3) out.push(`expected 3 emails, found ${drafts.length}`);
    const report = await lintBatch(drafts.map((raw, i) => ({ path: `queue/${q.key.replace(/[^A-Za-z0-9._-]/g, "_")}-${i}.md`, raw })), { today: sydneyToday(now) });
    if (!report.ok) out.push(`outreach:lint failed on ${report.files.filter((f) => f.failures.length).map((f) => f.path).join(", ")}`);
    const extra = gateExtras({ contact, now, tier: lead.tier ?? "B" });
    for (const [i, d] of drafts.entries()) {
      const m = findingMatchesData(d, lead, extra);
      if (!m.ok) out.push(`email ${i + 1}: ${m.reasons.join("; ")}`);
    }
    if (out.length) return out;
    if (!(await findingStillTrue(store, q, deps.fetch))) return ["the finding is no longer true on their live site"];
    await deps.assertNotSuppressed(contact.email);
    await deps.assertPolicyLive();
  } catch (err) {
    out.push(redact((err as Error).message));
  }
  return out;
}

export interface ProviderTickResult {
  status: string;
  uploaded: string[];
  log: string[];
}

/**
 * One provider tick. `queueDue` queues new sequences (cli.ts passes queueSequences).
 * Writes the state through `save` before returning, even on an error.
 */
export async function providerTick(
  store: LeadStore,
  cfg: ProviderConfig,
  deps: ProviderDeps,
  io: { load(): OutreachState; save(s: OutreachState): void },
  now: Date,
  queueDue: (ledger: SpendLedger) => Promise<string[]>,
): Promise<ProviderTickResult> {
  const state = io.load();
  const uploaded: string[] = [];
  const log: string[] = [];
  const at = now.toISOString();
  const done = (status: string): ProviderTickResult => {
    io.save(state);
    return { status, uploaded, log };
  };
  if (!cfg.campaignB) {
    // Without campaign B nothing is synced, so campaign A must not keep sending unwatched.
    try {
      await setRunning(cfg, deps, state, false);
    } catch (err) {
      const detail = `could not pause the Instantly campaign: ${redact((err as Error).message)}`;
      store.appendEvent({ type: "incident", leadId: "-", at, scope: "all", open: true, detail, by });
      await deps.notify("Outreach: could not pause Instantly", `${detail}\n\nPause the campaign by hand in Instantly now.`);
      return done(detail);
    }
    return done("not configured: INSTANTLY_CAMPAIGN_B is not set, nothing synced or sent");
  }

  // 1. Sync, whatever the mode.
  try {
    const s = await syncFromProvider(store, cfg, deps, state, now);
    log.push(...s.log);
    // A clean sync picks up everything a failed one missed (the cursors only move past handled emails).
    if (openIncidents(store).some((i) => i.scope === "sync")) store.appendEvent({ type: "incident", leadId: "-", at, scope: "sync", open: false, detail: "sync from Instantly works again", by });
    if (s.alerts.length) {
      await deps.notify(
        `Outreach reply: ${s.alerts.length === 1 ? "an installer" : `${s.alerts.length} installers`} replied`,
        ["An installer replied. Instantly has stopped their sequence.", "Answer from the Instantly Unibox as soon as you can (target: within 4 business hours), then record it:", "  npm run leads -- answered LEAD_ID --by Basem", "", ...s.alerts.map((a) => {
          const [id, kind] = a.split(" ");
          return `  ${store.getLead(id)?.code ?? id}  ${kind}`;
        })].join("\n"),
      );
    }
  } catch (err) {
    // Could not read replies: an opt-out may be waiting. Stop sending until someone looks.
    const detail = `sync from Instantly failed: ${redact((err as Error).message)}`;
    store.appendEvent({ type: "incident", leadId: "-", at, scope: "sync", open: true, detail, by });
    log.push(detail);
  }

  // 1b. Carry local suppressions to Instantly, retried every tick until recorded (provider_suppressed).
  try {
    log.push(...(await ensureProviderSuppression(store, cfg, deps.client, now, by)));
  } catch (err) {
    const detail = `suppress at the provider failed: ${redact((err as Error).message)}`;
    try {
      store.appendEvent({ type: "incident", leadId: "-", at, scope: "all", open: true, detail, by });
    } catch {
      /* logged below */
    }
    log.push(detail);
  }

  // 2. Run or pause.
  let reason: string | null;
  try {
    reason = await holdReason(store, cfg, deps, state, now);
  } catch (err) {
    reason = `could not check whether sending may run: ${redact((err as Error).message)}`;
  }
  try {
    await setRunning(cfg, deps, state, reason === null);
  } catch (err) {
    const detail = `could not ${reason === null ? "activate" : "pause"} the Instantly campaign: ${redact((err as Error).message)}`;
    store.appendEvent({ type: "incident", leadId: "-", at, scope: "all", open: true, detail, by });
    if (reason !== null) await deps.notify("Outreach: could not pause Instantly", `${detail}\n\nPause the campaign by hand in Instantly now.`);
    return done(detail);
  }
  if (reason !== null) return done(`paused: ${reason}`);

  // 3. Queue, approve, upload. Any error stops this tick, opens an upload incident (closed by the next successful upload) and still saves the state.
  try {
    return await queueAndUpload();
  } catch (err) {
    const detail = `upload stopped: ${redact((err as Error).message)}`;
    store.appendEvent({ type: "incident", leadId: "-", at, scope: "upload", open: true, detail, by });
    log.push(detail);
    return done(detail);
  }

  async function queueAndUpload(): Promise<ProviderTickResult> {
  log.push(...(await queueDue(stateLedger(state))));
  if (cfg.mode === "auto" && autoApprovalAllowed(store)) {
    const r = await approveBatch(store, "outreach-auto", now);
    log.push(...r.approved.map((k) => `approved ${k}`), ...r.failed);
  }
  const ready = store.queue().filter((q) => q.status === "approved" && q.step === "email" && /^site-cold\.v[2-9]\b/.test(q.template)).sort((a, b) => (a.updatedAt < b.updatedAt ? -1 : 1));
  for (const q of ready) {
    if (store.events(q.leadId).some((e) => e.type === "send_attempt" && e.key === q.key)) continue;
    const tier = store.getLead(q.leadId)?.tier ?? "B";
    const week = uploadsThisWeek(store, now);
    if (week.all >= cfg.weeklyCap) return done(`weekly cap reached (${cfg.weeklyCap} first contacts in 7 days)`);
    if (tier === "A" && (week.a >= cfg.weeklyCapA || !cfg.campaignA)) continue;
    const problems = await uploadProblems(store, q, deps, now);
    if (problems.length) {
      // Held for Basem, not cancelled: the drafts may only need a fresh check.
      store.putQueueItem({ ...q, status: "pending_review", hold: `not uploaded: ${problems.join("; ")}`, updatedAt: at, history: [...q.history, { at, from: q.status, to: "pending_review", by, note: problems.join("; ") }] });
      log.push(`${q.key}: held (${problems.length} problem${problems.length === 1 ? "" : "s"})`);
      continue;
    }
    const contact = store.contacts(q.leadId).at(-1)!;
    const lead = store.getLead(q.leadId)!;
    const vars = customVariables(q, deps.unsubscribeUrl(contact.email));
    // Recorded and saved before the upload: a crash can never upload twice (the idempotency key covers retries).
    store.appendEvent({ type: "send_attempt", leadId: q.leadId, at, key: q.key, by });
    await deps.persist?.();
    const r = await deps.client.addLeads(tier === "A" ? cfg.campaignA : cfg.campaignB, [{ email: contact.email, company_name: lead.site.identity.name ?? "", website: lead.site.finalUrl ?? "", custom_variables: vars }], q.key);
    if (r.uploaded !== 1) {
      store.appendEvent({ type: "incident", leadId: q.leadId, at, scope: "upload", open: true, detail: `Instantly skipped ${q.key} (already in the workspace or on its blocklist)`, by });
      log.push(`${q.key}: skipped by Instantly`);
      continue;
    }
    // "posted" = handed to Instantly; it records email 1 as sent for the caps and the follow-up count.
    store.putQueueItem({ ...q, status: "posted", postedAt: at, updatedAt: at, history: [...q.history, { at, from: q.status, to: "posted", by, note: `uploaded to Instantly (${tier === "A" ? "Tier A" : "Tier B"} campaign)` }] });
    store.appendEvent({ type: "email_sent", leadId: q.leadId, at, step: "email", by });
    stateOf(state).sentCount[q.leadId] ??= 0;
    uploaded.push(q.key);
    if (openIncidents(store).some((i) => i.scope === "upload")) store.appendEvent({ type: "incident", leadId: "-", at, scope: "upload", open: false, detail: "an upload succeeded again", by });
  }
  return done(uploaded.length ? `uploaded ${uploaded.length}` : "nothing approved to upload");
  }
}

/** Weekly: remove finished leads from the campaigns to free Instantly's contact cap. Our store keeps their history; the blocklist keeps opt-outs. */
export async function weeklyCleanup(cfg: ProviderConfig, client: InstantlyClient): Promise<string[]> {
  const out: string[] = [];
  for (const id of [cfg.campaignB, cfg.campaignA].filter(Boolean)) {
    for (const status of [LEAD_STATUS.completed, LEAD_STATUS.bounced, LEAD_STATUS.unsubscribed]) {
      await client.deleteLeads(id, status);
      out.push(`campaign ${id}: removed leads with status ${status}`);
    }
  }
  return out;
}

/**
 * Queues one v2 sequence for each graded lead with an evidenced address and no
 * queue item yet. A sequence the code gate holds (or a lead with no usable
 * name) is queued with `hold`, for Basem; it is never approved automatically.
 * `operational` answers whether Google still lists the business as open
 * (cli.ts passes the Places check; it is held in memory only).
 */
export async function queueSequences(
  store: LeadStore,
  sender: Sender,
  who: string,
  now: Date,
  deps: SequenceDeps & { operational?: (placeId: string) => Promise<boolean> } = {},
): Promise<string[]> {
  const log: string[] = [];
  const queued = new Set(store.queue().map((q) => q.key));
  for (const lead of store.leads()) {
    const contact = store.contacts(lead.id).at(-1);
    if (!contact || queued.has(`${lead.id}:email`) || lead.score.grade === "D" || isSuppressed(store, lead.id)) continue;
    if (!lead.site.signals.some((x) => x.kind === "quotable" && (x.id === "no_tel_link" || x.id === "no_enquiry_form"))) continue;
    if (deps.operational && !(await deps.operational(lead.placeId))) {
      log.push(`skip ${lead.code}: not listed as operational`);
      continue;
    }
    const name = lead.site.identity.name?.trim();
    const noName = !name || GENERIC_NAME.test(name) ? "no usable business name on their own website" : undefined;
    const { drafts, drafting } = await draftSequence(lead, { sender, businessName: name || "there", contact, tier: lead.tier ?? "B", now }, deps);
    const hold = noName ?? (drafting.verdict === "held" ? `the code gate held the drafts: ${drafting.reasons.join("; ")}` : undefined);
    const item = enqueue(store, { leadId: lead.id, step: "email", template: SEQUENCE_TEMPLATE, draft: drafts[0], signal: lead.site.signals.find((x) => x.kind === "quotable")?.id, hold }, who, now);
    store.putQueueItem({ ...item, sequence: drafts.slice(1), drafting });
    store.appendEvent({ type: "model", leadId: lead.id, at: now.toISOString(), task: "sequence", promptVersion: drafting.promptVersion, model: drafting.model, verdict: drafting.verdict, ...(drafting.reasons.length ? { note: drafting.reasons.join("; ").slice(0, 500) } : {}), by: who });
    log.push(`queued ${item.key}${hold ? " (HELD)" : ""}`);
  }
  return log;
}
