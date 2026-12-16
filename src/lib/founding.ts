/**
 * Founding Offer logic, pure (no store, no network). Rules come from Terms clause 20
 * (docs/design/transformation/legal-proposals/ws3-founding.md rows L4-L19), 20(b) Option 1:
 *
 *  - a counted visit is a booking by a homeowner from the client's Meta ads, made through the
 *    booking set-up we install, for the scoped trade and area;
 *  - a repeat (same person or property), an out-of-area or out-of-trade booking and a fake one do not count;
 *  - a homeowner who cancels before the visit does not count; a homeowner who does not turn up still counts;
 *  - the 60 days end at midnight Sydney time on day 60, and days the ads are off do not count.
 *
 * Privacy: the approved Privacy text keeps only date, booking reference and suburb, so repeat hashing is OFF by
 * default (ClientScope.RepeatHashing). Off: nothing is hashed or stored and repeats are marked by hand with
 * founding.exclude. On (after the owner approves wording): raw email, phone and address are used only to make salted hashes inside one request.
 * Nothing in this file stores them, and the client-safe count list carries date, reference and suburb only. Postcode is used in memory for the area check
 * and is never written to a record.
 *
 * Cal.com booking questions (slugs) the webhook reads from payload.responses (see foundingWebhook docs
 * in the route): suburb, postcode (read in memory for the area check, never stored), address (street address, hashed only), service (the trade, optional),
 * and hidden fields utm_source, utm_medium, utm_campaign and lead (the Meta leadgen_id, from the booking link's ?lead=) filled from the link.
 */
import { createHash, createHmac, randomBytes, timingSafeEqual } from "node:crypto";

export const DEFAULT_TARGET = 10;
export const WINDOW_DAYS = 60;

export type VisitStatus = "counted" | "excluded" | "cancelled";
export type ExcludeReason = "repeat" | "out_of_area" | "out_of_trade" | "fake" | "not_from_ads" | "homeowner_cancelled";
export const EXCLUDE_REASONS: readonly ExcludeReason[] = ["repeat", "out_of_area", "out_of_trade", "fake", "not_from_ads", "homeowner_cancelled"];
export type ClientStatus = "setup" | "live" | "paused" | "won" | "ended";
export const CLIENT_STATUSES: readonly ClientStatus[] = ["setup", "live", "paused", "won", "ended"];

/** Plain-language labels for the client view. */
export const REASON_LABEL: Record<ExcludeReason, string> = {
  repeat: "Repeat booking (same person or property)",
  out_of_area: "Outside the agreed area",
  out_of_trade: "Outside the agreed trade",
  fake: "Not a real booking",
  not_from_ads: "Not from the Facebook or Instagram ads",
  homeowner_cancelled: "Cancelled by the homeowner before the visit",
};

// ---------------------------------------------------------------- normalise and hash

export const newSecret = (bytes = 32): string => randomBytes(bytes).toString("base64url");

export function normaliseEmail(v: unknown): string {
  return typeof v === "string" ? v.trim().toLowerCase() : "";
}

/** Australian phone to national digits: +61 4xx / 61 4xx / 04xx all become 04xx. Empty if too short to be a number. */
export function normalisePhone(v: unknown): string {
  if (typeof v !== "string") return "";
  let d = v.replace(/\D/g, "");
  if (d.startsWith("0061")) d = d.slice(4);
  else if (d.startsWith("61") && d.length >= 11) d = d.slice(2);
  else if (d.startsWith("0")) d = d.slice(1);
  return d.length >= 8 ? d : "";
}

