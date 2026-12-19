/**
 * D1 backend for src/lib/store.ts (CRM_BACKEND=d1). docs/hosting/d1-plan.md.
 *
 * Tables and columns come from src/lib/schema.ts; any field a write names that the
 * schema does not list goes into the row's `extra` JSON, so a write never
 * fails just because the schema is behind. A failed write returns the same
 * "nothing created" / false that the Airtable wrapper returns, so the callers'
 * safety nets (founder alert, 503, Stripe retry) fire unchanged.
 *
 * Reaching D1:
 *   - on the Cloudflare Worker: the CRM_DB binding (cloudflare.config.ts)
 *   - anywhere else (GitHub Actions, owner scripts): the D1 REST API with
 *     CLOUDFLARE_ACCOUNT_ID, D1_DATABASE_ID and CLOUDFLARE_D1_TOKEN
 */
import { SCHEMA, type ExpectedType } from "./schema";
import { toSql, type Where } from "./storeWhere";

export interface D1Stmt {
  bind(...values: unknown[]): D1Stmt;
  all<T = Record<string, unknown>>(): Promise<{ results: T[] }>;
  run(): Promise<unknown>;
}
export interface D1Like {
  prepare(sql: string): D1Stmt;
  batch(statements: D1Stmt[]): Promise<unknown[]>;
}

export interface StoreRecord<T = Record<string, unknown>> {
  id: string;
  createdTime?: string;
  fields: T;
}

export interface ListOpts {
  where?: Where;
  maxRecords?: number;
  fields?: string[];
  sort?: { field: string; direction?: "asc" | "desc" }[];
  /** Throw instead of returning [] when the store is unset or the read fails (fail-closed checks such as suppression). */
  strict?: boolean;
}

// ---------------------------------------------------------------- schema

const BASE_COLUMNS = new Set(["id", "createdTime", "extra"]);

function tableSpec(table: string) {
  const spec = SCHEMA.find((t) => t.defaultName === table);
  if (!spec) throw new Error(`[d1] unknown table ${table}`);
  return spec;
}

function columnTypes(table: string): Map<string, ExpectedType> {
  return new Map(tableSpec(table).fields.map((f) => [f.name, f.type]));
}

/** SQL identifier quoting: field names are schema constants, never user input, but quote anyway. */
export function ident(name: string): string {
  return `"${name.replace(/"/g, '""')}"`;
}

function sqlType(t: ExpectedType): string {
  return t === "number" ? "REAL" : t === "checkbox" ? "INTEGER" : "TEXT";
}

/** [table, index name, columns, unique]. A unique index makes the database refuse a second row, not just the code. */
const INDEXES: [table: string, name: string, expr: string, unique?: boolean][] = [
  ["Leads", "leads_leadid", `"LeadId"`],
  ["Leads", "leads_email", `lower("Email")`],
  ["Leads", "leads_status", `"Status"`],
  ["Leads", "leads_payment_intent", `"AuditPaymentIntent"`],
  ["Suppression", "suppression_email", `lower("Email")`],
  ["Messages", "messages_to_sent", `lower("To"), "SentAt"`],
  ["Messages", "messages_leadid", `"LeadId"`],
  ["StripeEvents", "stripe_events_eventid", `"EventId"`],
  ["Settings", "settings_key", `"Key"`],
  ["AgentLog", "agentlog_role_tool_at", `"Role", "Tool", "At"`],
  ["ContactEvidence", "contact_evidence_email", `lower("Email")`],
  ["ContactEvidence", "contact_evidence_leadid", `"LeadId"`],
  ["ProspectLeads", "prospect_leads_leadid", `"LeadId"`],
  ["OutreachQueue", "outreach_queue_key", `"Key"`],
  ["OutreachEvents", "outreach_events_leadid", `"LeadId"`],
  ["FoundingClients", "founding_clients_viewtoken", `"ViewToken"`],
  ["FoundingVisits", "founding_visits_client_ref", `"FoundingClientId", "BookingRef"`],
  ["FoundingStages", "founding_stages_client_stage", `"FoundingClientId", "Stage"`],
  ["Clients", "clients_status", `"Status"`],
  ["Engagements", "engagements_client", `"ClientId"`],
  ["EngagementStages", "engagement_stages_engagement_stage", `"EngagementId", "Stage"`],
  ["ClientActivity", "client_activity_client_at", `"ClientId", "At"`],
  ["PortalUsers", "portal_users_username", `"Username"`, true],
  ["PortalUsers", "portal_users_client", `"ClientId"`, true],
  ["PortalCredentials", "portal_credentials_cred", `"CredentialId"`],
  ["PortalCredentials", "portal_credentials_user", `"UserId"`],
  ["PortalSessions", "portal_sessions_token", `"TokenHash"`],
  ["PortalAttempts", "portal_attempts_key_at", `"Key", "At"`],
  ["PortalChallenges", "portal_challenges_ref_kind", `"Ref", "Kind"`],
  ["SupportMessages", "support_messages_client_at", `"ClientId", "At"`],
];

