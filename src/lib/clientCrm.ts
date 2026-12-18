/**
 * Client CRM and per-service delivery tracker (D1 only): Clients, Engagements, EngagementStages, ClientActivity.
 * ops/delivery/client-crm.md. Not to be confused with src/lib/clients.ts, which is the Airtable `Leads` record helper.
 *
 * Shape: a client (an installer business) has engagements (one per service bought, src/lib/delivery/services.ts);
 * each engagement has stage rows (done and due dates, hours, blocker, evidence link, note); everything that changes is
 * appended to ClientActivity. Every client also gets a "sale" engagement (S1 to S5) when it is created.
 *
 * Privacy: the repo is public and this data is not in it; it lives in D1 only. The client's own business contact
 * (name, business email, business phone) has dedicated fields. Everything free-text (notes, next action, blockers,
 * activity summaries, evidence) rejects an email or phone pattern, so homeowner contact details cannot land here.
 * Activity summaries written by this module name the stage and what changed, never the free text itself.
 */
import { createRecords, listRecords, updateRecords, backend, isConfigured, TABLES, eq, isEmpty, notEmpty, type StoreRecord } from "./store";
import { sydneyDate, sydneyMidnight } from "./founding";
import { BLOCKER_MAX, HOURS_MAX, NOTE_MAX, URL_MAX, hasContactPattern } from "./foundingStages";
import { MONTHLY_CYCLE, SELLABLE_SERVICE_KEYS, SERVICES, type Billing, type ServiceKey, type TimeBox } from "./delivery/services";

// ---------------------------------------------------------------- vocab and rows

export const CLIENT_STATUSES = ["lead", "call-booked", "proposal", "onboarding", "active", "delivered", "retained", "paused", "churned", "lost"] as const;
export type ClientStatus = (typeof CLIENT_STATUSES)[number];
export const TRADES = ["solar", "battery", "hvac", "other"] as const;
export type Trade = (typeof TRADES)[number];
export const ENGAGEMENT_STATUSES = ["not-started", "in-progress", "blocked", "delivered", "cancelled"] as const;
export type EngagementStatus = (typeof ENGAGEMENT_STATUSES)[number];
export const ACTIVITY_TYPES = ["call", "email", "note", "payment", "stage", "status"] as const;
export type ActivityType = (typeof ACTIVITY_TYPES)[number];

/** Statuses that count towards MRR. */
export const MRR_STATUSES: readonly ClientStatus[] = ["active", "retained"];
/** Clients in these statuses never show overdue stages (nothing is being delivered). */
const QUIET_STATUSES: readonly ClientStatus[] = ["paused", "churned", "lost"];

export interface ClientRow {
  ClientId: string;
  LeadId?: string;
  Business: string;
  ABN?: string;
  ContactName?: string;
  ContactEmail?: string;
  ContactPhone?: string;
  Trade: Trade;
  Areas?: string;
  Website?: string;
  Source?: string;
  Status: ClientStatus;
  Owner?: string;
  NextAction?: string;
  NextActionAt?: string;
  MonthlyValue?: number;
  LifetimeValue?: number;
  Notes?: string;
  CreatedAt?: string;
  UpdatedAt?: string;
}
export interface EngagementRow {
  ClientId: string;
  Service: ServiceKey;
  Billing: Billing;
  Price?: number;
  StartDate?: string;
  TargetDate?: string;
  Status: EngagementStatus;
  Notes?: string;
}
export interface StageRow {
  EngagementId: string;
  Stage: string;
  DueAt?: string;
  DoneAt?: string;
  Hours?: number;
  Blocker?: string;
  EvidenceUrl?: string;
  Note?: string;
  UpdatedBy?: string;
  UpdatedAt?: string;
}
export interface ActivityRow {
  ClientId: string;
  EngagementId?: string;
  At?: string;
  Type: ActivityType;
  Summary: string;
  By?: string;
}
export type ClientRec = StoreRecord<ClientRow>;
export type EngagementRec = StoreRecord<EngagementRow>;
export type StageRec = StoreRecord<StageRow>;
export type ActivityRec = StoreRecord<ActivityRow>;

export type Err = { ok: false; error: string; status?: number };
const fail = (error: string, status = 400): Err => ({ ok: false, error, status });

/** The CRM lives in D1 only (migration 0017). */
export const crmReady = (): boolean => backend() === "d1" && isConfigured();

// ---------------------------------------------------------------- Sydney business-day maths

interface YMD {
  y: number;
  m: number;
  d: number;
}

function ymdOf(iso: string | Date): YMD {
  const [y, m, d] = sydneyDate(iso).split("-").map(Number);
  return { y, m, d };
}
const utcDay = ({ y, m, d }: YMD): number => Date.UTC(y, m - 1, d);
function fromUtcDay(ms: number): YMD {
  const t = new Date(ms);
  return { y: t.getUTCFullYear(), m: t.getUTCMonth() + 1, d: t.getUTCDate() };
}

