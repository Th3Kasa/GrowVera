/**
 * Founding Offer storage and the booking handler (D1 only: migrations/0014_founding_visits.sql and 0015_founding_booking.sql).
 * Pure rules are in src/lib/founding.ts. Nothing here stores a name, email, phone, street address or postcode.
 * Meta leads are kept as ids and timestamps only (FoundingLeads); the contact is fetched from Meta at send time (src/lib/metaLeads.ts).
 */
import { createRecords, listRecords, updateRecords, backend, isConfigured, TABLES, eq, type StoreRecord } from "./store";
import { notifyFounder } from "./notify";
import {
  CLIENT_STATUSES,
  applyCancellation,
  buildCountList,
  funnel,
  parseOptions,
  classifyBooking,
  newSecret,
  parseBooking,
  reachedTarget,
  summarise,
  targetOf,
  windowEnd,
  type ClientStatus,
  type ExcludeReason,
  type LeadRow,
  type VisitRow,
} from "./founding";
import { sendBookedEvent } from "./metaLeads";

export interface FoundingClientRow {
  ClientId?: string;
  Business?: string;
  Trade?: string;
  Areas?: string;
  StartDate?: string;
  EndDate?: string;
  PausedDays?: number;
  Status?: ClientStatus;
  Target?: number;
  ViewToken?: string;
  WebhookSecret?: string;
  Salt?: string;
  RepeatHashing?: boolean;
  Options?: string;
  Notes?: string;
  /** The client's Facebook Page id (maps a Meta leadgen webhook to this client). */
  PageId?: string;
  /** The client's Cal.com booking link (https). */
  BookingUrl?: string;
  /** The installer's brand: display name on the instant reply. */
  SenderName?: string;
  /** The installer's email: Reply-To on the instant reply. */
  ReplyTo?: string;
}
export interface FoundingVisitRow extends VisitRow {
  FoundingClientId?: string;
  CreatedAt?: string;
}
export type ClientRec = StoreRecord<FoundingClientRow>;
export type LeadRec = StoreRecord<LeadRow>;
export type VisitRec = StoreRecord<FoundingVisitRow>;

/** Founding data lives in D1 only. */
export const foundingReady = (): boolean => backend() === "d1" && isConfigured();

export async function getClientById(id: string): Promise<ClientRec | null> {
  if (!id) return null;
  return (await listRecords<FoundingClientRow>(TABLES.foundingClients(), { where: [eq("id", id)], maxRecords: 1 }))[0] ?? null;
}
export async function getClientByToken(token: string): Promise<ClientRec | null> {
  if (!/^[A-Za-z0-9_-]{32,}$/.test(token)) return null;
  return (await listRecords<FoundingClientRow>(TABLES.foundingClients(), { where: [eq("ViewToken", token)], maxRecords: 1 }))[0] ?? null;
}
export async function getClientByPageId(pageId: string): Promise<ClientRec | null> {
  if (!/^\d{1,40}$/.test(pageId)) return null;
  return (await listRecords<FoundingClientRow>(TABLES.foundingClients(), { where: [eq("PageId", pageId)], maxRecords: 1 }))[0] ?? null;
}
export const listLeads = (clientId: string) => listRecords<LeadRow>(TABLES.foundingLeads(), { where: [eq("FoundingClientId", clientId)], sort: [{ field: "ReceivedAt", direction: "asc" }] });
export async function getLead(clientId: string, leadgenId: string): Promise<LeadRec | null> {
  return (await listRecords<LeadRow>(TABLES.foundingLeads(), { where: [eq("FoundingClientId", clientId), eq("LeadgenId", leadgenId)], maxRecords: 1 }))[0] ?? null;
}

/** Store a Meta lead (ids and times only), idempotent on LeadgenId for the client. `created` is false on a repeat delivery. null = could not store. */
export async function recordLead(c: ClientRec, l: { leadgenId: string; pageId: string; receivedAt: string }): Promise<{ lead: LeadRec; created: boolean } | null> {
  const found = await getLead(c.id, l.leadgenId);
  if (found) return { lead: found, created: false };
  const [rec] = await createRecords<LeadRow>(TABLES.foundingLeads(), [{ FoundingClientId: c.id, LeadgenId: l.leadgenId, PageId: l.pageId, ReceivedAt: l.receivedAt }]);
  return rec ? { lead: rec, created: true } : null;
}
export const markFirstReply = (lead: LeadRec, at: Date): Promise<boolean> => updateRecords<LeadRow>(TABLES.foundingLeads(), [{ id: lead.id, fields: { FirstReplyAt: at.toISOString() } }]);
export const noteLead = (lead: LeadRec, note: string): Promise<boolean> => updateRecords<LeadRow>(TABLES.foundingLeads(), [{ id: lead.id, fields: { Note: appendNote(lead.fields.Note, note) } }]);