/** The full schema as SQL. migrations/0001_crm.sql is this, committed (npm run d1:schema). */
export function schemaSql(): string {
  const out: string[] = [
    "-- Generated from src/lib/schema.ts by scripts/d1-schema.ts. Do not edit by hand:",
    "-- change src/lib/schema.ts, run `npm run d1:schema`, and add a new numbered migration",
    "-- (ALTER TABLE ... ADD COLUMN) for a live database.",
    "",
  ];
  for (const t of SCHEMA) {
    const cols = [`  "id" TEXT PRIMARY KEY`, `  "createdTime" TEXT NOT NULL`, ...t.fields.map((f) => `  ${ident(f.name)} ${sqlType(f.type)}`), `  "extra" TEXT`];
    out.push(`-- ${t.purpose}`, `CREATE TABLE IF NOT EXISTS ${ident(t.defaultName)} (`, cols.join(",\n"), ");", "");
  }
  for (const [table, name, expr, unique] of INDEXES) out.push(`CREATE ${unique ? "UNIQUE " : ""}INDEX IF NOT EXISTS ${ident(name)} ON ${ident(table)} (${expr});`);
  return out.join("\n") + "\n";
}

// ---------------------------------------------------------------- connection

let override: D1Like | null = null;
/** Tests only: route every query to this database (null to clear). */
export function setD1ForTests(db: D1Like | null): void {
  override = db;
}

function inWorker(): boolean {
  return typeof navigator !== "undefined" && (navigator as { userAgent?: string }).userAgent === "Cloudflare-Workers";
}

function restConfigured(): boolean {
  return !!(process.env.CLOUDFLARE_ACCOUNT_ID && process.env.D1_DATABASE_ID && process.env.CLOUDFLARE_D1_TOKEN);
}

/** Whether a D1 database is reachable from here (sync, like Airtable's isConfigured). */
export function d1Configured(): boolean {
  return !!override || inWorker() || restConfigured();
}

async function workerBinding(): Promise<D1Like | null> {
  // A variable specifier keeps Next/Turbopack from resolving this
  // Workers-only module; vinext/workerd resolve it at runtime.
  const spec = "cloudflare:workers";
  try {
    const mod = (await import(/* webpackIgnore: true */ /* turbopackIgnore: true */ /* @vite-ignore */ spec)) as { env?: { CRM_DB?: D1Like } };
    return mod.env?.CRM_DB ?? null;
  } catch {
    return null;
  }
}

/** D1 over the REST API: same surface, one HTTPS call per statement (not atomic across a batch). */
export function restD1(opts: { accountId: string; databaseId: string; token: string; fetchImpl?: typeof fetch }): D1Like {
  const url = `https://api.cloudflare.com/client/v4/accounts/${opts.accountId}/d1/database/${opts.databaseId}/query`;
  const doFetch = opts.fetchImpl ?? fetch;
  async function query(sql: string, params: unknown[]): Promise<Record<string, unknown>[]> {
    const res = await doFetch(url, {
      method: "POST",
      headers: { Authorization: `Bearer ${opts.token}`, "Content-Type": "application/json" },
      body: JSON.stringify({ sql, params }),
    });
    const body = (await res.json().catch(() => null)) as { success?: boolean; errors?: { message?: string }[]; result?: { results?: Record<string, unknown>[] }[] } | null;
    if (!res.ok || !body?.success) throw new Error(`D1 REST ${res.status}: ${body?.errors?.map((e) => e.message).join("; ") || "request failed"}`);
    return body.result?.[0]?.results ?? [];
  }
  const make = (sql: string, params: unknown[] = []): D1Stmt => ({
    bind: (...values) => make(sql, values),
    all: async <T,>() => ({ results: (await query(sql, params)) as T[] }),
    run: () => query(sql, params),
  });
  return {
    prepare: (sql) => make(sql),
    async batch(statements) {
      const out: unknown[] = [];
      for (const s of statements) out.push(await s.run());
      return out;
    },
  };
}