/** Calendar days after a Sydney date. */
export function addDays(from: YMD, n: number): YMD {
  return fromUtcDay(utcDay(from) + n * 86_400_000);
}

/** Business days (Monday to Friday) after a Sydney date. Public holidays are not modelled. n = 0 returns the same date. */
export function addBusinessDays(from: YMD, n: number): YMD {
  let ms = utcDay(from);
  let left = Math.max(0, Math.floor(n));
  while (left > 0) {
    ms += 86_400_000;
    const dow = new Date(ms).getUTCDay();
    if (dow !== 0 && dow !== 6) left--;
  }
  return fromUtcDay(ms);
}

/** The instant a Sydney calendar day ends: 00:00 Sydney on the next day. A stage due "on" a day is overdue after it. */
export function endOfDay(day: YMD): Date {
  return sydneyMidnight(day.y, day.m, day.d + 1);
}

/** The due instant n business days after the Sydney date of `startIso`: the end of that Sydney day. */
export function businessDaysAfter(startIso: string, n: number): Date {
  return endOfDay(addBusinessDays(ymdOf(startIso), n));
}

const validIso = (s: unknown): s is string => typeof s === "string" && s !== "" && !Number.isNaN(new Date(s).getTime());

function applyBox(from: YMD, box: Exclude<TimeBox, null>): YMD {
  return box.unit === "bd" ? addBusinessDays(from, box.amount) : addDays(from, box.amount);
}

export interface SeedStage {
  Stage: string;
  DueAt?: string;
}

/**
 * The stage rows for a service with their due dates. Each stage that has a timeBox is due that long after the previous
 * dated stage's due day (the first dated stage counts from the Sydney date of `startIso`); a stage with no timeBox gets no
 * due date and does not move the clock. Without a valid start date nothing is dated.
 */
export function seedStageRows(service: ServiceKey, startIso?: string): SeedStage[] {
  let cursor: YMD | null = validIso(startIso) ? ymdOf(startIso) : null;
  return SERVICES[service].stages.map((s) => {
    if (!s.timeBox || !cursor) return { Stage: s.id };
    cursor = applyBox(cursor, s.timeBox);
    return { Stage: s.id, DueAt: endOfDay(cursor).toISOString() };
  });
}

/** The target date of an engagement: the explicit one, else the service's target business days from the start date. */
export function targetDateFor(service: ServiceKey, startIso: string | undefined, explicit?: string): string | undefined {
  if (explicit) return explicit;
  const n = SERVICES[service].targetBusinessDays;
  return n && validIso(startIso) ? businessDaysAfter(startIso, n).toISOString() : undefined;
}

/** "YYYY-MM" of the Sydney month containing an instant. */
export const monthKey = (at: Date | string): string => sydneyDate(at).slice(0, 7);
const M1 = /^M1-(\d{4})-(0[1-9]|1[0-2])$/;
export const cycleStageId = (ym: string): string => `${MONTHLY_CYCLE.idPrefix}-${ym}`;

export interface StageMeta {
  name: string;
  owner: string;
  doneWhen: string;
  order: number;
}
/** The definition of a stage row: from the service file, or the monthly cycle (M1-YYYY-MM). */
export function stageMeta(service: ServiceKey, stage: string): StageMeta | null {
  const list = SERVICES[service]?.stages ?? [];
  const i = list.findIndex((s) => s.id === stage);
  if (i >= 0) return { name: list[i].name, owner: list[i].owner, doneWhen: list[i].doneWhen, order: i };
  const m = M1.exec(stage);
  if (m) return { name: `${MONTHLY_CYCLE.name} ${m[1]}-${m[2]}`, owner: MONTHLY_CYCLE.owner, doneWhen: MONTHLY_CYCLE.doneWhen, order: 1000 + Number(m[1]) * 12 + Number(m[2]) };
  return null;
}

// ---------------------------------------------------------------- validation (no homeowner contact details)

function clean(v: unknown, name: string, max: number, contactCheck = true): string | { error: string } {
  if (v === null) return "";
  if (typeof v !== "string") return { error: `${name} must be text` };
  const t = v.trim();
  if (t.length > max) return { error: `${name} is too long (max ${max} characters)` };
  if (contactCheck && hasContactPattern(t)) return { error: `${name} looks like it holds an email address or phone number: no homeowner contact details here (the client's own contact goes in its contact fields)` };
  return t;
}
const isErr = (v: string | { error: string }): v is { error: string } => typeof v !== "string";

function money(v: unknown, name: string): number | { error: string } {
  const n = typeof v === "string" && v.trim() !== "" ? Number(v) : v;
  if (typeof n !== "number" || !Number.isFinite(n) || n < 0 || n > 1_000_000) return { error: `${name} must be a number from 0 to 1000000 (AUD)` };
  return Math.round(n * 100) / 100;
}

/**
 * Checks client fields and returns the row fields to write. Create (partial false) needs business and trade; update
 * (partial true) changes only the fields given, and an empty string clears an optional one. Status is set on create only:
 * a later change goes through setClientStatus so it is logged.
 */
