/**
 * The CRM store: one API for the site and the pipeline, whichever backend
 * holds the data. CRM_BACKEND=d1 → Cloudflare D1 (src/lib/d1.ts); anything else
 * (unset, auto, airtable, json) → Airtable (src/lib/airtable.ts), as before.
 * docs/hosting/d1-plan.md.
 *
 * Filters are data (src/lib/storeWhere.ts), not Airtable formula strings, so the
 * same query runs on both.
 */
import * as airtable from "./airtable";
import { AIRTABLE } from "./airtable";
import { d1Configured, d1Create, d1List, d1Update, d1UpdateIf, type ListOpts, type StoreRecord } from "./d1";
import { SCHEMA } from "./schema";
import { toFormula, type Where } from "./storeWhere";

export type { StoreRecord, ListOpts } from "./d1";
export { eq, eqCi, oneOf, isEmpty, notEmpty, withinHours, gt, lt, type Where } from "./storeWhere";

export type Backend = "airtable" | "d1";

export function backend(): Backend {
  return (process.env.CRM_BACKEND || "").toLowerCase() === "d1" ? "d1" : "airtable";
}

const D1_NAME = Object.fromEntries(SCHEMA.map((t) => [t.key, t.defaultName])) as Record<keyof typeof AIRTABLE.tables, string>;

function name(key: keyof typeof AIRTABLE.tables): () => string {
  // Airtable honours the AIRTABLE_*_TABLE overrides; D1 tables have fixed names.
  return () => (backend() === "d1" ? D1_NAME[key] : AIRTABLE.tables[key]());
}

/** Table names for the active backend. */
export const TABLES = {
  leads: name("leads"),
  outreach: name("outreach"),
  experiments: name("experiments"),
  suppression: name("suppression"),
  messages: name("messages"),
  agentLog: name("agentLog"),
  stripeEvents: name("stripeEvents"),
  settings: name("settings"),
  contactEvidence: name("contactEvidence"),
  prospectLeads: name("prospectLeads"),
  outreachQueue: name("outreachQueue"),
  outreachEvents: name("outreachEvents"),
  foundingClients: name("foundingClients"),
  foundingVisits: name("foundingVisits"),
  foundingLeads: name("foundingLeads"),
  foundingStages: name("foundingStages"),
  crmClients: name("crmClients"),
  crmEngagements: name("crmEngagements"),
  crmEngagementStages: name("crmEngagementStages"),
  crmClientActivity: name("crmClientActivity"),
  portalUsers: name("portalUsers"),
  portalCredentials: name("portalCredentials"),
  portalSessions: name("portalSessions"),
  portalAttempts: name("portalAttempts"),
  portalChallenges: name("portalChallenges"),
  supportMessages: name("supportMessages"),
};

/** Whether the active backend is reachable (callers degrade gracefully when not). */
export function isConfigured(): boolean {
  return backend() === "d1" ? d1Configured() : airtable.isConfigured();
}

/** List records. Returns [] when the store is not configured or the read fails (see listRecordsStrict). */
export async function listRecords<T = Record<string, unknown>>(table: string, opts: ListOpts = {}): Promise<StoreRecord<T>[]> {
  if (backend() === "d1") return d1List<T>(table, opts);
  const { where, ...rest } = opts;
  const filterByFormula = toFormula(where);
  return airtable.listRecords<T>(table, { ...rest, ...(filterByFormula ? { filterByFormula } : {}) });
}

/**
 * List records, failing closed: throws when the store is not configured or any
 * read fails, instead of returning []. Use it where an empty answer would be
 * read as permission, such as "this address is not suppressed".
 */
export async function listRecordsStrict<T = Record<string, unknown>>(table: string, opts: Omit<ListOpts, "strict"> = {}): Promise<StoreRecord<T>[]> {
  return listRecords<T>(table, { ...opts, strict: true });
}

/** Create records. Returns the rows created; a failure returns fewer (or none), never throws. */
export async function createRecords<T = Record<string, unknown>>(table: string, records: Partial<T>[]): Promise<StoreRecord<T>[]> {
  return backend() === "d1" ? d1Create<T>(table, records) : airtable.createRecords<T>(table, records);
}

/** Patch records by id. false if any part failed. */
export async function updateRecords<T = Record<string, unknown>>(table: string, updates: { id: string; fields: Partial<T> }[]): Promise<boolean> {
  return backend() === "d1" ? d1Update<T>(table, updates) : airtable.updateRecords<T>(table, updates);
}

/**
 * Patch one row only while `where` still holds, in one step (D1 only: Airtable has no conditional write, so it answers
 * null). true = changed; false = the condition no longer held, nothing changed; null = the write failed.
 */
export async function updateRecordIf<T = Record<string, unknown>>(table: string, id: string, fields: Partial<T>, where: Where): Promise<boolean | null> {
  return backend() === "d1" ? d1UpdateIf<T>(table, id, fields, where) : null;
}