/** Lower-case, no punctuation, single spaces, "street" style words unified, so "12 Smith St." equals "12 smith street". */
export function normaliseAddress(address: unknown, postcode?: unknown): string {
  if (typeof address !== "string") return "";
  const abbr: Record<string, string> = { st: "street", rd: "road", ave: "avenue", av: "avenue", dr: "drive", ct: "court", pl: "place", cres: "crescent", hwy: "highway", ln: "lane", cl: "close", pde: "parade", blvd: "boulevard" };
  const words = address
    .toLowerCase()
    .replace(/[^a-z0-9/\s]/g, " ")
    .replace(/\bunit\b|\bapt\b|\bapartment\b/g, " ")
    .split(/\s+/)
    .filter(Boolean)
    .map((w) => abbr[w] ?? w);
  if (!words.length) return "";
  const pc = typeof postcode === "string" ? postcode.replace(/\D/g, "").slice(0, 4) : "";
  return pc ? `${words.join(" ")} ${pc}` : words.join(" ");
}

/** Salted SHA-256, hex. `kind` keeps an email hash from ever equalling an address hash. Empty input gives "" (nothing to match). */
export function hashValue(salt: string, kind: "email" | "phone" | "property", normalised: string): string {
  if (!normalised) return "";
  return createHash("sha256").update(`${salt}:${kind}:${normalised}`).digest("hex");
}

export interface RawIdentity {
  email?: unknown;
  phone?: unknown;
  address?: unknown;
  postcode?: unknown;
}
export interface Hashes {
  personHash: string;
  phoneHash: string;
  propertyHash: string;
}
export function hashIdentity(salt: string, id: RawIdentity): Hashes {
  return {
    personHash: hashValue(salt, "email", normaliseEmail(id.email)),
    phoneHash: hashValue(salt, "phone", normalisePhone(id.phone)),
    propertyHash: hashValue(salt, "property", normaliseAddress(id.address, id.postcode)),
  };
}

// ---------------------------------------------------------------- webhook signature

/** Cal.com signs the raw body with HMAC-SHA256 (hex) in X-Cal-Signature-256. Timing-safe. */
export function verifySignature(raw: string, signature: string | null | undefined, secret: string): boolean {
  if (!signature || !secret) return false;
  const digest = createHmac("sha256", secret).update(raw).digest("hex");
  const a = Buffer.from(digest);
  const b = Buffer.from(signature.trim().toLowerCase());
  return a.length === b.length && timingSafeEqual(a, b);
}

// ---------------------------------------------------------------- Sydney time and the window

const SYD = "Australia/Sydney";
const partsFmt = new Intl.DateTimeFormat("en-CA", { timeZone: SYD, year: "numeric", month: "2-digit", day: "2-digit", hour: "2-digit", minute: "2-digit", second: "2-digit", hourCycle: "h23" });

function sydParts(d: Date) {
  const o: Record<string, number> = {};
  for (const p of partsFmt.formatToParts(d)) if (p.type !== "literal") o[p.type] = Number(p.value);
  return o as { year: number; month: number; day: number; hour: number; minute: number; second: number };
}

/** The Sydney calendar date (YYYY-MM-DD) of an instant. */
export function sydneyDate(iso: string | Date): string {
  const d = typeof iso === "string" ? new Date(iso) : iso;
  const p = sydParts(d);
  return `${p.year}-${String(p.month).padStart(2, "0")}-${String(p.day).padStart(2, "0")}`;
}

/** The instant that is 00:00 Sydney time on the given calendar date (month 1-12; days may overflow, e.g. 32 Jan). */
export function sydneyMidnight(year: number, month: number, day: number): Date {
  const wall = Date.UTC(year, month - 1, day, 0, 0, 0);
  let t = wall;
  // Offset is at most +11h; two passes settle on the right instant across a DST change (Sydney changes at 2am, never at midnight).
  for (let i = 0; i < 3; i++) {
    const p = sydParts(new Date(t));
    const shown = Date.UTC(p.year, p.month - 1, p.day, p.hour, p.minute, p.second);
    t -= shown - wall;
  }
  return new Date(t);
}

/**
 * The window end: midnight Sydney time at the end of day 60. Day 1 is the Sydney date the first ad went live,
 * so day 60 is start + 59 days and the window ends at 00:00 on start + 60 days. Each paused day pushes it out by one day.
 */
