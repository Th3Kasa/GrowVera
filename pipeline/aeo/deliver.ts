/**
 * Delivery runner: the code half of the Delivery agent. Picks up every lead
 * waiting for an audit, runs it, stores the report, emails the client, and
 * moves the CRM stage. Run by .github/workflows/deliver.yml on dispatch (Stripe
 * payment, mini-audit form, agent API) and every 3 hours as a sweep, so
 * nothing waits on anyone remembering.
 *
 *   npm run aeo:deliver                 # sweep the queue
 *   npm run aeo:deliver -- --lead <id>  # one lead only
 *
 * Guardrails: daily spend cap (AEO_DAILY_BUDGET_USD, default 50), audits call
 * only approved engines (configured AND in PUBLIC_ENGINES, see approvedEngines;
 * with none, free Scorecards run in no-AI mini mode with zero engines, and
 * queued full audits are held with one note and one founder alert, and
 * not run), never emails a simulated audit, and every send goes through
 * src/lib/clientMail (suppression, daily ceiling, Messages log). A lead is marked
 * delivered only once its report email has actually been sent; until then it
 * sits at mini_unsent / audit_unsent and the next sweep resends the stored
 * report without paying for the audit again.
 *
 * Review queue: Basem reads every Scorecard before it is emailed (owner decision,
 * 16 Dec 2026: free Scorecards go out without the AI section, each hand-checked).
 * A freshly run mini audit, with or without AI, is saved, set to mini_review and announced to the founder, and
 * nothing is sent. Once he sets Status to mini_approved the next sweep emails
 * the stored report (no engine call) and sets mini_sent.
 */
import "../env";
import { listRecords, isConfigured, TABLES, notEmpty, withinHours } from "../../src/lib/store";
import { listByStatus, getClient, updateClient, QUEUE_STATUSES, UNSENT_STATUS, type ClientFields, type ClientRecord } from "../../src/lib/clients";
import { decodeAudit } from "../../src/lib/auditStore";
import { sendClientEmail } from "../../src/lib/clientMail";
import { notifyFounder } from "../../src/lib/notify";
import { alertDue } from "../../src/lib/settings";
import { approvedEngines, noApprovedEngineReason } from "./engines";
import { runAudit } from "./audit";
import { saveAudit } from "./store";
import { miniDelivered, fullDelivered } from "./emails";
import { missingTradeSuburb } from "../../src/lib/intake";
import type { ScorecardNumbers } from "../../src/lib/qualify";
import type { AuditResult, AuditSubject } from "./types";

function arg(name: string): string | undefined {
  const i = process.argv.indexOf(`--${name}`);
  return i > -1 ? process.argv[i + 1] : undefined;
}

const budget = () => Number(process.env.AEO_DAILY_BUDGET_USD || 50);

async function spentToday(): Promise<number> {
  if (!isConfigured()) return 0;
  const recs = await listRecords<{ AuditCostUsd?: number }>(TABLES.leads(), {
    where: [notEmpty("AuditAt"), withinHours("AuditAt", 24)],
    fields: ["AuditCostUsd"],
  });
  return recs.reduce((s, r) => s + (r.fields?.AuditCostUsd ?? 0), 0);
}

/**
 * The audit subject for a CRM record, or null when trade or suburb is blank.
 * There are deliberately no defaults: the questions are written from the trade
 * and suburb, so a guessed "local business in Sydney" would be a wrong audit.
 */
const NUMBER_KEYS: (keyof ScorecardNumbers)[] = ["avgJobValue", "leadsPerMonth", "leadSpendPerMonth", "jobsWonPerMonth", "openBatteryQuotes"];

/** The visitor's numbers from the ScorecardAnswers JSON: bad JSON and non-numeric values are ignored. */
function numbersOf(raw: string | undefined): ScorecardNumbers | undefined {
  if (!raw) return undefined;
  let parsed: unknown;
  try {
    parsed = JSON.parse(raw);
  } catch {
    return undefined;
  }
  if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) return undefined;
  const out: ScorecardNumbers = {};
  for (const k of NUMBER_KEYS) {
    const v = (parsed as Record<string, unknown>)[k];
    if (typeof v === "number" && Number.isFinite(v) && v >= 0) out[k] = v;
  }
  return Object.keys(out).length ? out : undefined;
}