export const listClients = () => listRecords<FoundingClientRow>(TABLES.foundingClients(), { sort: [{ field: "createdTime", direction: "desc" }] });
export const listVisits = (clientId: string) => listRecords<FoundingVisitRow>(TABLES.foundingVisits(), { where: [eq("FoundingClientId", clientId)], sort: [{ field: "BookedAt", direction: "asc" }] });

/** Client fields safe to hand to a bot: never the secret, the salt or the view token. */
export function publicClient(c: ClientRec) {
  const { WebhookSecret, Salt, ViewToken, ...rest } = c.fields;
  void WebhookSecret;
  void Salt;
  void ViewToken;
  return { id: c.id, ...rest, Target: targetOf(c.fields) };
}

export const webhookPath = (id: string) => `/api/founding-webhook/${id}`;
export const viewPath = (token: string) => `/count/${token}`;

export interface CreateInput {
  business: string;
  trade: string;
  areas: string[];
  startDate?: string;
  clientId?: string;
  target?: number;
  repeatHashing?: boolean;
  options?: { requireAdSource?: boolean; adSources?: string[]; datasetId?: string };
  pageId?: string;
  bookingUrl?: string;
  senderName?: string;
  replyTo?: string;
}

/** Creates the client with a random view token, webhook secret and salt. Returns paths only: the secret is never returned. */
export async function createFoundingClient(i: CreateInput): Promise<{ id: string; webhookPath: string; viewPath: string } | null> {
  const token = newSecret(24);
  const row: FoundingClientRow = {
    ...(i.clientId ? { ClientId: i.clientId } : {}),
    Business: i.business,
    Trade: i.trade,
    Areas: JSON.stringify(i.areas),
    ...(i.startDate ? { StartDate: i.startDate, EndDate: windowEnd(i.startDate, 0).toISOString() } : {}),
    PausedDays: 0,
    Status: "setup",
    Target: i.target && i.target > 0 ? Math.floor(i.target) : 10,
    ViewToken: token,
    WebhookSecret: newSecret(32),
    Salt: newSecret(16),
    ...(i.repeatHashing ? { RepeatHashing: true } : {}),
    ...(i.options ? { Options: JSON.stringify(i.options) } : {}),
    ...(i.pageId ? { PageId: i.pageId } : {}),
    ...(i.bookingUrl ? { BookingUrl: i.bookingUrl } : {}),
    ...(i.senderName ? { SenderName: i.senderName } : {}),
    ...(i.replyTo ? { ReplyTo: i.replyTo } : {}),
  };
  const [rec] = await createRecords<FoundingClientRow>(TABLES.foundingClients(), [row]);
  return rec ? { id: rec.id, webhookPath: webhookPath(rec.id), viewPath: viewPath(token) } : null;
}

export async function pauseClient(c: ClientRec, days: number, note: string, who: string): Promise<boolean> {
  const paused = (c.fields.PausedDays ?? 0) + days;
  const line = `[${new Date().toISOString().slice(0, 10)} ${who}] paused ${days} day(s): ${note}`;
  return updateRecords<FoundingClientRow>(TABLES.foundingClients(), [
    {
      id: c.id,
      fields: {
        PausedDays: paused,
        ...(c.fields.StartDate ? { EndDate: windowEnd(c.fields.StartDate, paused).toISOString() } : {}),
        Notes: `${c.fields.Notes ? `${c.fields.Notes}\n` : ""}${line}`.slice(-5000),
      },
    },
  ]);
}

export async function setClientStatus(c: ClientRec, status: string): Promise<boolean> {
  if (!CLIENT_STATUSES.includes(status as ClientStatus)) return false;
  return updateRecords<FoundingClientRow>(TABLES.foundingClients(), [{ id: c.id, fields: { Status: status as ClientStatus } }]);
}