export function windowEnd(startIso: string, pausedDays = 0): Date {
  const [y, m, d] = sydneyDate(startIso).split("-").map(Number);
  return sydneyMidnight(y, m, d + WINDOW_DAYS + Math.max(0, Math.floor(pausedDays)));
}

export function windowStart(startIso: string): Date {
  const [y, m, d] = sydneyDate(startIso).split("-").map(Number);
  return sydneyMidnight(y, m, d);
}

// ---------------------------------------------------------------- shapes

export interface FoundingOptions {
  /** Default true: a booking with no Meta ad marker does not count. */
  requireAdSource?: boolean;
  /** utm_source values that mean "from the ads" (lower case). */
  adSources?: string[];
  /** Meta dataset (pixel) id that receives the CRM "booked" event (Conversions API). Not a secret. */
  datasetId?: string;
}
export const DEFAULT_AD_SOURCES = ["facebook", "fb", "instagram", "ig", "meta"];

export interface ClientScope {
  Trade?: string;
  Areas?: string;
  StartDate?: string;
  PausedDays?: number;
  Target?: number;
  Options?: string;
  /** Default off. When on, salted hashes are made and stored for repeat detection; when off nothing is hashed. */
  RepeatHashing?: boolean;
}

export interface VisitRow {
  BookingRef?: string;
  BookedAt?: string;
  VisitAt?: string;
  Suburb?: string;
  Source?: string;
  PersonHash?: string;
  PhoneHash?: string;
  PropertyHash?: string;
  Status?: VisitStatus;
  ExcludeReason?: ExcludeReason;
  Note?: string;
  /** The Meta leadgen_id this booking came from (the booking link's ?lead=), only when it matched a FoundingLeads row. */
  LeadgenId?: string;
  /** When the homeowner turned up (set by hand with founding.showed). Empty = not recorded. */
  ShowedAt?: string;
}

/** One Meta lead: ids and times only. Never a name, email, phone or address. */
export interface LeadRow {
  FoundingClientId?: string;
  LeadgenId?: string;
  PageId?: string;
  ReceivedAt?: string;
  FirstReplyAt?: string;
  BookedAt?: string;
  Note?: string;
}

export interface BookingEvent {
  bookingRef: string;
  bookedAt: string;
  visitAt: string;
  suburb: string;
  postcode: string;
  /** utm_source (or the whole marker) as given. */
  source: string;
  /** The service/trade the homeowner picked, when the form asks. */
  trade: string;
  hashes: Hashes;
  /** The `lead` hidden booking answer (a Meta leadgen_id), or "". Matched against FoundingLeads before it is kept. */
  leadgenId?: string;
}

export interface Classification {
  status: "counted" | "excluded";
  reason?: ExcludeReason;
  note?: string;
}

// ---------------------------------------------------------------- scope parsing

const lc = (s: unknown) => (typeof s === "string" ? s.trim().toLowerCase().replace(/\s+/g, " ") : "");

export function parseAreas(json: string | undefined): string[] {
  try {
    const v = JSON.parse(json || "[]") as unknown;
    return Array.isArray(v) ? v.map((x) => lc(String(x))).filter(Boolean) : [];
  } catch {
    return [];
  }
}

export function parseTrades(trade: string | undefined): string[] {
  return (trade ?? "").split(/[,/]/).map(lc).filter(Boolean);
}

export function parseOptions(json: string | undefined): Required<FoundingOptions> {
  let o: FoundingOptions = {};
  try {
    o = (JSON.parse(json || "{}") as FoundingOptions) ?? {};
  } catch {
    /* defaults */
  }
  const adSources = Array.isArray(o.adSources) && o.adSources.length ? o.adSources.map(lc).filter(Boolean) : DEFAULT_AD_SOURCES;
  const datasetId = typeof o.datasetId === "string" && /^\d{5,32}$/.test(o.datasetId.trim()) ? o.datasetId.trim() : "";
  return { requireAdSource: o.requireAdSource !== false, adSources, datasetId };
}