/** The data the visitor gave on the requested Scorecard, or undefined when there is none. */
function requestedOf(f: ClientFields): AuditSubject["requested"] {
  const numbers = numbersOf(f.ScorecardAnswers);
  const consented = f.ResponseTestConsent === true && !!f.ResponseTestConsentAt && !!f.ResponseTestAt;
  const minutes = typeof f.ResponseTestMinutes === "number" && Number.isFinite(f.ResponseTestMinutes) && f.ResponseTestMinutes >= 0 ? f.ResponseTestMinutes : undefined;
  if (!numbers && !consented) return undefined;
  return {
    ...(numbers ? { numbers } : {}),
    ...(consented ? { responseTest: { consentAt: f.ResponseTestConsentAt as string, dueAt: f.ResponseTestAt as string, ...(minutes != null ? { minutes } : {}) } } : {}),
  };
}

/** The outreach mini-check uses public data only: the subject without anything the visitor gave. */
export function outreachSubject(s: AuditSubject): AuditSubject {
  const { requested: _requested, ...rest } = s;
  return rest;
}

/**
 * What the sweep does with a mini-tier lead. A fresh audit is run and queued for
 * Basem's read; only an approved lead with a stored report is sent.
 */
export function nextMiniStep(status: string, hasStoredReport: boolean): "run-and-queue" | "send-stored" | "skip" {
  if (status === "mini_approved") return hasStoredReport ? "send-stored" : "skip";
  if (status === "mini_unsent" && hasStoredReport) return "send-stored";
  if (status === "mini_requested" || status === "mini_unsent") return "run-and-queue";
  return "skip";
}

const APPROVED_STATUS = "mini_approved";
const NO_STORED_REPORT_NOTE = "Approved, but no stored report to send; set Status back to mini_requested to run it again.";

export function subjectOf(c: ClientRecord): AuditSubject | null {
  const f = c.fields as ClientFields;
  if (missingTradeSuburb(f.Category, f.Region).length) return null;
  const requested = requestedOf(f);
  return {
    leadId: f.LeadId as string,
    business: f.Business || f.Name || "Your business",
    trade: String(f.Category).trim(),
    suburb: String(f.Region).trim(),
    website: f.Website || null,
    phone: f.Phone,
    ...(requested ? { requested } : {}),
  };
}

/** Log, note once on the CRM record, and skip. Never defaults the missing fields. */
async function refuseMissingIntake(c: ClientRecord, job: string): Promise<boolean> {
  const missing = missingTradeSuburb(c.fields.Category, c.fields.Region);
  if (!missing.length) return false;
  const note = `${job} not run: ${missing.join(" and ")} missing. Ask the client for them; nothing was defaulted.`;
  console.log(`   ✗ ${note}`);
  if (!c.fields.Notes?.includes(note)) await updateClient(c.id, { Notes: appendNote(c.fields.Notes, note) });
  return true;
}

