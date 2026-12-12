/**
 * Audit results live on the lead record as gzip+base64 JSON (field AuditData)
 * and are rendered to HTML on request by /report/[id]. Airtable caps a long
 * text cell at 100,000 characters, so encodeAudit trims answer text
 * progressively until the payload fits. Scores, competitors, fixes and
 * citations are never trimmed. The untrimmed JSON is kept as a GitHub Actions
 * artifact by deliver.yml.
 */
import { gzipSync, gunzipSync } from "node:zlib";
import type { AuditResult } from "../../pipeline/aeo/types";

const LIMIT = 95_000;

export function encodeAudit(result: AuditResult): string {
  for (const max of [1500, 900, 500, 250, 0]) {
    const slim: AuditResult = {
      ...result,
      answers: result.answers.map((a) => ({ ...a, text: a.text.slice(0, max), citations: a.citations.slice(0, max ? 8 : 3) })),
    };
    const encoded = gzipSync(Buffer.from(JSON.stringify(slim))).toString("base64");
    if (encoded.length <= LIMIT) return encoded;
  }
  throw new Error("audit payload too large even without answer text");
}

export function decodeAudit(data: string): AuditResult | null {
  try {
    return JSON.parse(gunzipSync(Buffer.from(data, "base64")).toString("utf8")) as AuditResult;
  } catch {
    return null;
  }
}