export function inArea(areas: string[], suburb: string, postcode: string): boolean {
  const pc = postcode.replace(/\D/g, "");
  const sub = lc(suburb);
  return areas.some((a) => (/^\d{4}$/.test(a) ? a === pc : a === sub));
}

// ---------------------------------------------------------------- classification

/**
 * Counted, or excluded with a reason. Order: area, trade, ad source, repeat. When the area cannot be
 * checked (no suburb and no postcode) the booking is held out as out_of_area with a note, because a count
 * triggers our fee: delivery can restore it after looking. A repeat is judged against visits that currently count.
 */
export function classifyBooking(ev: BookingEvent, scope: ClientScope, existing: VisitRow[]): Classification {
  const areas = parseAreas(scope.Areas);
  if (!ev.suburb && !ev.postcode) return { status: "excluded", reason: "out_of_area", note: "no suburb or postcode on the booking" };
  if (!inArea(areas, ev.suburb, ev.postcode)) return { status: "excluded", reason: "out_of_area" };

  const trades = parseTrades(scope.Trade);
  const picked = lc(ev.trade);
  if (picked && trades.length && !trades.some((t) => picked === t || picked.includes(t) || t.includes(picked))) return { status: "excluded", reason: "out_of_trade" };

  const opts = parseOptions(scope.Options);
  if (opts.requireAdSource) {
    const src = lc(ev.source.split("/")[0]);
    if (!src || !opts.adSources.includes(src)) return { status: "excluded", reason: "not_from_ads", note: src ? `source "${src}"` : "no ad source on the booking" };
  }

  const { personHash, phoneHash, propertyHash } = ev.hashes;
  const prior = existing.find(
    (v) =>
      v.Status === "counted" &&
      v.BookingRef !== ev.bookingRef &&
      ((personHash && v.PersonHash === personHash) || (phoneHash && v.PhoneHash === phoneHash) || (propertyHash && v.PropertyHash === propertyHash)),
  );
  if (prior) return { status: "excluded", reason: "repeat", note: `same person or property as ${prior.BookingRef}` };

  return { status: "counted" };
}

// ---------------------------------------------------------------- cancellation

export interface CancelInput {
  /** When Cal.com told us (now). */
  at: string;
  visitAt: string;
  /** Cancelled by the client (organiser) rather than the homeowner; null when Cal.com did not say. */
  byClient: boolean | null;
}
export interface CancelResult {
  status: VisitStatus;
  reason?: ExcludeReason;
  note: string;
}

/**
 * Option 1. A counted visit the homeowner cancels before the visit stops counting. After the visit time it
 * stays counted (a no-show counts). If the client cancels it, it stays counted. If Cal.com does not say who
 * cancelled, it is treated as the homeowner (the safer side for the client). Anything not counted is left as it is.
 */
export function applyCancellation(current: VisitStatus | undefined, c: CancelInput): CancelResult | null {
  if (current !== "counted") return null;
  const before = new Date(c.at).getTime() < new Date(c.visitAt).getTime();
  if (!before) return { status: "counted", note: "cancelled or no-show at or after the visit time: still counts" };
  if (c.byClient === true) return { status: "counted", note: "cancelled by the client before the visit: still counts" };
  return { status: "cancelled", reason: "homeowner_cancelled", note: c.byClient === null ? "cancelled before the visit; Cal.com did not say by whom, treated as the homeowner" : "cancelled by the homeowner before the visit" };
}

// ---------------------------------------------------------------- counting

export interface CountSummary {
  counted: number;
  target: number;
  windowStart: string;
  windowEnd: string;
  /** now is after windowEnd. */
  closed: boolean;
  reached: boolean;
  excluded: number;
  cancelled: number;
  excludedByReason: Partial<Record<ExcludeReason, number>>;
}

export const targetOf = (c: ClientScope): number => (c.Target && c.Target > 0 ? c.Target : DEFAULT_TARGET);

/** A visit counts only when it is counted and was booked inside [start, end). */
export function inWindow(v: VisitRow, c: ClientScope): boolean {
  if (!c.StartDate || !v.BookedAt) return false;
  const t = new Date(v.BookedAt).getTime();
  return t >= windowStart(c.StartDate).getTime() && t < windowEnd(c.StartDate, c.PausedDays ?? 0).getTime();
}

