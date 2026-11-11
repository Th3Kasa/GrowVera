/**
 * Re-measurement for Fix Sprint clients.
 *
 * Daily (remeasure.yml): re-run the frozen baseline questions and email a
 * report of the new share of answers. This job does not refund. Refunds are
 * manual under the Terms. The founder is notified so a person can review.
 *
 *   npm run aeo:remeasure
 */
import "../env";
import { isConfigured } from "../../lib/airtable";
import { listByStatus, updateClient, type ClientRecord } from "../../lib/clients";
import { sendClientEmail } from "../../lib/clientMail";
import { notifyFounder } from "../../lib/notify";
import { SPRINT_GUARANTEE } from "../../lib/tiers";
import { runAudit } from "./audit";
import { enginesFor } from "./engines";
import { saveAudit } from "./store";
import { remeasureReport } from "./emails";
import { refuseMissingIntake, subjectOf } from "./deliver";
import type { AuditPrompt } from "./types";

const DAY = 86_400_000;

/**
 * Numeric comparison used only in the internal note and the smoke test.
 * It does not issue a refund.
 */
export function guaranteeMet(baseline: number, current: number): boolean {
  if (baseline <= 0) return current >= SPRINT_GUARANTEE.zeroBaselineFloor;
  return current >= baseline * SPRINT_GUARANTEE.multiplier;
}

function due(c: ClientRecord): boolean {
  const last = Date.parse(c.fields.LastMeasuredAt ?? "");
  const every = 7;
  const guaranteeDue = c.fields.Status === "sprint_active" && !c.fields.GuaranteeOutcome && Date.parse(c.fields.GuaranteeDueAt ?? "") <= Date.now();
  return guaranteeDue || Number.isNaN(last) || Date.now() - last >= every * DAY;
}

async function main() {
  if (!isConfigured()) return console.log("Airtable not configured; nothing to re-measure.");
  if (enginesFor("full").length === 0) return console.log("No live AI engines configured; skipping re-measure.");

  const clients = (await listByStatus(["sprint_active"])).filter(due);
  console.log(`\n📈 Re-measure: ${clients.length} due`);

  for (const c of clients) {
    const f = c.fields;
    let prompts: AuditPrompt[] | undefined;
    try {
      prompts = f.PromptSet ? (JSON.parse(f.PromptSet) as AuditPrompt[]) : undefined;
    } catch {
      prompts = undefined;
    }
    // No frozen prompt set means no full baseline yet (e.g. sprint bought after a
    // mini check): this run becomes the baseline (saveAudit freezes it).
    console.log(`▸ ${f.Business} (${f.Status})${prompts?.length ? "" : ": running baseline"}`);
    const subject = subjectOf(c);
    if (!subject) {
      await refuseMissingIntake(c, "Re-measure");
      continue;
    }
    try {
      const result = await runAudit(subject, "full", { prompts: prompts?.length ? prompts : undefined, log: (m) => console.log(`   ${m}`) });
      await saveAudit(c, result);
      if (!prompts?.length) continue;
      const baseline = f.BaselineShare ?? 0;
      const current = result.score.shareOfAnswer;
      console.log(`   baseline ${Math.round(baseline * 100)}% → now ${Math.round(current * 100)}%`);

      const reviewDue = f.Status === "sprint_active" && !f.GuaranteeOutcome && Date.parse(f.GuaranteeDueAt ?? "") <= Date.now();
      if (!reviewDue) continue;

      const met = guaranteeMet(baseline, current);
      await updateClient(c.id, {
        GuaranteeOutcome: "measured",
        Status: "sprint_complete",
      });
      if (f.Email) {
        const mail = remeasureReport(f.Business ?? "your business", baseline, current);
        await sendClientEmail({ to: f.Email, subject: mail.subject, text: mail.text, kind: "transactional", leadId: f.LeadId, sender: "system" });
      }
      await notifyFounder(
        `[GrowVera] Sprint re-measure for review: ${f.Business}`,
        `Baseline ${Math.round(baseline * 100)}% → ${Math.round(current * 100)}%. Comparison ${met ? "met" : "not met"} the old numeric test. No refund was issued. Review manually under the Terms.`,
      );
    } catch (err) {
      console.error(`   ✗ ${(err as Error).message}`);
    }
  }
}

if (process.argv[1]?.includes("remeasure")) {
  main().catch((err) => {
    console.error("Re-measure failed:", err);
    process.exitCode = 1;
  });
}
