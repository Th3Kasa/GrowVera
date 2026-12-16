/**
 * Client/lead record helpers on top of the Airtable `Leads` table. Shared by the
 * website routes (lead capture, Stripe webhook, report pages, agent API) and the
 * AEO delivery runner, so every path reads and writes the same fields.
 *
 * Lifecycle (Status): New → mini_requested → mini_sent → audit_paid →
 * audit_delivered, or refunded at any paid stage. overhaul_paid (legacy, pre-pivot): the Enquiry Fix
 * was bought by Payment Link (one-off, delivered by hand). retainer: a monthly
 * package (booked, booked_plus or booked_ultra; legacy capture or pipeline) was bought by Payment Link. "churned" is a legacy
 * value only. paid_unmatched: the Stripe webhook took money that no
 * offer claims; the founder resolves it by hand. mini_unsent / audit_unsent:
 * the report is stored but its email did not go out; the delivery runner
 * resends it without running the audit again.
 * Outbound prospects keep the pipeline stages (found … ready → pitched).
 */
import { randomBytes } from "node:crypto";
import { listRecords, createRecords, updateRecords, isConfigured, TABLES, eq, eqCi, oneOf, type StoreRecord as AirtableRecord } from "./store";

export type ClientStatus =
  | "New"
  | "mini_requested"
  | "mini_sent"
  | "mini_unsent"
  | "audit_paid"
  | "audit_unsent"
  | "audit_delivered"
  | "paid_unmatched"
  | "overhaul_paid"
  | "retainer"
  | "refunded"
  | "churned"
  | "suppressed";

/** Statuses the delivery runner picks up, mapped to the audit tier it runs. */
export const QUEUE_STATUSES: Record<string, "mini" | "full"> = {
  mini_requested: "mini",
  mini_unsent: "mini",
  audit_paid: "full",
  audit_unsent: "full",
};

/** Report stored, email not sent yet: the runner resends instead of re-running. */
export const UNSENT_STATUS: Record<"mini" | "full", ClientStatus> = { mini: "mini_unsent", full: "audit_unsent" };

export interface ClientFields {
  LeadId?: string;
  Business?: string;
  Name?: string;
  Email?: string;
  Phone?: string;
  Website?: string;
  Category?: string;
  Region?: string;
  Status?: string;
  Source?: string;
  Notes?: string;
  ReportKey?: string;
  ReportUrl?: string;
  /** gzip+base64 AuditResult JSON, see src/lib/auditStore.ts */
  AuditData?: string;
  AuditTier?: string;
  AuditAt?: string;
  AuditCostUsd?: number;
  AeoScore?: number;
  ShareOfAnswer?: number;
  BaselineShare?: number;
  CurrentShare?: number;
  PromptSet?: string;
  AuditPaymentIntent?: string;
  AuditPaid?: number;
  StripeCustomer?: string;
  LastMeasuredAt?: string;
  LastEmailAt?: string;
  UpdatedAt?: string;
  /** First-touch attribution, see src/lib/attribution.ts */
  Code?: string;
  UtmSource?: string;
  UtmMedium?: string;
  UtmCampaign?: string;
  UtmTerm?: string;
  UtmContent?: string;
  Referrer?: string;
  LandingPath?: string;
  FirstSeenAt?: string;
  /** Consent captured on the free-check form, see src/lib/consent.ts */
  ConsentResult?: boolean;
  ConsentMarketing?: boolean;
  ConsentAt?: string;
  ConsentText?: string;
  /** Free-check step 2 answers and the FitScore, see src/lib/qualify.ts */
  TeamSize?: string;
  JobValueBand?: string;
  CapacityBand?: string;
  FindsCustomersVia?: string;
  Interest?: string;
  FitScore?: string;
  /** Scorecard v2 (src/lib/qualify.ts): optional numbers, response-test consent and the test time. Columns from migrations/0013_scorecard_v2.sql. */
  ScorecardAnswers?: string;
  ScorecardName?: string;
  ResponseTestConsent?: boolean;
  ResponseTestConsentAt?: string;
  ResponseTestConsentText?: string;
  ResponseTestAt?: string;
  ResponseTestMinutes?: number;
}

export type ClientRecord = AirtableRecord<ClientFields>;

const table = () => TABLES.leads();

export function newLeadId(prefix = "web"): string {
  return `${prefix}-${randomBytes(6).toString("hex")}`;
}

export function newReportKey(): string {
  return randomBytes(9).toString("base64url");
}

export async function getClient(leadId: string): Promise<ClientRecord | null> {
  if (!isConfigured() || !leadId) return null;
  const recs = await listRecords<ClientFields>(table(), {
    where: [eq("LeadId", leadId)],
    maxRecords: 1,
  });
  return recs[0] ?? null;
}

export async function findClientByEmail(email: string): Promise<ClientRecord | null> {
  if (!isConfigured() || !email) return null;
  const recs = await listRecords<ClientFields>(table(), {
    where: [eqCi("Email", email)],
    maxRecords: 1,
    sort: [{ field: "UpdatedAt", direction: "desc" }],
  });
  return recs[0] ?? null;
}

export async function listByStatus(statuses: string[]): Promise<ClientRecord[]> {
  if (!isConfigured() || statuses.length === 0) return [];
  return listRecords<ClientFields>(table(), { where: [oneOf("Status", statuses)] });
}

export async function createClient(fields: ClientFields): Promise<ClientRecord | null> {
  const f = { LeadId: fields.LeadId || newLeadId(), UpdatedAt: new Date().toISOString(), ...fields };
  const [rec] = await createRecords<ClientFields>(table(), [f]);
  return rec ?? null;
}

/** Returns false if Airtable rejected the update (the error is logged by src/lib/airtable). */
export async function updateClient(recordId: string, fields: ClientFields): Promise<boolean> {
  return updateRecords<ClientFields>(table(), [{ id: recordId, fields: { ...fields, UpdatedAt: new Date().toISOString() } }]);
}

/** Find by LeadId, then email; update if found, else create. Returns the record. */
export async function upsertClient(fields: ClientFields): Promise<ClientRecord | null> {
  const existing =
    (fields.LeadId && (await getClient(fields.LeadId))) || (fields.Email && (await findClientByEmail(fields.Email))) || null;
  if (existing) {
    // Never overwrite identity fields with blanks.
    const patch = Object.fromEntries(Object.entries(fields).filter(([, v]) => v !== undefined && v !== "")) as ClientFields;
    delete patch.LeadId;
    await updateClient(existing.id, patch);
    return { ...existing, fields: { ...existing.fields, ...patch } };
  }
  return createClient(fields);
}

export function reportUrl(leadId: string, key: string): string {
  const base = (process.env.NEXT_PUBLIC_SITE_URL || "https://growvera.com.au").replace(/\/$/, "");
  return `${base}/report/${encodeURIComponent(leadId)}?k=${encodeURIComponent(key)}`;
}