async function deliverOne(c: ClientRecord): Promise<"delivered" | "queued" | "skipped" | "failed"> {
  const f = c.fields;
  const tier = f.Status === APPROVED_STATUS ? "mini" : QUEUE_STATUSES[f.Status ?? ""];
  if (!tier || !f.LeadId) return "skipped";
  if (!f.Email) {
    await updateClient(c.id, { Notes: appendNote(f.Notes, "No email on record; audit not run.") });
    return "skipped";
  }

  const stored = f.Status === APPROVED_STATUS ? storedReport(c, "mini") : storedUnsentReport(c, tier);
  let result: AuditResult;
  let url: string;
  const step = tier === "mini" ? nextMiniStep(f.Status ?? "", !!stored) : stored ? "send-stored" : "run-and-queue";
  if (step === "skip") {
    if (f.Status === APPROVED_STATUS && !f.Notes?.includes(NO_STORED_REPORT_NOTE)) await updateClient(c.id, { Notes: appendNote(f.Notes, NO_STORED_REPORT_NOTE) });
    console.log("   ✗ nothing to send for this lead");
    return "skipped";
  }
  if (stored) {
    ({ result, url } = stored);
    console.log(f.Status === APPROVED_STATUS ? "   sending the approved report" : "   resending the stored report (email did not go out last time)");
  } else {
    const subject = subjectOf(c);
    if (!subject) {
      await refuseMissingIntake(c, "Audit");
      return "skipped";
    }
    // No approved engine: the free Scorecard runs with zero engines (no-AI mini mode, never simulated).
    const noAi = tier === "mini" && approvedEngines().length === 0;
    result = await runAudit(subject, tier, { log: (m) => console.log(`   ${m}`), ...(noAi ? { noAi } : {}) });
    if (result.simulated && process.env.AEO_ALLOW_SIMULATED !== "1") {
      console.log("   ✗ no live AI engines configured; refusing to deliver a simulated audit");
      return "failed";
    }
    const okAnswers = result.answers.filter((a) => !a.error).length;
    if (okAnswers < Math.ceil(result.answers.length * 0.5)) {
      console.log(`   ✗ only ${okAnswers}/${result.answers.length} answers succeeded; holding for retry`);
      await updateClient(c.id, { Notes: appendNote(f.Notes, `Audit attempt failed (${okAnswers}/${result.answers.length} answers). Will retry.`) });
      return "failed";
    }
    ({ url } = await saveAudit(c, result));
    if (tier === "mini") {
      // Basem reads every Scorecard before it is emailed: hold it, do not send.
      await updateClient(c.id, { Status: "mini_review" });
      const test = f.ResponseTestConsent ? `\n\nResponse test consented${f.ResponseTestAt ? `, due ${f.ResponseTestAt}` : ""}.` : "";
      await notifyFounder(
        `[GrowVera] Scorecard ready for your read: ${f.Business}`,
        `${url}\n\nRead it, then set Status to mini_approved and the next sweep sends it. Nothing is sent until you do.${test}`,
      );
      console.log(`   ✓ mini queued for review → ${url} (not emailed)`);
      return "queued";
    }
  }

  const mail = tier === "mini" ? miniDelivered(result, url, f.LeadId) : fullDelivered(result, url);
  const sent = await sendClientEmail({ to: f.Email, subject: mail.subject, text: mail.text, kind: "transactional", automated: true, leadId: f.LeadId, sender: "delivery" });
  if (!sent.ok) {
    // Never mark delivered on an unsent email: hold the stored report for the next sweep.
    const unsentNote = `Report ready but email not sent: ${sent.reason}. Will resend.`;
    await updateClient(c.id, { Status: UNSENT_STATUS[tier], ...(f.Notes?.includes(unsentNote) ? {} : { Notes: appendNote(f.Notes, unsentNote) }) });
    console.log(`   ✗ ${tier} report stored at ${url} but email not sent: ${sent.reason}`);
    if (tier === "full" && f.Status !== UNSENT_STATUS.full) {
      await notifyFounder(`[GrowVera] Audit report NOT emailed: ${f.Business}`, `${url}\nReason: ${sent.reason}\nThe runner will retry on each sweep.`);
    }
    return "failed";
  }
  await updateClient(c.id, { Status: tier === "mini" ? "mini_sent" : "audit_delivered", LastEmailAt: new Date().toISOString() });
  if (tier === "full") {
    await notifyFounder(
      `[GrowVera] Audit delivered: ${f.Business}`,
      `${result.summary}\n\nShare ${Math.round(result.score.shareOfAnswer * 100)}% · score ${result.score.overall} · cost ~US$${result.costUsd}\n${url}\nEmail: sent`,
    );
  }
  console.log(`   ✓ ${tier} delivered → ${url} (email sent)`);
  return "delivered";
}

/** The stored report for a lead whose email did not go out, if it matches the tier. */
export function storedUnsentReport(c: ClientRecord, tier: "mini" | "full"): { result: AuditResult; url: string } | null {
  return c.fields.Status !== UNSENT_STATUS[tier] ? null : storedReport(c, tier);
}

/** The stored report on the record, whatever its status, if it matches the tier. */
export function storedReport(c: ClientRecord, tier: "mini" | "full"): { result: AuditResult; url: string } | null {
  const f = c.fields;
  if (!f.AuditData || !f.ReportUrl) return null;
  const result = decodeAudit(f.AuditData);
  return result && result.tier === tier ? { result, url: f.ReportUrl } : null;
}

/** The one note a held lead gets while no engine is approved. */
export const NO_APPROVED_ENGINE_NOTE = "No approved answer engine configured; set PUBLIC_ENGINES";

/**
 * Split a sweep by what it needs. With no approved engine, free Scorecards
 * still run (no-AI mini mode: no engine call, and they only ever end at
 * mini_review); a full audit that would run fresh is held, and a stored full
 * report whose email did not go out still runs.
 */
export function planSweep(queue: ClientRecord[], approvedCount: number): { run: ClientRecord[]; hold: ClientRecord[] } {
  if (approvedCount > 0) return { run: queue, hold: [] };
  const run: ClientRecord[] = [];
  const hold: ClientRecord[] = [];
  for (const c of queue) {
    const tier = c.fields.Status === APPROVED_STATUS ? "mini" : QUEUE_STATUSES[c.fields.Status ?? ""];
    // A mini lead makes no engine call here (no-AI mini mode, or an approved lead sending its stored report). Only a fresh full audit needs an engine.
    (tier === "mini" || (tier && storedUnsentReport(c, tier)) ? run : hold).push(c);
  }
  return { run, hold };
}