export function validateClientInput(i: Record<string, unknown>, partial: boolean): { ok: true; fields: Partial<ClientRow> } | Err {
  const f: Partial<ClientRow> = {};
  const texts: [key: string, field: keyof ClientRow, max: number, contactCheck: boolean][] = [
    ["business", "Business", 120, false],
    ["contactName", "ContactName", 120, false],
    ["areas", "Areas", 500, false],
    ["leadId", "LeadId", 100, false],
    ["source", "Source", 120, true],
    ["owner", "Owner", 60, true],
    ["nextAction", "NextAction", 200, true],
    ["notes", "Notes", 2000, true],
  ];
  for (const [key, field, max, contactCheck] of texts) {
    if (i[key] === undefined) continue;
    const r = clean(i[key], key, max, contactCheck);
    if (isErr(r)) return fail(r.error);
    (f as Record<string, unknown>)[field] = r;
  }
  if (!partial && !f.Business) return fail("business is required");
  if (i.business !== undefined && !f.Business) return fail("business cannot be empty");
  if (i.trade !== undefined) {
    const t = typeof i.trade === "string" ? i.trade.trim().toLowerCase() : "";
    if (!(TRADES as readonly string[]).includes(t)) return fail(`trade must be one of: ${TRADES.join(", ")}`);
    f.Trade = t as Trade;
  } else if (!partial) return fail(`trade is required (${TRADES.join(", ")})`);
  if (i.status !== undefined) {
    if (partial) return fail("change status with the status action so it is logged");
    const s = typeof i.status === "string" ? i.status.trim().toLowerCase() : "";
    if (!(CLIENT_STATUSES as readonly string[]).includes(s)) return fail(`status must be one of: ${CLIENT_STATUSES.join(", ")}`);
    f.Status = s as ClientStatus;
  }
  if (i.abn !== undefined) {
    const abn = typeof i.abn === "string" ? i.abn.replace(/\s+/g, "") : i.abn === null ? "" : null;
    if (abn === null || (abn !== "" && !/^\d{11}$/.test(abn))) return fail("abn must be 11 digits");
    f.ABN = abn;
  }
  if (i.contactEmail !== undefined) {
    const e = typeof i.contactEmail === "string" ? i.contactEmail.trim() : i.contactEmail === null ? "" : null;
    if (e === null || e.length > 200 || (e !== "" && !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(e))) return fail("contactEmail must be an email address (the client's business address)");
    f.ContactEmail = e;
  }
  if (i.contactPhone !== undefined) {
    const p = typeof i.contactPhone === "string" ? i.contactPhone.trim() : i.contactPhone === null ? "" : null;
    if (p === null || (p !== "" && !/^[+()\d][\d\s()+-]{5,39}$/.test(p))) return fail("contactPhone must be a phone number (the client's business line)");
    f.ContactPhone = p;
  }
  if (i.website !== undefined) {
    const w = typeof i.website === "string" ? i.website.trim() : i.website === null ? "" : null;
    if (w === null || w.length > 300 || (w !== "" && !/^https?:\/\/[^\s]+$/i.test(w))) return fail("website must be an http or https link");
    f.Website = w;
  }
  if (i.nextActionAt !== undefined) {
    if (i.nextActionAt === null || i.nextActionAt === "") f.NextActionAt = "";
    else if (!validIso(i.nextActionAt)) return fail("nextActionAt must be an ISO date or date-time");
    else f.NextActionAt = new Date(i.nextActionAt as string).toISOString();
  }
  for (const [key, field] of [["monthlyValue", "MonthlyValue"], ["lifetimeValue", "LifetimeValue"]] as const) {
    if (i[key] === undefined) continue;
    const r = money(i[key], key);
    if (typeof r !== "number") return fail(r.error);
    f[field] = r;
  }
  if (!Object.keys(f).length) return fail("nothing to update");
  return { ok: true, fields: f };
}

export interface StageInput {
  stage?: unknown;
  done?: unknown;
  doneAt?: unknown;
  hours?: unknown;
  blocker?: unknown;
  evidenceUrl?: unknown;
  note?: unknown;
}
export type StageUpdateResult = { ok: true; stage: string; fields: Partial<StageRow> } | Err;

/**
 * Checks a stage update, as validateStageUpdate does for the Founding stages. `allowed` is the stage ids of the engagement's
 * service; a monthly cycle id (M1-YYYY-MM) is also accepted when `monthly` is true. Blocker, note and link reject an email
 * or phone pattern; the link must be http or https. An empty string (or null) clears blocker, note, link and doneAt.
 */