export function countedVisits(visits: VisitRow[], c: ClientScope): VisitRow[] {
  return visits.filter((v) => v.Status === "counted" && inWindow(v, c)).sort((a, b) => (a.BookedAt ?? "").localeCompare(b.BookedAt ?? ""));
}

export function summarise(visits: VisitRow[], c: ClientScope, now = new Date()): CountSummary {
  const counted = countedVisits(visits, c).length;
  const target = targetOf(c);
  const excludedByReason: Partial<Record<ExcludeReason, number>> = {};
  for (const v of visits) if (v.Status === "excluded" && v.ExcludeReason) excludedByReason[v.ExcludeReason] = (excludedByReason[v.ExcludeReason] ?? 0) + 1;
  const end = c.StartDate ? windowEnd(c.StartDate, c.PausedDays ?? 0) : null;
  return {
    counted,
    target,
    windowStart: c.StartDate ? windowStart(c.StartDate).toISOString() : "",
    windowEnd: end ? end.toISOString() : "",
    closed: !!end && now.getTime() >= end.getTime(),
    reached: counted >= target,
    excluded: visits.filter((v) => v.Status === "excluded").length,
    cancelled: visits.filter((v) => v.Status === "cancelled").length,
    excludedByReason,
  };
}

/** True when the count crosses the target between two states (so the owner is told once). */
export function reachedTarget(before: VisitRow[], after: VisitRow[], c: ClientScope): boolean {
  const t = targetOf(c);
  return countedVisits(before, c).length < t && countedVisits(after, c).length >= t;
}

// ---------------------------------------------------------------- client-safe list

export interface CountListItem {
  /** Sydney date the booking was made, YYYY-MM-DD. */
  date: string;
  ref: string;
  suburb: string;
}

/** The only visit data a client or a bot summary sees: date, booking reference, suburb. Built field by field, so nothing else can leak. */
export function buildCountList(visits: VisitRow[], c: ClientScope): CountListItem[] {
  return countedVisits(visits, c).map((v) => ({ date: sydneyDate(v.BookedAt as string), ref: String(v.BookingRef ?? ""), suburb: String(v.Suburb ?? "") }));
}

// ---------------------------------------------------------------- Cal.com payload

/** The Cal.com booking-question slugs the webhook reads (payload.responses.<slug>.value). Document these in the runbook. */
export const CAL_SLUGS = { suburb: "suburb", postcode: "postcode", address: "address", service: "service", utmSource: "utm_source", utmMedium: "utm_medium", utmCampaign: "utm_campaign", lead: "lead" } as const;

interface CalPayload {
  uid?: unknown;
  startTime?: unknown;
  createdAt?: unknown;
  responses?: Record<string, { value?: unknown } | undefined>;
  metadata?: Record<string, unknown>;
  attendees?: Array<{ email?: unknown; phoneNumber?: unknown }>;
  organizer?: { email?: unknown };
  cancelledBy?: unknown;
  rescheduleUid?: unknown;
  rescheduledFromUid?: unknown;
}

const s = (v: unknown, max = 200) => (typeof v === "string" && v.trim() ? v.trim().slice(0, max) : "");

export interface ParsedBooking {
  event: BookingEvent;
  /** Old booking reference when this is a reschedule. */
  rescheduledFrom: string;
  /** true client cancelled, false homeowner, null unknown. */
  cancelledByClient: boolean | null;
}

/**
 * Cal.com payload to a BookingEvent. Raw email, phone and address are hashed here and dropped; the returned
 * object holds hashes only. Answers come from payload.responses (slugs in CAL_SLUGS), with payload.metadata
 * as a fallback for the ad marker. Returns null when there is no booking uid or start time.
 */