async function db(): Promise<D1Like | null> {
  if (override) return override;
  if (inWorker()) {
    const b = await workerBinding();
    if (b) return b;
  }
  if (restConfigured()) {
    return restD1({ accountId: process.env.CLOUDFLARE_ACCOUNT_ID!, databaseId: process.env.D1_DATABASE_ID!, token: process.env.CLOUDFLARE_D1_TOKEN! });
  }
  console.error("[d1] CRM_BACKEND=d1 but no CRM_DB binding or D1 REST credentials");
  return null;
}

// ---------------------------------------------------------------- values

function toCell(type: ExpectedType | undefined, v: unknown): unknown {
  if (v === undefined || v === null) return null;
  if (type === "checkbox") return v === true || v === 1 || v === "1" || v === "true" ? 1 : 0;
  if (type === "number") {
    const n = typeof v === "number" ? v : Number(v);
    return Number.isFinite(n) ? n : null;
  }
  if (typeof v === "string") return v;
  if (typeof v === "number" || typeof v === "boolean") return String(v);
  return JSON.stringify(v);
}

function split(table: string, fields: Record<string, unknown>) {
  const types = columnTypes(table);
  const known: [string, unknown][] = [];
  const extra: Record<string, unknown> = {};
  for (const [k, v] of Object.entries(fields)) {
    if (v === undefined) continue;
    if (types.has(k) && !BASE_COLUMNS.has(k)) known.push([k, toCell(types.get(k), v)]);
    else extra[k] = v;
  }
  return { known, extra };
}

function rowToRecord<T>(table: string, row: Record<string, unknown>, only?: string[]): StoreRecord<T> {
  const types = columnTypes(table);
  const fields: Record<string, unknown> = {};
  for (const [k, v] of Object.entries(row)) {
    if (BASE_COLUMNS.has(k) || v === null || v === "") continue;
    if (types.get(k) === "checkbox") {
      if (v === 1 || v === true) fields[k] = true;
      continue;
    }
    fields[k] = v;
  }
  if (typeof row.extra === "string" && row.extra) {
    try {
      for (const [k, v] of Object.entries(JSON.parse(row.extra) as Record<string, unknown>)) if (v !== null && v !== undefined && v !== "") fields[k] = v;
    } catch {
      // A corrupt extra blob never hides the real columns.
    }
  }
  if (only?.length) for (const k of Object.keys(fields)) if (!only.includes(k)) delete fields[k];
  return { id: String(row.id), createdTime: typeof row.createdTime === "string" ? row.createdTime : undefined, fields: fields as T };
}

export function newRecordId(): string {
  const alphabet = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789";
  const bytes = crypto.getRandomValues(new Uint8Array(14));
  return "rec" + Array.from(bytes, (b) => alphabet[b % alphabet.length]).join("");
}

function columnExpr(table: string) {
  const types = columnTypes(table);
  return (field: string) => (types.has(field) || field === "id" ? ident(field) : `json_extract("extra", '$.' || ${`'${field.replace(/'/g, "''")}'`})`);
}

// ---------------------------------------------------------------- operations

export async function d1List<T = Record<string, unknown>>(table: string, opts: ListOpts = {}, now = new Date()): Promise<StoreRecord<T>[]> {
  const conn = await db();
  if (!conn) {
    if (opts.strict) throw new Error(`[d1] list ${table}: D1 is not configured`);
    return [];
  }
  try {
    const col = columnExpr(table);
    const where = toSql(opts.where, col, now);
    const order = opts.sort?.length ? ` ORDER BY ${opts.sort.map((s) => `${col(s.field)} ${s.direction === "desc" ? "DESC" : "ASC"} NULLS LAST`).join(", ")}` : ` ORDER BY "createdTime" ASC`;
    const limit = opts.maxRecords ? ` LIMIT ${Math.max(1, Math.floor(opts.maxRecords))}` : "";
    const { results } = await conn
      .prepare(`SELECT * FROM ${ident(table)}${where.sql}${order}${limit}`)
      .bind(...where.params)
      .all<Record<string, unknown>>();
    return results.map((r) => rowToRecord<T>(table, r, opts.fields));
  } catch (err) {
    console.error("[d1] list failed:", table, err);
    if (opts.strict) throw new Error(`[d1] list ${table} failed: ${(err as Error)?.message ?? err}`);
    return [];
  }
}

