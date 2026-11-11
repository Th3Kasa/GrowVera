/**
 * Delivery runner: the code half of the Delivery agent. Picks up every lead
 * waiting for an audit, runs it, stores the report, emails the client, and
 * moves the CRM stage. Run by .github/workflows/deliver.yml on dispatch (Stripe
 * payment, mini-audit form, agent API) and every 15 minutes as a sweep, so
 * nothing waits on anyone remembering.
 *
 *   npm run aeo:deliver                 # sweep the queue
 *   npm run aeo:deliver -- --lead <id>  # one lead only
 *
 * Guardrails: daily spend cap (AEO_DAILY_BUDGET_USD, default 50), never emails
 * a simulated audit (no live engines configured), and every send goes through
 * lib/clientMail (throttle, suppression, Messages log).
 */
import "../env";
import { listRecords, isConfigured, AIRTABLE } from "../../lib/airtable";
import { listByStatus, getClient, updateClient, QUEUE_STATUSES, type ClientFields, type ClientRecord } from "../../lib/clients";
import { sendClientEmail } from "../../lib/clientMail";
import { notifyFounder } from "../../lib/notify";
import { alertDue } from "../../lib/settings";
import { enginesFor } from "./engines";
import { runAudit } from "./audit";
import { saveAudit } from "./store";
import { miniDelivered, fullDelivered } from "./emails";
import { missingTradeSuburb } from "../../lib/intake";
import type { AuditSubject } from "./types";

function arg(name: string): string | undefined {
  const i = process.argv.indexOf(`--${name}`);
  return i > -1 ? process.argv[i + 1] : undefined;
}

const budget = () => Number(process.env.AEO_DAILY_BUDGET_USD || 50);

async function spentToday(): Promise<number> {
  if (!isConfigured()) return 0;
  const recs = await listRecords<{ AuditCostUsd?: number }>(AIRTABLE.tables.leads(), {
    filterByFormula: `AND({AuditAt} != '', DATETIME_DIFF(NOW(), DATETIME_PARSE({AuditAt}), 'hours') < 24)`,
    fields: ["AuditCostUsd"],
  });
  return recs.reduce((s, r) => s + (r.fields?.AuditCostUsd ?? 0), 0);
}

/**
 * The audit subject for a CRM record, or null when trade or suburb is blank.
 * There are deliberately no defaults: the questions are written from the trade
 * and suburb, so a guessed "local business in Sydney" would be a wrong audit.
 */
export function subjectOf(c: ClientRecord): AuditSubject | null {
  const f = c.fields as ClientFields;
  if (missingTradeSuburb(f.Category, f.Region).length) return null;
  return {
    leadId: f.LeadId as string,
    business: f.Business || f.Name || "Your business",
    trade: String(f.Category).trim(),
    suburb: String(f.Region).trim(),
    website: f.Website || null,
    phone: f.Phone,
  };
}

/** Log, note once on the CRM record, and skip. Never defaults the missing fields. */
export async function refuseMissingIntake(c: ClientRecord, job: string): Promise<boolean> {
  const missing = missingTradeSuburb(c.fields.Category, c.fields.Region);
  if (!missing.length) return false;
  const note = `${job} not run: ${missing.join(" and ")} missing. Ask the client for them; nothing was defaulted.`;
  console.log(`   ✗ ${note}`);
  if (!c.fields.Notes?.includes(note)) await updateClient(c.id, { Notes: appendNote(c.fields.Notes, note) });
  return true;
}

async function deliverOne(c: ClientRecord): Promise<"delivered" | "skipped" | "failed"> {
  const f = c.fields;
  const tier = QUEUE_STATUSES[f.Status ?? ""];
  if (!tier || !f.LeadId) return "skipped";
  if (!f.Email) {
    await updateClient(c.id, { Notes: appendNote(f.Notes, "No email on record; audit not run.") });
    return "skipped";
  }

  const subject = subjectOf(c);
  if (!subject) {
    await refuseMissingIntake(c, "Audit");
    return "skipped";
  }
  const result = await runAudit(subject, tier, { log: (m) => console.log(`   ${m}`) });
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

  const { url } = await saveAudit(c, result);
  const mail = tier === "mini" ? miniDelivered(result, url, f.LeadId) : fullDelivered(result, url, f.LeadId);
  const sent = await sendClientEmail({ to: f.Email, subject: mail.subject, text: mail.text, kind: "transactional", leadId: f.LeadId, sender: "delivery" });
  await updateClient(c.id, {
    Status: tier === "mini" ? "mini_sent" : "audit_delivered",
    LastEmailAt: sent.ok ? new Date().toISOString() : f.LastEmailAt,
    Notes: sent.ok ? f.Notes : appendNote(f.Notes, `Report ready but email not sent: ${sent.reason}`),
  });
  if (tier === "full") {
    await notifyFounder(
      `[GrowVera] Audit delivered: ${f.Business}`,
      `${result.summary}\n\nShare ${Math.round(result.score.shareOfAnswer * 100)}% · score ${result.score.overall} · cost ~US$${result.costUsd}\n${url}\nEmail: ${sent.ok ? "sent" : `NOT sent (${sent.reason})`}`,
    );
  }
  console.log(`   ✓ ${tier} delivered → ${url} (email ${sent.ok ? "sent" : `not sent: ${sent.reason}`})`);
  return "delivered";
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
  const queue = one ? [await getClient(one)].filter((x): x is ClientRecord => !!x) : await listByStatus(Object.keys(QUEUE_STATUSES));
  // Paid work first, then free checks; oldest first within each.
  queue.sort((a, b) => (a.fields.Status === "audit_paid" ? -1 : 0) - (b.fields.Status === "audit_paid" ? -1 : 0) || (a.createdTime ?? "").localeCompare(b.createdTime ?? ""));
  console.log(`\n📦 Delivery runner: ${queue.length} in queue`);
  if (queue.length && enginesFor("full").length === 0 && process.env.AEO_ALLOW_SIMULATED !== "1") {
    console.log("   no live AI engines configured (see .env.example: OPENAI_/XAI_/PERPLEXITY_/GEMINI_ keys + models)");
    if (await alertDue("no_engines", 6)) {
      await notifyFounder("[GrowVera] Audits waiting: no AI engines configured", `${queue.length} audit(s) are queued but no engine keys/models are set in GitHub Actions secrets.`);
    }
    return;
  }

  let spent = await spentToday();
  const counts = { delivered: 0, skipped: 0, failed: 0 };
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
      if (r === "delivered") spent = await spentToday();
    } catch (err) {
      counts.failed++;
      console.error(`   ✗ ${(err as Error).message}`);
    }
  }
  if (counts.failed && (await alertDue("delivery_failed", 2))) await notifyFounder("[GrowVera] Delivery failures", `${counts.failed} audit(s) failed this run. Check the deliver workflow logs.`);
  console.log(`Done: ${counts.delivered} delivered · ${counts.skipped} skipped · ${counts.failed} failed\n`);
}

if (process.argv[1]?.includes("deliver")) {
  main().catch((err) => {
    console.error("Delivery runner failed:", err);
    process.exitCode = 1;
  });
}