export function parseBooking(p: CalPayload, salt: string, hashing = false, now = new Date()): ParsedBooking | null {
  const ans = (slug: string) => s(p.responses?.[slug]?.value) || s(p.metadata?.[slug]);
  const uid = s(p.uid, 100);
  const visitAt = s(p.startTime, 40);
  if (!uid || !visitAt || Number.isNaN(new Date(visitAt).getTime())) return null;
  const attendee = p.attendees?.[0] ?? {};
  const postcode = ans(CAL_SLUGS.postcode).replace(/\D/g, "").slice(0, 4);
  // Hashing off (the default): the raw values are never read, and every hash is empty.
  const hashes: Hashes = hashing
    ? hashIdentity(salt, {
        email: attendee.email ?? p.responses?.email?.value,
        phone: attendee.phoneNumber ?? p.responses?.attendeePhoneNumber?.value ?? p.responses?.phone?.value,
        address: ans(CAL_SLUGS.address),
        postcode,
      })
    : { personHash: "", phoneHash: "", propertyHash: "" };
  const marker = [ans(CAL_SLUGS.utmSource), ans(CAL_SLUGS.utmMedium), ans(CAL_SLUGS.utmCampaign)].map((x) => x.toLowerCase().replace(/\s+/g, "-"));
  const source = marker.some(Boolean) ? marker.join("/").replace(/\/+$/, "") : "";
  const createdAt = s(p.createdAt, 40);
  const by = normaliseEmail(p.cancelledBy);
  const org = normaliseEmail(p.organizer?.email);
  return {
    event: {
      bookingRef: uid,
      bookedAt: createdAt && !Number.isNaN(new Date(createdAt).getTime()) ? new Date(createdAt).toISOString() : now.toISOString(),
      visitAt: new Date(visitAt).toISOString(),
      suburb: ans(CAL_SLUGS.suburb),
      postcode,
      source,
      trade: ans(CAL_SLUGS.service),
      hashes,
      leadgenId: /^[A-Za-z0-9_-]{1,64}$/.test(ans(CAL_SLUGS.lead)) ? ans(CAL_SLUGS.lead) : "",
    },
    rescheduledFrom: s(p.rescheduleUid, 100) || s(p.rescheduledFromUid, 100),
    cancelledByClient: by && org ? by === org : null,
  };
}

// ---------------------------------------------------------------- lead funnel (count page)

/** A lead answered within this many minutes counts toward the "answered quickly" share. */
export const FAST_REPLY_MINUTES = 5;

export interface Funnel {
  /** Meta leads received inside the window. */
  leads: number;
  /** Of those, first reply sent within FAST_REPLY_MINUTES of ReceivedAt. */
  answeredFast: number;
  /** answeredFast / leads as a whole percent, or null when there are no leads. */
  answeredFastPct: number | null;
  /** Counted visits. */
  booked: number;
  /** Counted visits with ShowedAt set. */
  showed: number;
}

const ms = (iso: string | undefined) => (iso ? new Date(iso).getTime() : NaN);

/** The four numbers on /count/<token>. Leads are filtered to the window by ReceivedAt; no StartDate means no window and no leads. */
export function funnel(leads: LeadRow[], visits: VisitRow[], c: ClientScope): Funnel {
  const lo = c.StartDate ? windowStart(c.StartDate).getTime() : NaN;
  const hi = c.StartDate ? windowEnd(c.StartDate, c.PausedDays ?? 0).getTime() : NaN;
  const inWin = leads.filter((l) => {
    const t = ms(l.ReceivedAt);
    return !Number.isNaN(t) && t >= lo && t < hi;
  });
  const fast = inWin.filter((l) => {
    const d = ms(l.FirstReplyAt) - ms(l.ReceivedAt);
    return !Number.isNaN(d) && d <= FAST_REPLY_MINUTES * 60_000;
  }).length;
  const counted = countedVisits(visits, c);
  return {
    leads: inWin.length,
    answeredFast: fast,
    answeredFastPct: inWin.length ? Math.round((fast / inWin.length) * 100) : null,
    booked: counted.length,
    showed: counted.filter((v) => !!v.ShowedAt).length,
  };
}