function insertStmt(conn: D1Like, table: string, id: string, createdTime: string, fields: Record<string, unknown>, mode: "INSERT" | "INSERT OR REPLACE" = "INSERT"): D1Stmt {
  const { known, extra } = split(table, fields);
  const cols = ["id", "createdTime", ...known.map(([k]) => k), "extra"];
  const values = [id, createdTime, ...known.map(([, v]) => v), Object.keys(extra).length ? JSON.stringify(extra) : null];
  return conn.prepare(`${mode} INTO ${ident(table)} (${cols.map(ident).join(", ")}) VALUES (${cols.map(() => "?").join(", ")})`).bind(...values);
}

export async function d1Create<T = Record<string, unknown>>(table: string, records: Partial<T>[]): Promise<StoreRecord<T>[]> {
  if (records.length === 0) return [];
  const conn = await db();
  if (!conn) return [];
  const createdTime = new Date().toISOString();
  const rows = records.map((fields) => ({ id: newRecordId(), fields: fields as Record<string, unknown> }));
  try {
    await conn.batch(rows.map((r) => insertStmt(conn, table, r.id, createdTime, r.fields)));
    return rows.map((r) => ({ id: r.id, createdTime, fields: Object.fromEntries(Object.entries(r.fields).filter(([, v]) => v !== undefined)) as T }));
  } catch (err) {
    console.error("[d1] create failed:", table, err);
    return [];
  }
}

export async function d1Update<T = Record<string, unknown>>(table: string, updates: { id: string; fields: Partial<T> }[]): Promise<boolean> {
  if (updates.length === 0) return true;
  const conn = await db();
  if (!conn) return false;
  try {
    const stmts = updates.map((u) => {
      const { known, extra } = split(table, u.fields as Record<string, unknown>);
      const sets = known.map(([k]) => `${ident(k)} = ?`);
      const params = known.map(([, v]) => v);
      if (Object.keys(extra).length) {
        sets.push(`"extra" = json_patch(coalesce("extra", '{}'), ?)`);
        params.push(JSON.stringify(extra));
      }
      if (sets.length === 0) return null;
      return conn.prepare(`UPDATE ${ident(table)} SET ${sets.join(", ")} WHERE "id" = ?`).bind(...params, u.id);
    });
    const real = stmts.filter((s): s is D1Stmt => s !== null);
    if (real.length) await conn.batch(real);
    return true;
  } catch (err) {
    console.error("[d1] update failed:", table, err);
    return false;
  }
}

/** Import only (scripts/d1-import.ts): write rows keeping their Airtable ids; re-running replaces them. */
export async function d1Upsert(conn: D1Like, table: string, records: StoreRecord[]): Promise<void> {
  for (let i = 0; i < records.length; i += 50) {
    const chunk = records.slice(i, i + 50);
    await conn.batch(chunk.map((r) => insertStmt(conn, table, r.id, r.createdTime ?? new Date().toISOString(), r.fields, "INSERT OR REPLACE")));
  }
}

/**
 * Patch one row only while `where` still holds, as a single SQL statement, so two requests at once cannot both pass the
 * check (a single-use password, code or challenge). true = this call changed the row; false = the condition no longer
 * held, nothing changed; null = the write failed. RETURNING works on the Worker binding, the REST API and node:sqlite.
 */
export async function d1UpdateIf<T = Record<string, unknown>>(table: string, id: string, fields: Partial<T>, where: Where): Promise<boolean | null> {
  const conn = await db();
  if (!conn) return null;
  try {
    const { known, extra } = split(table, fields as Record<string, unknown>);
    const sets = known.map(([k]) => `${ident(k)} = ?`);
    const params: unknown[] = known.map(([, v]) => v);
    if (Object.keys(extra).length) {
      sets.push(`"extra" = json_patch(coalesce("extra", '{}'), ?)`);
      params.push(JSON.stringify(extra));
    }
    if (sets.length === 0) return null;
    const cond = toSql(where, columnExpr(table));
    const extraWhere = cond.sql ? ` AND ${cond.sql.replace(/^ WHERE /, "")}` : "";
    const { results } = await conn
      .prepare(`UPDATE ${ident(table)} SET ${sets.join(", ")} WHERE "id" = ?${extraWhere} RETURNING "id"`)
      .bind(...params, id, ...cond.params)
      .all<{ id: string }>();
    return results.length > 0;
  } catch (err) {
    console.error("[d1] conditional update failed:", table, err);
    return null;
  }
}