export function validateStageInput(i: StageInput, allowed: readonly string[], monthly: boolean, who: string, now = new Date()): StageUpdateResult {
  const stage = typeof i.stage === "string" ? i.stage.trim().toUpperCase() : "";
  if (!allowed.includes(stage) && !(monthly && M1.test(stage))) return fail(`stage must be one of: ${allowed.join(", ")}${monthly ? ", or M1-YYYY-MM" : ""}`);
  const f: Partial<StageRow> = {};
  if (i.done !== undefined) {
    if (typeof i.done !== "boolean") return fail("done must be true or false");
    f.DoneAt = i.done ? now.toISOString() : "";
  }
  if (i.doneAt !== undefined) {
    if (i.doneAt === null || i.doneAt === "") f.DoneAt = "";
    else if (!validIso(i.doneAt)) return fail("doneAt must be an ISO date-time");
    else f.DoneAt = new Date(i.doneAt as string).toISOString();
  }
  if (i.hours !== undefined) {
    const h = typeof i.hours === "string" && i.hours.trim() !== "" ? Number(i.hours) : i.hours;
    if (typeof h !== "number" || !Number.isFinite(h) || h < 0 || h > HOURS_MAX) return fail(`hours must be a number from 0 to ${HOURS_MAX}`);
    f.Hours = Math.round(h * 100) / 100;
  }
  for (const [key, field, max] of [["blocker", "Blocker", BLOCKER_MAX], ["note", "Note", NOTE_MAX]] as const) {
    if (i[key] === undefined) continue;
    const r = clean(i[key], key, max);
    if (isErr(r)) return fail(r.error);
    f[field] = r;
  }
  if (i.evidenceUrl !== undefined) {
    const r = clean(i.evidenceUrl, "evidenceUrl", URL_MAX);
    if (isErr(r)) return fail(r.error);
    if (r && !/^https?:\/\/[^\s]+$/i.test(r)) return fail("evidenceUrl must be an http or https link");
    f.EvidenceUrl = r;
  }
  if (!Object.keys(f).length) return fail("nothing to update: give done, doneAt, hours, blocker, evidenceUrl or note");
  return { ok: true, stage, fields: { ...f, UpdatedBy: who, UpdatedAt: now.toISOString() } };
}

// ---------------------------------------------------------------- pure roll-ups

export function pipelineCounts(clients: { fields: Pick<ClientRow, "Status"> }[]): Record<ClientStatus, number> {
  const out = Object.fromEntries(CLIENT_STATUSES.map((s) => [s, 0])) as Record<ClientStatus, number>;
  for (const c of clients) if (c.fields.Status in out) out[c.fields.Status]++;
  return out;
}

/** Monthly recurring revenue: MonthlyValue summed over clients whose status is active or retained. */
export function mrr(clients: { fields: Pick<ClientRow, "Status" | "MonthlyValue"> }[]): number {
  let sum = 0;
  for (const c of clients) if (MRR_STATUSES.includes(c.fields.Status)) sum += Number(c.fields.MonthlyValue) || 0;
  return Math.round(sum * 100) / 100;
}

/** Engagement status after a stage change: blocked while an open stage has a blocker; a one-off is delivered when every stage is done. */
export function deriveEngagementStatus(billing: Billing, current: EngagementStatus, rows: Pick<StageRow, "Stage" | "DoneAt" | "Blocker" | "Hours">[]): EngagementStatus {
  if (current === "cancelled") return current;
  const real = rows.filter((r) => !M1.test(r.Stage));
  if (real.some((r) => r.Blocker && !r.DoneAt)) return "blocked";
  if (billing === "one-off" && real.length > 0 && real.every((r) => r.DoneAt)) return "delivered";
  if (rows.some((r) => r.DoneAt || r.Hours)) return "in-progress";
  return current === "blocked" || current === "delivered" ? "in-progress" : current;
}

export interface OverdueItem {
  clientId: string;
  code: string;
  business: string;
  engagementId: string;
  service: ServiceKey;
  serviceLabel: string;
  stage: string;
  stageName: string;
  dueAt: string;
  daysOverdue: number;
}

/** Stages with a due date in the past and no DoneAt, across every client that is being delivered for, oldest first. */
export function computeOverdue(clients: ClientRec[], engagements: EngagementRec[], stages: StageRec[], now = new Date()): OverdueItem[] {
  const clientById = new Map(clients.map((c) => [c.id, c]));
  const engById = new Map(engagements.map((e) => [e.id, e]));
  const out: OverdueItem[] = [];
  for (const s of stages) {
    const f = s.fields;
    if (f.DoneAt || !validIso(f.DueAt) || new Date(f.DueAt).getTime() >= now.getTime()) continue;
    const e = engById.get(f.EngagementId);
    if (!e || e.fields.Status === "cancelled" || e.fields.Status === "delivered") continue;
    const c = clientById.get(e.fields.ClientId);
    if (!c || QUIET_STATUSES.includes(c.fields.Status)) continue;
    out.push({
      clientId: c.id,
      code: c.fields.ClientId,
      business: c.fields.Business,
      engagementId: e.id,
      service: e.fields.Service,
      serviceLabel: SERVICES[e.fields.Service]?.label ?? e.fields.Service,
      stage: f.Stage,
      stageName: stageMeta(e.fields.Service, f.Stage)?.name ?? f.Stage,
      dueAt: f.DueAt,
      daysOverdue: Math.max(0, Math.floor((now.getTime() - new Date(f.DueAt).getTime()) / 86_400_000)),
    });
  }
  return out.sort((a, b) => a.dueAt.localeCompare(b.dueAt));
}

