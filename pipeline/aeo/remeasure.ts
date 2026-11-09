/**
 * Re-measurement and the Fix Sprint guarantee, in code.
 *
 * Daily (remeasure.yml): for every sprint client, re-run the frozen baseline
 * prompt set weekly; for retainer clients, monthly. When a sprint reaches its
 * guarantee date, compare against baseline. If it's met, email the result and
 * the retainer offer. If not, refund in full (GUARANTEE_AUTO_REFUND, default
 * on) and email the client. Either way the founder is notified.
 *
 *   npm run aeo:remeasure
 */
import "../env";
import { isConfigured } from "../../lib/airtable";
import { listByStatus, updateClient, type ClientRecord } from "../../lib/clients";
import { sendClientEmail } from "../../lib/clientMail";
import { notifyFounder } from "../../lib/notify";
import { refundOffer } from "../../lib/refund";
import { SPRINT_GUARANTEE } from "../../lib/tiers";
import { runAudit } from "./audit";
import { enginesFor } from "./engines";
import { saveAudit } from "./store";
import { guaranteeResult } from "./emails";
import { subjectOf } from "./deliver";
import type { AuditPrompt } from "./types";

const DAY = 86_400_000;

export function guaranteeMet(baseline: number, current: number): boolean {
  if (baseline <= 0) return current >= SPRINT_GUARANTEE.zeroBaselineFloor;
  return current >= baseline * SPRINT_GUARANTEE.multiplier;
}

function due(c: ClientRecord): boolean {
  const last = Date.parse(c.fields.LastMeasuredAt ?? "");
  const every = c.fields.Status === "retainer" ? 30 : 7;
  const guaranteeDue = c.fields.Status === "sprint_active" && !c.fields.GuaranteeOutcome && Date.parse(c.fields.GuaranteeDueAt ?? "") <= Date.now();
  return guaranteeDue || Number.isNaN(last) || Date.now() - last >= every * DAY;
}

async function main() {
  if (!isConfigured()) return console.log("Airtable not configured; nothing to re-measure.");
  if (enginesFor("full").length === 0) return console.log("No live AI engines configured; skipping re-measure.");

  const clients = (await listByStatus(["sprint_active", "retainer"])).filter(due);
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
    try {
      const result = await runAudit(subjectOf(c), "full", { prompts: prompts?.length ? prompts : undefined, log: (m) => console.log(`   ${m}`) });
      await saveAudit(c, result);
      if (!prompts?.length) continue;
      const baseline = f.BaselineShare ?? 0;
      const current = result.score.shareOfAnswer;
      console.log(`   baseline ${Math.round(baseline * 100)}% → now ${Math.round(current * 100)}%`);

      const guaranteeDue = f.Status === "sprint_active" && !f.GuaranteeOutcome && Date.parse(f.GuaranteeDueAt ?? "") <= Date.now();
      if (!guaranteeDue) continue;

      const met = guaranteeMet(baseline, current);
      let refunded = false;
      if (!met && process.env.GUARANTEE_AUTO_REFUND !== "false") {
        const r = await refundOffer(c, "sprint", `Guarantee missed: ${Math.round(baseline * 100)}% → ${Math.round(current * 100)}%`);
        refunded = r.ok;
        if (!r.ok) console.log(`   refund not issued: ${r.reason}`);
      }
      await updateClient(c.id, {
        GuaranteeOutcome: met ? "met" : refunded ? "missed_refunded" : "missed_refund_pending",
        Status: met ? "sprint_complete" : refunded ? "refunded" : "sprint_active",
      });
      if (f.Email) {
        const mail = guaranteeResult(f.Business ?? "your business", f.LeadId as string, baseline, current, met, refunded);
        await sendClientEmail({ to: f.Email, subject: mail.subject, text: mail.text, kind: "transactional", leadId: f.LeadId, sender: "system" });
      }
      await notifyFounder(
        `[GrowVera] Sprint guarantee ${met ? "MET" : "MISSED"}: ${f.Business}`,
        `Baseline ${Math.round(baseline * 100)}% → ${Math.round(current * 100)}%. ${met ? "Retainer offer sent." : refunded ? "Refunded in full." : "Refund NOT issued automatically, action needed."}`,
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
