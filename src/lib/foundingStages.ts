/**
 * Founding Offer trial stages F0 to F6 per client (ops/delivery/service-pipelines.md). Until the D1 switch the stages
 * lived in a private run sheet; this table replaces that sheet. Internal only: nothing here is shown on /count.
 *
 * Privacy: a stage holds ids, dates, hours, a blocker, a link and a note. validateStageUpdate rejects any email or phone
 * pattern in the blocker, note and link, so no homeowner contact detail is stored.
 */
import { createRecords, listRecords, updateRecords, TABLES, eq, type StoreRecord } from "./store";
import { sydneyDate, sydneyMidnight, windowEnd } from "./founding";

export type StageId = "F0" | "F1" | "F2" | "F3" | "F4" | "F5" | "F6";

export interface StageDef {
  id: StageId;
  name: string;
  owner: string;
  /** Plain-words default due rule. */
  due: string;
}

export const STAGES: readonly StageDef[] = [
  { id: "F0", name: "Go-live", owner: "Basem", due: "before the first ad runs (the client's StartDate)" },
  { id: "F1", name: "Lead arrives", owner: "System", due: "no fixed date" },
  { id: "F2", name: "First contact", owner: "Installer (we check daily)", due: "no fixed date" },
  { id: "F3", name: "Booking", owner: "Installer", due: "no fixed date" },
  { id: "F4", name: "Counted", owner: "System, Basem", due: "no fixed date" },
  { id: "F5", name: "Visit held (information only, not a counting condition)", owner: "Installer", due: "no fixed date" },
  { id: "F6", name: "Day-60 close", owner: "Basem", due: "day 61 Sydney time (the 60-day window end, plus paused days)" },
];
export const STAGE_IDS: readonly StageId[] = STAGES.map((s) => s.id);

export interface StageRow {
  FoundingClientId: string;
  Stage: StageId;
  DueAt?: string;
  DoneAt?: string;
  Hours?: number;
  Blocker?: string;
  EvidenceUrl?: string;
  Note?: string;
  UpdatedBy?: string;
  UpdatedAt?: string;
}
export type StageRec = StoreRecord<StageRow>;

/**
 * The default due date of a stage as an ISO instant, or null when it has no fixed date.
 * F0: the StartDate (go-live is done before the first ad). F6: 00:00 Sydney on day 61, the instant the 60-day window
 * ends (day 1 is the Sydney date of StartDate; each paused day moves it out by one day). F1 to F5: null.
 */
export function defaultDue(stage: StageId, startDate: string | undefined, pausedDays = 0): string | null {
  if (!startDate || Number.isNaN(new Date(startDate).getTime())) return null;
  if (stage === "F0") return new Date(startDate).toISOString();
  if (stage === "F6") return windowEnd(startDate, pausedDays).toISOString();
  return null;
}

/** The Sydney calendar date of day N of the window (day 1 is the start date), for display and tests. */
export function sydneyDayN(startDate: string, n: number): string {
  const [y, m, d] = sydneyDate(startDate).split("-").map(Number);
  return sydneyDate(sydneyMidnight(y, m, d + n - 1));
}

/** The 7 rows for a client, in stage order, with default due dates. */
export function seedRows(clientId: string, startDate?: string, pausedDays = 0, now = new Date()): StageRow[] {
  return STAGES.map((s) => {
    const due = defaultDue(s.id, startDate, pausedDays);
    return { FoundingClientId: clientId, Stage: s.id, ...(due ? { DueAt: due } : {}), UpdatedBy: "system", UpdatedAt: now.toISOString() };
  });
}

export const listStages = (clientId: string) => listRecords<StageRow>(TABLES.foundingStages(), { where: [eq("FoundingClientId", clientId)] });

const byStage = (a: StageRec, b: StageRec) => STAGE_IDS.indexOf(a.fields.Stage) - STAGE_IDS.indexOf(b.fields.Stage);

/**
 * Makes sure the client has all 7 rows (creates only the missing ones, so it is safe to call again) and, for a stage
 * not yet done, fills or refreshes the F0 and F6 due dates from the client's current StartDate and paused days.
 * Returns the rows in stage order.
 */
export async function ensureStages(clientId: string, startDate?: string, pausedDays = 0, now = new Date()): Promise<StageRec[]> {
  let rows = await listStages(clientId);
  const have = new Set(rows.map((r) => r.fields.Stage));
  const missing = seedRows(clientId, startDate, pausedDays, now).filter((r) => !have.has(r.Stage));
  if (missing.length) {
    await createRecords<StageRow>(TABLES.foundingStages(), missing);
    rows = await listStages(clientId);
  }
  const fixes = rows
    .filter((r) => !r.fields.DoneAt)
    .map((r) => ({ r, due: defaultDue(r.fields.Stage, startDate, pausedDays) }))
    .filter(({ r, due }) => due && (r.fields.Stage === "F0" || r.fields.Stage === "F6") && r.fields.DueAt !== due)
    .map(({ r, due }) => ({ id: r.id, fields: { DueAt: due as string, UpdatedBy: "system", UpdatedAt: now.toISOString() } }));
  if (fixes.length && (await updateRecords<StageRow>(TABLES.foundingStages(), fixes))) rows = await listStages(clientId);
  return rows.sort(byStage);
}

// ---------------------------------------------------------------- validation

export const BLOCKER_MAX = 500;
export const NOTE_MAX = 1000;
export const URL_MAX = 300;
export const HOURS_MAX = 1000;