/** Tell the owner (internal notice only; the client is emailed by hand under Terms 20(f)). */
export async function notifyTargetReached(c: ClientRec, visits: VisitRow[]): Promise<void> {
  const sum = summarise(visits, c.fields);
  await notifyFounder(
    `[GrowVera] Founding client reached ${sum.target}: ${c.fields.Business ?? c.id}`,
    `${sum.counted} counted booked quote visits for ${c.fields.Business ?? c.id} (window ends ${sum.windowEnd}). Check the list, then send the Terms 20(f) email by hand. No email was sent to the client.`,
  );
}

const appendNote = (old: string | undefined, add: string) => `${old ? `${old}\n` : ""}${add}`.slice(-1000);

/** Mark a visit excluded (reason + note) or restore it to counted. Notifies the owner if a restore reaches the target. */
export async function setVisitState(c: ClientRec, visitId: string, to: { status: "counted" } | { status: "excluded"; reason: ExcludeReason }, note: string, who: string): Promise<{ ok: boolean; error?: string }> {
  const visits = await listVisits(c.id);
  const v = visits.find((x) => x.id === visitId || x.fields.BookingRef === visitId);
  if (!v) return { ok: false, error: "visit not found for this client" };
  const line = `[${new Date().toISOString().slice(0, 10)} ${who}] ${note}`;
  const fields: Partial<FoundingVisitRow> =
    to.status === "excluded" ? { Status: "excluded", ExcludeReason: to.reason, Note: appendNote(v.fields.Note, line) } : { Status: "counted", ExcludeReason: undefined, Note: appendNote(v.fields.Note, line) };
  // d1Update skips undefined, so clear the reason explicitly on restore.
  const patch = to.status === "counted" ? ({ ...fields, ExcludeReason: "" } as unknown as Partial<FoundingVisitRow>) : fields;
  const done = await updateRecords<FoundingVisitRow>(TABLES.foundingVisits(), [{ id: v.id, fields: patch }]);
  if (!done) return { ok: false, error: "update failed" };
  const after = visits.map((x) => (x.id === v.id ? { ...x, fields: { ...x.fields, ...fields } } : x));
  if (reachedTarget(visits.map((x) => x.fields), after.map((x) => x.fields), c.fields)) await notifyTargetReached(c, after.map((x) => x.fields));
  return { ok: true };
}

/** Set (showed true) or clear (false) ShowedAt on a visit, with a note. */
export async function setVisitShowed(c: ClientRec, visitId: string, showed: boolean, note: string, who: string, now = new Date()): Promise<{ ok: boolean; error?: string }> {
  const v = (await listVisits(c.id)).find((x) => x.id === visitId || x.fields.BookingRef === visitId);
  if (!v) return { ok: false, error: "visit not found for this client" };
  const line = `[${now.toISOString().slice(0, 10)} ${who}] ${showed ? "showed" : "showed cleared"}: ${note}`;
  const done = await updateRecords<FoundingVisitRow>(TABLES.foundingVisits(), [{ id: v.id, fields: { ShowedAt: showed ? now.toISOString() : "", Note: appendNote(v.fields.Note, line) } }]);
  return done ? { ok: true } : { ok: false, error: "update failed" };
}

/** Client-safe view: totals, the list of date, reference, suburb, and the four funnel numbers. Nothing else. */
export function clientSafeCount(c: ClientRec, visits: VisitRow[], now = new Date(), leads: LeadRow[] = []) {
  return { business: c.fields.Business ?? "", summary: summarise(visits, c.fields, now), list: buildCountList(visits, c.fields), funnel: funnel(leads, visits, c.fields) };
}

export type BookingOutcome = { ok: true; action: string; counted?: boolean; reason?: ExcludeReason } | { ok: false; error: string; status: number };

