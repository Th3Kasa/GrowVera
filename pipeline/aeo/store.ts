import { mkdirSync, writeFileSync } from "node:fs";
import path from "node:path";
import { OUTPUT_DIR } from "../config";
import { encodeAudit } from "../../src/lib/auditStore";
import { updateClient, newReportKey, reportUrl, type ClientRecord, type ClientFields } from "../../src/lib/clients";
import { hasAi } from "./score";
import type { AuditResult } from "./types";

/**
 * Persist an audit on the lead record and write the untrimmed JSON to
 * pipeline/output/audits/ (uploaded as a workflow artifact). The first full
 * audit freezes the prompt set and the baseline share, so later measurements
 * are comparable.
 */
export async function saveAudit(client: ClientRecord, result: AuditResult): Promise<{ key: string; url: string }> {
  const leadId = client.fields.LeadId as string;
  const key = client.fields.ReportKey || newReportKey();
  const url = reportUrl(leadId, key);

  const dir = path.join(OUTPUT_DIR, "audits");
  mkdirSync(dir, { recursive: true });
  writeFileSync(path.join(dir, `${leadId}-${result.tier}-${Date.now()}.json`), JSON.stringify(result, null, 2));

  const fields: ClientFields = {
    AuditData: encodeAudit(result),
    ReportKey: key,
    ReportUrl: url,
    AuditTier: result.tier,
    AuditAt: result.createdAt,
    AuditCostUsd: result.costUsd,
    AeoScore: result.score.overall,
    LastMeasuredAt: result.createdAt,
  };
  // A no-AI run has no share of answer: leave those fields unset rather than store a false 0.
  if (hasAi(result)) {
    fields.ShareOfAnswer = Math.round(result.score.shareOfAnswer * 1000) / 1000;
    fields.CurrentShare = fields.ShareOfAnswer;
  }
  if (!client.fields.Website && result.subject.website) fields.Website = result.subject.website;
  if (result.tier === "full" && !client.fields.PromptSet) {
    fields.PromptSet = JSON.stringify(result.prompts);
    if (fields.ShareOfAnswer != null) fields.BaselineShare = fields.ShareOfAnswer;
  }
  await updateClient(client.id, fields);
  return { key, url };
}