// ---------------------------------------------------------------- store access

const CODE_ALPHABET = "ABCDEFGHJKMNPQRSTUVWXYZ23456789";
/** A short display code such as C-7K2QX9 (no look-alike characters). */
export function newClientCode(): string {
  const bytes = crypto.getRandomValues(new Uint8Array(6));
  return "C-" + Array.from(bytes, (b) => CODE_ALPHABET[b % CODE_ALPHABET.length]).join("");
}

export const listClients = () => listRecords<ClientRow>(TABLES.crmClients(), { sort: [{ field: "CreatedAt", direction: "desc" }] });
export const listEngagements = (clientRecId: string) => listRecords<EngagementRow>(TABLES.crmEngagements(), { where: [eq("ClientId", clientRecId)] });
export const listStageRows = (engagementId: string) => listRecords<StageRow>(TABLES.crmEngagementStages(), { where: [eq("EngagementId", engagementId)] });
export const listActivity = (clientRecId: string) =>
  listRecords<ActivityRow>(TABLES.crmClientActivity(), { where: [eq("ClientId", clientRecId)], sort: [{ field: "At", direction: "desc" }] });

/** A client by its row id or its display code (C-XXXXXX). */
export async function getClient(idOrCode: string): Promise<ClientRec | null> {
  const key = idOrCode.trim();
  if (!key) return null;
  const rows = await listRecords<ClientRow>(TABLES.crmClients(), { where: [eq(/^C-/i.test(key) ? "ClientId" : "id", /^C-/i.test(key) ? key.toUpperCase() : key)], maxRecords: 1 });
  return rows[0] ?? null;
}

export async function getEngagement(id: string): Promise<EngagementRec | null> {
  if (!id) return null;
  return (await listRecords<EngagementRow>(TABLES.crmEngagements(), { where: [eq("id", id)], maxRecords: 1 }))[0] ?? null;
}

/** Appends one ClientActivity row. Callers pass summaries that are already free of contact details. */
export async function logActivity(clientRecId: string, type: ActivityType, summary: string, by: string, engagementId?: string, now = new Date()): Promise<boolean> {
  const made = await createRecords<ActivityRow>(TABLES.crmClientActivity(), [
    { ClientId: clientRecId, ...(engagementId ? { EngagementId: engagementId } : {}), At: now.toISOString(), Type: type, Summary: summary.slice(0, 500), By: by },
  ]);
  return made.length === 1;
}

const stageRowFor = (engagementId: string, s: SeedStage, now: Date): StageRow => ({
  EngagementId: engagementId,
  Stage: s.Stage,
  ...(s.DueAt ? { DueAt: s.DueAt } : {}),
  UpdatedBy: "system",
  UpdatedAt: now.toISOString(),
});

/**
 * Makes sure an engagement has a row for every stage its service defines (creates only the missing ones, so it is safe to
 * call again), in service order, followed by any monthly cycle rows.
 */
export async function ensureStageRows(eng: EngagementRec, now = new Date()): Promise<StageRec[]> {
  let rows = await listStageRows(eng.id);
  const have = new Set(rows.map((r) => r.fields.Stage));
  const missing = seedStageRows(eng.fields.Service, eng.fields.StartDate).filter((s) => !have.has(s.Stage));
  if (missing.length) {
    await createRecords<StageRow>(TABLES.crmEngagementStages(), missing.map((s) => stageRowFor(eng.id, s, now)));
    rows = await listStageRows(eng.id);
  }
  return sortStages(eng.fields.Service, rows);
}

export function sortStages(service: ServiceKey, rows: StageRec[]): StageRec[] {
  const order = (r: StageRec) => stageMeta(service, r.fields.Stage)?.order ?? 9999;
  return [...rows].sort((a, b) => order(a) - order(b));
}

// ---------------------------------------------------------------- actions

export type Made<T> = ({ ok: true } & T) | Err;

export interface EngagementInput {
  service: unknown;
  price?: unknown;
  startDate?: unknown;
  targetDate?: unknown;
  notes?: unknown;
}