const EMAIL = /[^\s@]+@[^\s@]+\.[^\s@]+/;
// An Australian number (+61 or 0 prefix, spaces, dashes or brackets allowed), an international +number, or any run of 8 or more digits.
// A date such as 2027-03-01 does not match.
const PHONE = /(?:\+?61[\s-]?\(?\d\)?(?:[\s-]?\d){7,8}|\b0[\s-]?\(?\d\)?(?:[\s-]?\d){7,8}|\+\d(?:[\s-]?\d){7,13}|\d{8,})/;

/** True when the text looks like an email address or a phone number. */
export const hasContactPattern = (s: string): boolean => EMAIL.test(s) || PHONE.test(s);

/** The text with every email address and phone number replaced by a placeholder (for logs: never keep what a validator refused). */
export const redactContact = (s: string): string =>
  s.replace(new RegExp(EMAIL.source, "g"), "[email]").replace(new RegExp(PHONE.source, "g"), "[phone]");

/** A copy of any JSON-like value with redactContact applied to every string (keys are kept). */
export function redactContactDeep(v: unknown, depth = 0): unknown {
  if (typeof v === "string") return redactContact(v);
  if (depth > 8 || v === null || typeof v !== "object") return v;
  if (Array.isArray(v)) return v.map((x) => redactContactDeep(x, depth + 1));
  return Object.fromEntries(Object.entries(v as Record<string, unknown>).map(([k, x]) => [k, redactContactDeep(x, depth + 1)]));
}

export interface StageUpdateInput {
  stage?: unknown;
  done?: unknown;
  doneAt?: unknown;
  hours?: unknown;
  blocker?: unknown;
  evidenceUrl?: unknown;
  note?: unknown;
}

export type StageUpdateResult = { ok: true; stage: StageId; fields: Partial<StageRow> } | { ok: false; error: string };

/**
 * Checks a stage update and returns the fields to write. Only the fields given are changed; an empty string (or null)
 * clears blocker, note, evidenceUrl and doneAt. `done: true` sets DoneAt to now; `done: false` clears it.
 */
export function validateStageUpdate(i: StageUpdateInput, who: string, now = new Date()): StageUpdateResult {
  const stage = typeof i.stage === "string" ? i.stage.trim().toUpperCase() : "";
  if (!STAGE_IDS.includes(stage as StageId)) return { ok: false, error: `stage must be one of: ${STAGE_IDS.join(", ")}` };
  const f: Partial<StageRow> = {};
  const text = (v: unknown, name: string, max: number): string | { error: string } => {
    if (v === null) return "";
    if (typeof v !== "string") return { error: `${name} must be text` };
    const t = v.trim();
    if (t.length > max) return { error: `${name} is too long (max ${max} characters)` };
    if (hasContactPattern(t)) return { error: `${name} looks like it holds an email address or phone number: no homeowner contact details here` };
    return t;
  };
  if (i.done !== undefined) {
    if (typeof i.done !== "boolean") return { ok: false, error: "done must be true or false" };
    f.DoneAt = i.done ? now.toISOString() : "";
  }
  if (i.doneAt !== undefined) {
    if (i.doneAt === null || i.doneAt === "") f.DoneAt = "";
    else if (typeof i.doneAt !== "string" || Number.isNaN(new Date(i.doneAt).getTime())) return { ok: false, error: "doneAt must be an ISO date-time" };
    else f.DoneAt = new Date(i.doneAt).toISOString();
  }
  if (i.hours !== undefined) {
    const h = typeof i.hours === "string" && i.hours.trim() !== "" ? Number(i.hours) : i.hours;
    if (typeof h !== "number" || !Number.isFinite(h) || h < 0 || h > HOURS_MAX) return { ok: false, error: `hours must be a number from 0 to ${HOURS_MAX}` };
    f.Hours = Math.round(h * 100) / 100;
  }
  for (const [key, name, max] of [["blocker", "blocker", BLOCKER_MAX], ["note", "note", NOTE_MAX]] as const) {
    if (i[key] === undefined) continue;
    const r = text(i[key], name, max);
    if (typeof r !== "string") return { ok: false, ...r };
    f[key === "blocker" ? "Blocker" : "Note"] = r;
  }
  if (i.evidenceUrl !== undefined) {
    const r = text(i.evidenceUrl, "evidenceUrl", URL_MAX);
    if (typeof r !== "string") return { ok: false, ...r };
    if (r && !/^https?:\/\/[^\s]+$/i.test(r)) return { ok: false, error: "evidenceUrl must be an http or https link" };
    f.EvidenceUrl = r;
  }
  if (!Object.keys(f).length) return { ok: false, error: "nothing to update: give done, doneAt, hours, blocker, evidenceUrl or note" };
  return { ok: true, stage: stage as StageId, fields: { ...f, UpdatedBy: who, UpdatedAt: now.toISOString() } };
}

/** Writes a validated update to the client's row for that stage (seeding first if the rows are missing). */
export async function updateStage(clientId: string, startDate: string | undefined, pausedDays: number, stage: StageId, fields: Partial<StageRow>): Promise<boolean> {
  const row = (await ensureStages(clientId, startDate, pausedDays)).find((r) => r.fields.Stage === stage);
  return row ? updateRecords<StageRow>(TABLES.foundingStages(), [{ id: row.id, fields }]) : false;
}

export const stageView = (r: StageRec) => {
  const def = STAGES.find((s) => s.id === r.fields.Stage);
  const f = r.fields;
  return { stage: f.Stage, name: def?.name, owner: def?.owner, dueAt: f.DueAt || null, doneAt: f.DoneAt || null, hours: f.Hours ?? null, blocker: f.Blocker || "", evidenceUrl: f.EvidenceUrl || "", note: f.Note || "", updatedBy: f.UpdatedBy || "", updatedAt: f.UpdatedAt || null };
};

