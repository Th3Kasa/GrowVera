/**
 * The s16(5) evidence record for each collected address goes to the CRM
 * (ContactEvidence table, Airtable or D1 through src/lib/store) BEFORE the address
 * can be used. The repository never holds it. If the table is missing, the CRM
 * is not configured or the write fails, the address is not accepted.
 */
import type { ContactEvidence } from "./types";

export type EvidenceWriter = (row: Record<string, unknown>) => Promise<boolean>;

export function evidenceRow(c: ContactEvidence, createdBy: string): Record<string, unknown> {
  if (!c.auto) throw new Error("evidenceRow is for collector records");
  return {
    LeadId: c.leadId,
    Email: c.email,
    Basis: c.basis,
    Rule: c.auto.rule,
    PageUrl: c.pageUrl,
    FetchedAt: c.pageCheck.fetchedAt,
    Snippet: c.auto.snippet,
    PageSha256: c.auto.pageSha256,
    PagesScanned: JSON.stringify(c.auto.pagesScanned),
    RefusalScan: c.auto.refusalScan,
    Collector: c.auto.collector,
    CreatedBy: createdBy,
  };
}

/** Writes to the CRM's ContactEvidence table. false = not written (missing table, no CRM, or the write failed). */
export const crmEvidenceWriter: EvidenceWriter = async (row) => {
  const crm = await import("../../src/lib/store");
  if (!crm.isConfigured()) return false;
  // Append-only: this module only ever creates rows; nothing updates or deletes evidence.
  const made = await crm.createRecords(crm.TABLES.contactEvidence(), [row]);
  return made.length === 1;
};

export async function recordEvidence(c: ContactEvidence, createdBy: string, write: EvidenceWriter = crmEvidenceWriter): Promise<void> {
  if (!(await write(evidenceRow(c, createdBy)))) {
    throw new Error(`evidence for ${c.leadId} could not be written to the CRM ContactEvidence table; address not accepted`);
  }
}