/** Internal: creates the engagement and seeds its stages. `done` stage ids are ticked at creation (the sale's S1). */
async function createEngagement(client: ClientRec, i: EngagementInput, by: string, now: Date, opts: { allowSale: boolean; done?: string[] }): Promise<Made<{ engagement: EngagementRec; stages: number }>> {
  const key = typeof i.service === "string" ? i.service.trim().toLowerCase() : "";
  const allowed = opts.allowSale ? ["sale", ...SELLABLE_SERVICE_KEYS] : SELLABLE_SERVICE_KEYS;
  if (!(allowed as string[]).includes(key)) return fail(`service must be one of: ${SELLABLE_SERVICE_KEYS.join(", ")}`);
  const def = SERVICES[key as ServiceKey];
  let start = now.toISOString();
  if (i.startDate !== undefined && i.startDate !== null && i.startDate !== "") {
    if (!validIso(i.startDate)) return fail("startDate must be an ISO date or date-time");
    start = new Date(i.startDate as string).toISOString();
  }
  let target: string | undefined;
  if (i.targetDate !== undefined && i.targetDate !== null && i.targetDate !== "") {
    if (!validIso(i.targetDate)) return fail("targetDate must be an ISO date or date-time");
    target = new Date(i.targetDate as string).toISOString();
  }
  let price: number | undefined;
  if (i.price !== undefined && i.price !== null && i.price !== "") {
    const p = money(i.price, "price");
    if (typeof p !== "number") return fail(p.error);
    price = p;
  }
  let notes: string | undefined;
  if (i.notes !== undefined) {
    const n = clean(i.notes, "notes", 1000);
    if (isErr(n)) return fail(n.error);
    notes = n;
  }
  const open = (await listEngagements(client.id)).find((e) => e.fields.Service === def.key && e.fields.Status !== "delivered" && e.fields.Status !== "cancelled");
  if (open) return fail(`this client already has an open ${def.label} engagement`, 409);

  const targetDate = targetDateFor(def.key, start, target);
  const made = await createRecords<EngagementRow>(TABLES.crmEngagements(), [
    { ClientId: client.id, Service: def.key, Billing: def.billing, ...(price !== undefined ? { Price: price } : {}), StartDate: start, ...(targetDate ? { TargetDate: targetDate } : {}), Status: "in-progress", ...(notes ? { Notes: notes } : {}) },
  ]);
  const eng = made[0];
  if (!eng) return fail("could not create the engagement", 502);

  const rows: StageRow[] = seedStageRows(def.key, start).map((s) => ({
    ...stageRowFor(eng.id, s, now),
    ...(opts.done?.includes(s.Stage) ? { DoneAt: now.toISOString(), UpdatedBy: by } : {}),
  }));
  if (def.billing === "monthly") rows.push(stageRowFor(eng.id, { Stage: cycleStageId(monthKey(now)) }, now));
  const stages = await createRecords<StageRow>(TABLES.crmEngagementStages(), rows);
  if (stages.length !== rows.length) return fail("the engagement was created but its stages could not be seeded; call the stage view to seed them again", 502);
  await logActivity(client.id, "stage", `${def.label} started (${rows.length} stages${targetDate ? ", target " + targetDate.slice(0, 10) : ""})`, by, eng.id, now);
  return { ok: true, engagement: eng, stages: stages.length };
}

/** Starts a service for a client and seeds its stages with due dates. Monthly services also get the current month's cycle row. */
export const addEngagement = (client: ClientRec, i: EngagementInput, by: string, now = new Date()) => createEngagement(client, i, by, now, { allowSale: false });

/** Creates a client (status lead unless given), logs it, and starts the sale engagement with S1 "Lead logged" done. */
export async function createClient(input: Record<string, unknown>, by: string, now = new Date()): Promise<Made<{ client: ClientRec; saleEngagementId: string | null }>> {
  const v = validateClientInput(input, false);
  if (!v.ok) return v;
  const existing = await listRecords<ClientRow>(TABLES.crmClients(), { fields: ["ClientId", "Business", "LeadId"] });
  const dupe = existing.find((c) => c.fields.Business?.trim().toLowerCase() === v.fields.Business?.toLowerCase() || (v.fields.LeadId && c.fields.LeadId === v.fields.LeadId));
  if (dupe) return fail(`a client with this business name or lead id already exists (${dupe.fields.ClientId})`, 409);
  const used = new Set(existing.map((c) => c.fields.ClientId));
  let code = newClientCode();
  for (let n = 0; used.has(code) && n < 10; n++) code = newClientCode();
  const iso = now.toISOString();
  const status = v.fields.Status ?? "lead";
  const row = (await createRecords<ClientRow>(TABLES.crmClients(), [{ ...v.fields, ClientId: code, Status: status, Owner: v.fields.Owner ?? "Basem", CreatedAt: iso, UpdatedAt: iso }]))[0];
  if (!row) return fail("could not create the client", 502);
  await logActivity(row.id, "status", `Client created with status ${status}`, by, undefined, now);
  const sale = await createEngagement(row, { service: "sale", startDate: iso }, by, now, { allowSale: true, done: ["S1"] });
  return { ok: true, client: row, saleEngagementId: sale.ok ? sale.engagement.id : null };
}