export interface HoldDeps {
  updateClient: (id: string, fields: Partial<ClientFields>) => Promise<unknown>;
  notifyFounder: (subject: string, body: string) => Promise<unknown>;
  log: (line: string) => void;
}

/**
 * No approved engine: leave each lead queued (status unchanged: not delivered,
 * not failed), add the note once per lead, and alert the founder once, only on
 * the sweep that first notes a lead, so later scheduled sweeps do not repeat it.
 * Returns how many leads were newly noted.
 */
export async function holdForNoApprovedEngine(leads: ClientRecord[], deps: HoldDeps = { updateClient, notifyFounder, log: console.log }): Promise<number> {
  const fresh = leads.filter((c) => !c.fields.Notes?.includes(NO_APPROVED_ENGINE_NOTE));
  for (const c of fresh) {
    const Notes = appendNote(c.fields.Notes, NO_APPROVED_ENGINE_NOTE);
    await deps.updateClient(c.id, { Notes });
    c.fields.Notes = Notes;
  }
  deps.log(`   holding ${leads.length} audit(s), not run: ${NO_APPROVED_ENGINE_NOTE} (${fresh.length} newly noted)`);
  if (fresh.length) {
    await deps.notifyFounder(
      "[GrowVera] Full audits waiting: no approved answer engine",
      `${fresh.length} newly queued full audit(s) (${leads.length} waiting in all) are held and were not run: no engine is both configured (key + model in GitHub Actions) and listed in PUBLIC_ENGINES. Set PUBLIC_ENGINES to the engines that have passed QA. The leads stay queued and run on the next sweep after that. Free Scorecards are not held: they run without the AI section and wait for your read.`,
    );
  }
  return fresh.length;
}

function appendNote(existing: string | undefined, note: string): string {
  return `${existing ? `${existing}\n` : ""}[${new Date().toISOString().slice(0, 16)}] ${note}`.slice(-5000);
}

async function main() {
  if (!isConfigured()) {
    console.log("Airtable not configured; nothing to deliver. (Use `npm run aeo` for a one-off local audit.)");
    return;
  }
  const one = arg("lead");
  let queue = one ? [await getClient(one)].filter((x): x is ClientRecord => !!x) : await listByStatus([...Object.keys(QUEUE_STATUSES), APPROVED_STATUS]);
  // Paid work first, then free checks; oldest first within each.
  const paidFirst = (c: ClientRecord) => (QUEUE_STATUSES[c.fields.Status ?? ""] === "full" ? -1 : 0);
  queue.sort((a, b) => paidFirst(a) - paidFirst(b) || (a.createdTime ?? "").localeCompare(b.createdTime ?? ""));
  console.log(`\n📦 Delivery runner: ${queue.length} in queue`);
  if (queue.length && approvedEngines().length === 0 && process.env.AEO_ALLOW_SIMULATED !== "1") {
    console.log(`   ${noApprovedEngineReason()} Free Scorecards run without the AI section; full audits are held.`);
    const plan = planSweep(queue, 0);
    await holdForNoApprovedEngine(plan.hold);
    queue = plan.run; // stored reports whose email did not go out can still be resent: no engine is called
    if (!queue.length) return;
  }

  let spent = await spentToday();
  const counts = { delivered: 0, queued: 0, skipped: 0, failed: 0 };
  for (const c of queue) {
    if (spent >= budget()) {
      if (await alertDue("budget", 6)) await notifyFounder("[GrowVera] Daily audit budget reached", `Spent ~US$${spent.toFixed(2)} of US$${budget()} in 24h. ${queue.length - counts.delivered} audits waiting. Raise AEO_DAILY_BUDGET_USD to continue.`);
      console.log(`   budget reached (US$${spent.toFixed(2)})`);
      break;
    }
    console.log(`▸ ${c.fields.Business} (${c.fields.Status})`);
    try {
      const r = await deliverOne(c);
      counts[r]++;
      if (r === "delivered" || r === "queued") spent = await spentToday();
    } catch (err) {
      counts.failed++;
      console.error(`   ✗ ${(err as Error).message}`);
    }
  }
  if (counts.failed && (await alertDue("delivery_failed", 2))) await notifyFounder("[GrowVera] Delivery failures", `${counts.failed} audit(s) failed this run. Check the deliver workflow logs.`);
  console.log(`Done: ${counts.delivered} delivered · ${counts.queued} queued for review · ${counts.skipped} skipped · ${counts.failed} failed\n`);
}

if (process.argv[1]?.includes("deliver")) {
  main().catch((err) => {
    console.error("Delivery runner failed:", err);
    process.exitCode = 1;
  });
}
