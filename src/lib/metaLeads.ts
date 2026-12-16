/**
 * Meta lead helpers for the Founding Offer booking layer: webhook verification, the Graph lead fetch,
 * the instant-reply copy, the SMS provider seam and the Conversions API "booked" event.
 *
 * Privacy (decision A): a homeowner's name, email, phone or address is never stored, logged or put in AgentLog.
 * The contact is fetched from the Graph API by leadgen_id at send time, used in memory and dropped. Nothing here
 * logs a URL (it carries an access token) or a Graph response body. Every send path is behind a flag that is off by default.
 */
import { createHmac, timingSafeEqual } from "node:crypto";
import { SITE } from "./site";

export const flagOn = (name: string): boolean => process.env[name] === "1";
export const graphVersion = (): string => (process.env.META_GRAPH_VERSION || "v21.0").trim();
const GRAPH = "https://graph.facebook.com";
const TIMEOUT_MS = 8000;

const safeEqual = (a: string, b: string): boolean => {
  const x = Buffer.from(a);
  const y = Buffer.from(b);
  return x.length === y.length && timingSafeEqual(x, y);
};

/** GET handshake: the challenge to echo, or null when the mode or token is wrong (or META_VERIFY_TOKEN is unset). */
export function verifyChallenge(params: URLSearchParams): string | null {
  const expected = process.env.META_VERIFY_TOKEN;
  if (!expected || params.get("hub.mode") !== "subscribe") return null;
  const got = params.get("hub.verify_token") ?? "";
  const challenge = params.get("hub.challenge");
  return challenge !== null && safeEqual(got, expected) ? challenge : null;
}

/** X-Hub-Signature-256 is "sha256=" + HMAC-SHA256 hex of the raw body keyed with the app secret. Timing-safe. */
export function verifyMetaSignature(raw: string, header: string | null | undefined, appSecret: string): boolean {
  if (!header || !appSecret) return false;
  const m = /^sha256=([0-9a-fA-F]{64})$/.exec(header.trim());
  if (!m) return false;
  return safeEqual(createHmac("sha256", appSecret).update(raw).digest("hex"), m[1].toLowerCase());
}

export interface LeadgenChange {
  leadgenId: string;
  pageId: string;
  /** ISO time from Meta's created_time, or "" when absent or implausible. */
  createdAt: string;
}

/** Every leadgen change in a webhook body. Ignores other fields and malformed entries. */
export function parseLeadgenChanges(body: unknown, now = new Date()): LeadgenChange[] {
  const out: LeadgenChange[] = [];
  const entries = (body as { entry?: unknown })?.entry;
  if (!Array.isArray(entries)) return out;
  for (const e of entries as { id?: unknown; changes?: unknown }[]) {
    if (!Array.isArray(e?.changes)) continue;
    for (const ch of e.changes as { field?: unknown; value?: { leadgen_id?: unknown; page_id?: unknown; created_time?: unknown } }[]) {
      if (ch?.field !== "leadgen") continue;
      const leadgenId = String(ch.value?.leadgen_id ?? "");
      const pageId = String(ch.value?.page_id ?? e.id ?? "");
      if (!/^\d{1,40}$/.test(leadgenId) || !/^\d{1,40}$/.test(pageId)) continue;
      const secs = Number(ch.value?.created_time);
      const t = secs > 0 ? secs * 1000 : NaN;
      out.push({ leadgenId, pageId, createdAt: t && t <= now.getTime() + 60_000 ? new Date(t).toISOString() : "" });
    }
  }
  return out;
}

/** What the instant reply needs from a lead. Held in memory only; never log or store it. */
export interface LeadContact {
  email: string;
  phone: string;
}

/** GET /<ver>/<leadgen_id>?access_token=<system user token>. Returns email and phone from field_data, or null on any failure. */
export async function fetchLeadContact(leadgenId: string): Promise<LeadContact | null> {
  const token = process.env.META_SYSTEM_USER_TOKEN;
  if (!token || !/^\d{1,40}$/.test(leadgenId)) return null;
  try {
    const res = await fetch(`${GRAPH}/${graphVersion()}/${leadgenId}?access_token=${encodeURIComponent(token)}`, { signal: AbortSignal.timeout(TIMEOUT_MS) });
    if (!res.ok) {
      console.error(`[founding-meta] lead fetch failed: HTTP ${res.status}`);
      return null;
    }
    const data = (await res.json()) as { field_data?: { name?: unknown; values?: unknown }[] };
    const pick = (re: RegExp) => {
      const f = (data.field_data ?? []).find((x) => re.test(String(x?.name ?? "")));
      return Array.isArray(f?.values) && typeof f.values[0] === "string" ? f.values[0].trim() : "";
    };
    return { email: pick(/^email$/i), phone: pick(/^(phone_number|phone)$/i) };
  } catch (err) {
    console.error(`[founding-meta] lead fetch error: ${(err as Error).name}`);
    return null;
  }
}