/** Changes a client's status and appends a ClientActivity row. Optional `fields` (nextAction, nextActionAt, monthlyValue, ...) change with it. */
export async function setClientStatus(client: ClientRec, statusRaw: unknown, opts: { note?: unknown; fields?: Record<string, unknown> }, by: string, now = new Date()): Promise<Made<{ from: ClientStatus; to: ClientStatus; logged: boolean }>> {
  const to = typeof statusRaw === "string" ? statusRaw.trim().toLowerCase() : "";
  if (!(CLIENT_STATUSES as readonly string[]).includes(to)) return fail(`status must be one of: ${CLIENT_STATUSES.join(", ")}`);
  const from = client.fields.Status;
  if (from === to) return fail(`the client is already ${to}`, 409);
  let note = "";
  if (opts.note !== undefined && opts.note !== null && opts.note !== "") {
    const n = clean(opts.note, "note", 300);
    if (isErr(n)) return fail(n.error);
    note = n;
  }
  let extra: Partial<ClientRow> = {};
  if (opts.fields && Object.keys(opts.fields).length) {
    const v = validateClientInput(opts.fields, true);
    if (!v.ok) return v;
    extra = v.fields;
  }
  if (!(await updateRecords<ClientRow>(TABLES.crmClients(), [{ id: client.id, fields: { ...extra, Status: to as ClientStatus, UpdatedAt: now.toISOString() } }]))) return fail("update failed", 502);
  const logged = await logActivity(client.id, "status", `Status ${from} to ${to}${note ? ": " + note : ""}`, by, undefined, now);
  return { ok: true, from, to: to as ClientStatus, logged };
}

/** Edits contact, next action, value and note fields (not status). Logs which fields changed, never their values. */
export async function updateClientFields(client: ClientRec, input: Record<string, unknown>, by: string, now = new Date()): Promise<Made<{ changed: string[] }>> {
  const v = validateClientInput(input, true);
  if (!v.ok) return v;
  if (!(await updateRecords<ClientRow>(TABLES.crmClients(), [{ id: client.id, fields: { ...v.fields, UpdatedAt: now.toISOString() } }]))) return fail("update failed", 502);
  const changed = Object.keys(v.fields);
  await logActivity(client.id, "note", `Updated ${changed.join(", ")}`, by, undefined, now);
  return { ok: true, changed };
}

/** Appends a call, email, note or payment entry to the activity log. */
export async function addNote(client: ClientRec, typeRaw: unknown, summaryRaw: unknown, by: string, now = new Date()): Promise<Made<{ type: ActivityType }>> {
  const type = typeof typeRaw === "string" && typeRaw ? typeRaw.trim().toLowerCase() : "note";
  if (!["call", "email", "note", "payment"].includes(type)) return fail("type must be one of: call, email, note, payment");
  const s = clean(summaryRaw, "summary", 500);
  if (isErr(s)) return fail(s.error);
  if (!s) return fail("summary is required");
  return (await logActivity(client.id, type as ActivityType, s, by, undefined, now)) ? { ok: true, type: type as ActivityType } : fail("could not write the log entry", 502);
}

/** Adds this month's cycle row (M1-YYYY-MM) to a monthly engagement; safe to call again. */
export async function startMonthlyCycle(eng: EngagementRec, by: string, now = new Date()): Promise<Made<{ stage: string; created: boolean }>> {
  if (eng.fields.Billing !== "monthly") return fail("only a monthly engagement has monthly cycles");
  const stage = cycleStageId(monthKey(now));
  if ((await listStageRows(eng.id)).some((r) => r.fields.Stage === stage)) return { ok: true, stage, created: false };
  const made = await createRecords<StageRow>(TABLES.crmEngagementStages(), [{ ...stageRowFor(eng.id, { Stage: stage }, now), UpdatedBy: by }]);
  return made.length === 1 ? { ok: true, stage, created: true } : fail("could not create the cycle row", 502);
}

/** Ticks, times, blocks or annotates one stage. Appends an activity row and re-derives the engagement's status. */
export async function updateEngagementStage(eng: EngagementRec, input: StageInput, by: string, now = new Date()): Promise<Made<{ stage: string; engagementStatus: EngagementStatus; row: StageRec | null }>> {
  const def = SERVICES[eng.fields.Service];
  if (!def) return fail("unknown service on this engagement", 500);
  const monthly = eng.fields.Billing === "monthly";
  const v = validateStageInput(input, def.stages.map((s) => s.id), monthly, by, now);
  if (!v.ok) return v;
  let rows = await ensureStageRows(eng, now);
  let row = rows.find((r) => r.fields.Stage === v.stage);
  if (!row && M1.test(v.stage)) {
    await createRecords<StageRow>(TABLES.crmEngagementStages(), [stageRowFor(eng.id, { Stage: v.stage }, now)]);
    rows = sortStages(eng.fields.Service, await listStageRows(eng.id));
    row = rows.find((r) => r.fields.Stage === v.stage);
  }
  if (!row) return fail("stage row not found", 404);
  if (!(await updateRecords<StageRow>(TABLES.crmEngagementStages(), [{ id: row.id, fields: v.fields }]))) return fail("update failed", 502);
  const after = sortStages(eng.fields.Service, await listStageRows(eng.id));
  const status = deriveEngagementStatus(eng.fields.Billing, eng.fields.Status, after.map((r) => r.fields));
  if (status !== eng.fields.Status) await updateRecords<EngagementRow>(TABLES.crmEngagements(), [{ id: eng.id, fields: { Status: status } }]);
  const meta = stageMeta(eng.fields.Service, v.stage);
  const changes: string[] = [];
  if (v.fields.DoneAt !== undefined) changes.push(v.fields.DoneAt ? "marked done" : "reopened");
  if (v.fields.Hours !== undefined) changes.push(`hours ${v.fields.Hours}`);
  if (v.fields.Blocker !== undefined) changes.push(v.fields.Blocker ? "blocker set" : "blocker cleared");
  if (v.fields.EvidenceUrl !== undefined) changes.push(v.fields.EvidenceUrl ? "evidence link set" : "evidence link cleared");
  if (v.fields.Note !== undefined) changes.push("note updated");
  await logActivity(eng.fields.ClientId, "stage", `${def.label} ${v.stage} ${meta?.name ?? ""}: ${changes.join(", ")}`.replace(/\s+/g, " "), by, eng.id, now);
  if (status === "delivered" && eng.fields.Status !== "delivered") await logActivity(eng.fields.ClientId, "stage", `${def.label} delivered: every stage is done`, by, eng.id, now);
  return { ok: true, stage: v.stage, engagementStatus: status, row: after.find((r) => r.id === row!.id) ?? null };
}