/** Apply one Cal.com event (already signature-checked) for a client. Idempotent on BookingRef. */
export async function handleBookingEvent(c: ClientRec, kind: "created" | "rescheduled" | "cancelled", payload: Parameters<typeof parseBooking>[0], now = new Date()): Promise<BookingOutcome> {
  const parsed = parseBooking(payload, c.fields.Salt ?? "", c.fields.RepeatHashing === true, now);
  if (!parsed) return { ok: false, error: "booking uid or start time missing", status: 400 };
  const { event } = parsed;
  const visits = await listVisits(c.id);
  const rows = visits.map((v) => v.fields);
  const byRef = (ref: string) => visits.find((v) => v.fields.BookingRef === ref);
  const existing = byRef(event.bookingRef);

  if (kind === "cancelled") {
    if (!existing) return { ok: true, action: "unknown_booking" };
    const res = applyCancellation(existing.fields.Status, { at: now.toISOString(), visitAt: existing.fields.VisitAt ?? event.visitAt, byClient: parsed.cancelledByClient });
    if (!res) return { ok: true, action: "already_not_counted" };
    const fields: Partial<FoundingVisitRow> = { Note: appendNote(existing.fields.Note, `[${now.toISOString().slice(0, 10)}] ${res.note}`) };
    if (res.status === "cancelled") {
      fields.Status = "cancelled";
      fields.ExcludeReason = "homeowner_cancelled";
    }
    await updateRecords<FoundingVisitRow>(TABLES.foundingVisits(), [{ id: existing.id, fields }]);
    return { ok: true, action: res.status === "cancelled" ? "cancelled" : "kept_counted" };
  }

  if (kind === "rescheduled") {
    if (existing) {
      await updateRecords<FoundingVisitRow>(TABLES.foundingVisits(), [{ id: existing.id, fields: { VisitAt: event.visitAt } }]);
      return { ok: true, action: "rescheduled" };
    }
    const old = parsed.rescheduledFrom ? byRef(parsed.rescheduledFrom) : undefined;
    if (old) {
      await updateRecords<FoundingVisitRow>(TABLES.foundingVisits(), [{ id: old.id, fields: { BookingRef: event.bookingRef, VisitAt: event.visitAt, Note: appendNote(old.fields.Note, `[${now.toISOString().slice(0, 10)}] rescheduled from ${parsed.rescheduledFrom}`) } }]);
      return { ok: true, action: "rescheduled" };
    }
    // A reschedule we never saw created: treat it as a new booking.
  } else if (existing) {
    return { ok: true, action: "duplicate" };
  }

  const cls = classifyBooking(event, c.fields, rows);
  const h = event.hashes;
  // The booking link carries ?lead=<leadgen_id>. Keep it only when it matches a lead of this client.
  const lead = event.leadgenId ? await getLead(c.id, event.leadgenId) : null;
  const row: FoundingVisitRow = {
    FoundingClientId: c.id,
    BookingRef: event.bookingRef,
    BookedAt: event.bookedAt,
    VisitAt: event.visitAt,
    ...(event.suburb ? { Suburb: event.suburb } : {}),
    ...(event.source ? { Source: event.source } : {}),
    ...(h.personHash ? { PersonHash: h.personHash } : {}),
    ...(h.phoneHash ? { PhoneHash: h.phoneHash } : {}),
    ...(h.propertyHash ? { PropertyHash: h.propertyHash } : {}),
    Status: cls.status,
    ...(cls.reason ? { ExcludeReason: cls.reason } : {}),
    ...(cls.note ? { Note: cls.note } : {}),
    CreatedAt: now.toISOString(),
    ...(lead ? { LeadgenId: event.leadgenId } : {}),
  };
  const created = await createRecords<FoundingVisitRow>(TABLES.foundingVisits(), [row]);
  if (!created.length) return { ok: false, error: "could not store the booking", status: 500 };
  if (reachedTarget(rows, [...rows, row], c.fields)) await notifyTargetReached(c, [...rows, row]);
  if (lead && event.leadgenId && !lead.fields.BookedAt) {
    await updateRecords<LeadRow>(TABLES.foundingLeads(), [{ id: lead.id, fields: { BookedAt: event.bookedAt } }]);
    // Never let a Conversions API problem change the webhook answer (sendBookedEvent does not throw; this is belt and braces).
    try {
      await sendBookedEvent(parseOptions(c.fields.Options).datasetId, event.leadgenId, new Date(event.bookedAt));
    } catch {
      /* logged inside; ignore */
    }
  }
  return { ok: true, action: "created", counted: cls.status === "counted", ...(cls.reason ? { reason: cls.reason } : {}) };
}