// ---------------------------------------------------------------- copy

/** The booking link with the lead id and the ad marker the count rules read. Null when the client has no valid https booking URL. */
export function bookingLink(bookingUrl: string | undefined, leadgenId: string): string | null {
  try {
    const u = new URL(bookingUrl ?? "");
    if (u.protocol !== "https:") return null;
    u.searchParams.set("lead", leadgenId);
    u.searchParams.set("utm_source", "facebook");
    u.searchParams.set("utm_medium", "paid-social");
    return u.toString();
  } catch {
    return null;
  }
}

/** The one instant-reply email. No homeowner name, no promise, identifies the installer and who sent it. Must pass findBannedClaims. */
export function instantReplyEmail(installer: string, link: string): { subject: string; text: string } {
  return {
    subject: `Book your quote visit with ${installer}`,
    text: [
      "Hello,",
      "",
      `Thanks for your enquiry with ${installer} on Facebook or Instagram. You can choose a time for a quote visit here:`,
      "",
      link,
      "",
      "If you would rather talk it through first, reply to this email.",
      "",
      installer,
      "",
      "--",
      `You are getting this one email because you sent an enquiry through a ${installer} ad. Reply and say so if you do not want any more.`,
      `Sent for ${installer} by GrowVera, Sydney. ABN ${SITE.abn}.`,
    ].join("\n"),
  };
}

export function instantReplySms(installer: string, link: string): string {
  return `${installer}: thanks for your enquiry. Choose a time for a quote visit: ${link} Reply STOP to opt out.`;
}

// ---------------------------------------------------------------- SMS provider seam

/** A real provider is an owner decision (docs/delivery/founding-offer-system.md section 9). None is picked here. */
export interface SmsProvider {
  send(to: string, text: string, leadKey: string): Promise<{ ok: boolean; reason?: string }>;
}

/** Logs a dry run only: the lead key and the length, never the number or the text. */
export const NullProvider: SmsProvider = {
  async send(_to, text, leadKey) {
    console.log(`[founding-sms] dry run, no SMS provider chosen: lead=${leadKey} chars=${text.length}`);
    return { ok: false, reason: "dry run (no SMS provider)" };
  },
};
let provider: SmsProvider = NullProvider;
export const smsProvider = (): SmsProvider => provider;
/** Tests only; production has no provider to set. */
export const setSmsProviderForTests = (p: SmsProvider | null): void => {
  provider = p ?? NullProvider;
};

// ---------------------------------------------------------------- Conversions API (CRM "booked" event)

export interface BookedPayload {
  data: { event_name: "booked"; event_time: number; action_source: "system_generated"; custom_data: { event_source: "crm"; lead_event_source: "GrowVera" }; user_data: { lead_id: string } }[];
}

export function bookedPayload(leadgenId: string, at: Date): BookedPayload {
  return {
    data: [
      {
        event_name: "booked",
        event_time: Math.floor(at.getTime() / 1000),
        action_source: "system_generated",
        custom_data: { event_source: "crm", lead_event_source: "GrowVera" },
        user_data: { lead_id: leadgenId },
      },
    ],
  };
}

export type CapiOutcome = "sent" | "dry_run" | "skipped" | "failed";

/**
 * Tell Meta a lead booked. Flag FOUNDING_CAPI=1 sends; off, or FOUNDING_CAPI_DRY_RUN=1, only logs the payload
 * (lead_id is fine to log; no personal data is in it). Never throws: a failure must not break the webhook answer.
 */
export async function sendBookedEvent(datasetId: string, leadgenId: string, at: Date): Promise<CapiOutcome> {
  const payload = bookedPayload(leadgenId, at);
  try {
    if (!flagOn("FOUNDING_CAPI") || flagOn("FOUNDING_CAPI_DRY_RUN")) {
      console.log(`[founding-capi] dry run: ${JSON.stringify({ datasetId, ...payload })}`);
      return "dry_run";
    }
    const token = process.env.META_CAPI_TOKEN;
    if (!datasetId || !token) {
      console.error("[founding-capi] not sent: no dataset id on the client or META_CAPI_TOKEN unset");
      return "skipped";
    }
    const res = await fetch(`${GRAPH}/${graphVersion()}/${encodeURIComponent(datasetId)}/events?access_token=${encodeURIComponent(token)}`, {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify(payload),
      signal: AbortSignal.timeout(TIMEOUT_MS),
    });
    if (!res.ok) {
      console.error(`[founding-capi] failed: HTTP ${res.status}`);
      return "failed";
    }
    return "sent";
  } catch (err) {
    console.error(`[founding-capi] error: ${(err as Error).name}`);
    return "failed";
  }
}