// ---------------------------------------------------------------- views

export interface ClientSummary {
  rec: ClientRec;
  activeServices: string[];
  overdueCount: number;
}
export interface Board {
  clients: ClientSummary[];
  counts: Record<ClientStatus, number>;
  mrr: number;
  overdue: OverdueItem[];
}

/** Everything the /admin/clients table needs, from four reads. */
export async function loadBoard(now = new Date()): Promise<Board> {
  const [clients, engagements, open] = await Promise.all([
    listClients(),
    listRecords<EngagementRow>(TABLES.crmEngagements()),
    listRecords<StageRow>(TABLES.crmEngagementStages(), { where: [notEmpty("DueAt"), isEmpty("DoneAt")] }),
  ]);
  const overdue = computeOverdue(clients, engagements, open, now);
  const byClient = new Map<string, number>();
  for (const o of overdue) byClient.set(o.clientId, (byClient.get(o.clientId) ?? 0) + 1);
  return {
    clients: clients.map((rec) => ({
      rec,
      activeServices: engagements.filter((e) => e.fields.ClientId === rec.id && e.fields.Status !== "delivered" && e.fields.Status !== "cancelled").map((e) => SERVICES[e.fields.Service]?.label ?? e.fields.Service),
      overdueCount: byClient.get(rec.id) ?? 0,
    })),
    counts: pipelineCounts(clients),
    mrr: mrr(clients),
    overdue,
  };
}

/** Overdue stages across all clients (the clients.overdue tool and the admin page). */
export async function listOverdue(now = new Date()): Promise<OverdueItem[]> {
  const [clients, engagements, open] = await Promise.all([
    listClients(),
    listRecords<EngagementRow>(TABLES.crmEngagements()),
    listRecords<StageRow>(TABLES.crmEngagementStages(), { where: [notEmpty("DueAt"), isEmpty("DoneAt")] }),
  ]);
  return computeOverdue(clients, engagements, open, now);
}

export interface EngagementView {
  rec: EngagementRec;
  label: string;
  stages: { rec: StageRec; name: string; owner: string; doneWhen: string }[];
}
export interface ClientDetail {
  client: ClientRec;
  engagements: EngagementView[];
  activity: ActivityRec[];
}

export async function loadClientDetail(idOrCode: string, now = new Date()): Promise<ClientDetail | null> {
  const client = await getClient(idOrCode);
  if (!client) return null;
  const engs = await listEngagements(client.id);
  const views: EngagementView[] = [];
  for (const rec of engs.sort((a, b) => (a.fields.StartDate ?? "").localeCompare(b.fields.StartDate ?? ""))) {
    const rows = await ensureStageRows(rec, now);
    views.push({
      rec,
      label: SERVICES[rec.fields.Service]?.label ?? rec.fields.Service,
      stages: rows.map((r) => {
        const m = stageMeta(rec.fields.Service, r.fields.Stage);
        return { rec: r, name: m?.name ?? r.fields.Stage, owner: m?.owner ?? "", doneWhen: m?.doneWhen ?? "" };
      }),
    });
  }
  return { client, engagements: views, activity: await listActivity(client.id) };
}

/** Agent-safe client view: the business record without internal ids of other tables. */
export const clientView = (c: ClientRec) => ({ id: c.id, code: c.fields.ClientId, ...c.fields, ClientId: undefined });

export const stageView = (r: StageRec, service: ServiceKey) => {
  const f = r.fields;
  const m = stageMeta(service, f.Stage);
  return { stage: f.Stage, name: m?.name, owner: m?.owner, doneWhen: m?.doneWhen, dueAt: f.DueAt || null, doneAt: f.DoneAt || null, hours: f.Hours ?? null, blocker: f.Blocker || "", evidenceUrl: f.EvidenceUrl || "", note: f.Note || "", updatedBy: f.UpdatedBy || "", updatedAt: f.UpdatedAt || null };
};
