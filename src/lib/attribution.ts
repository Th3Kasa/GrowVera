/**
 * First-touch attribution. A tiny first-party record (localStorage, 90 days)
 * of how a visitor first arrived: utm_* parameters, the referring page, the
 * landing path and a per-prospect code (`?c=K7Q2`, printed on letters and
 * given on calls). It is sent with the free-check form and stored on the
 * Leads row. No third-party script, no ad pixel, no cross-site tracking.
 *
 * The server never trusts what the browser sends: `cleanAttribution`
 * re-validates, strips control characters and length-limits every value.
 */

export const ATTRIBUTION_KEY = "gv_first_touch";
export const ATTRIBUTION_DAYS = 90;
const DAY_MS = 86_400_000;

export interface Attribution {
  code: string;
  utmSource: string;
  utmMedium: string;
  utmCampaign: string;
  utmTerm: string;
  utmContent: string;
  referrer: string;
  landingPath: string;
  firstSeenAt: string;
}

export const EMPTY_ATTRIBUTION: Attribution = {
  code: "",
  utmSource: "",
  utmMedium: "",
  utmCampaign: "",
  utmTerm: "",
  utmContent: "",
  referrer: "",
  landingPath: "",
  firstSeenAt: "",
};

const UTM_MAX = 100;
const REFERRER_MAX = 300;
const PATH_MAX = 200;

/** Printable text only, collapsed whitespace, length-limited. */
function text(value: unknown, max: number): string {
  if (typeof value !== "string") return "";
  return value.replace(/[\p{Cc}\p{Cf}\p{Zl}\p{Zp}]/gu, " ").replace(/\s+/g, " ").trim().slice(0, max);
}

/** A prospect code: 1-16 of A-Z, 0-9, hyphen, upper-cased. Anything else is dropped, not repaired. */
export function sanitiseCode(value: unknown): string {
  if (typeof value !== "string") return "";
  const v = value.trim().toUpperCase();
  return /^[A-Z0-9-]{1,16}$/.test(v) ? v : "";
}

/** Referrer as origin + path only (no query or fragment), http(s) only. */
function cleanReferrer(value: unknown): string {
  const raw = text(value, 2000);
  if (!raw) return "";
  try {
    const u = new URL(raw);
    if (u.protocol !== "http:" && u.protocol !== "https:") return "";
    return `${u.origin}${u.pathname}`.slice(0, REFERRER_MAX);
  } catch {
    return "";
  }
}

function cleanPath(value: unknown): string {
  const p = text(value, PATH_MAX);
  return p.startsWith("/") && !p.startsWith("//") ? p.split(/[?#]/)[0] : "";
}

function cleanTime(value: unknown, now: number): string {
  if (typeof value !== "string") return "";
  const t = Date.parse(value);
  if (Number.isNaN(t) || t > now + DAY_MS || t < now - 366 * DAY_MS) return "";
  return new Date(t).toISOString();
}

/** Re-validate attribution from an untrusted source (the request body or localStorage). */
export function cleanAttribution(raw: unknown, now = Date.now()): Attribution {
  const o = raw && typeof raw === "object" ? (raw as Record<string, unknown>) : {};
  return {
    code: sanitiseCode(o.code),
    utmSource: text(o.utmSource, UTM_MAX),
    utmMedium: text(o.utmMedium, UTM_MAX),
    utmCampaign: text(o.utmCampaign, UTM_MAX),
    utmTerm: text(o.utmTerm, UTM_MAX),
    utmContent: text(o.utmContent, UTM_MAX),
    referrer: cleanReferrer(o.referrer),
    landingPath: cleanPath(o.landingPath),
    firstSeenAt: cleanTime(o.firstSeenAt, now),
  };
}

/** The touch for this page view: query string, referrer and path. */
export function touchFromLocation(search: string, referrer: string, path: string, now = Date.now()): Attribution {
  const q = new URLSearchParams(search);
  return cleanAttribution(
    {
      code: q.get("c"),
      utmSource: q.get("utm_source"),
      utmMedium: q.get("utm_medium"),
      utmCampaign: q.get("utm_campaign"),
      utmTerm: q.get("utm_term"),
      utmContent: q.get("utm_content"),
      referrer,
      landingPath: path,
      firstSeenAt: new Date(now).toISOString(),
    },
    now,
  );
}

/** Referrer host, or "" for none or an own-site referrer. */
export function referrerHost(referrer: string, ownHosts: readonly string[] = ["growvera.com.au", "www.growvera.com.au", "localhost", "127.0.0.1"]): string {
  try {
    const host = new URL(referrer).hostname.toLowerCase();
    return ownHosts.includes(host) ? "" : host.replace(/^www\./, "");
  } catch {
    return "";
  }
}

/**
 * Lead `Source`, in this order:
 *  1. a prospect code whose channel is known: utm_medium "letter"/"mail"/"post"
 *     gives "Letter", "call"/"phone" gives "Call";
 *  2. utm_source;
 *  3. the referrer's host;
 *  4. "Direct".
 * A code with an unknown channel falls through to the rest of the list; the
 * code itself is always stored in `Code`.
 */
export function sourceFor(a: Attribution): string {
  const medium = a.utmMedium.toLowerCase();
  if (a.code && ["letter", "mail", "post"].includes(medium)) return "Letter";
  if (a.code && ["call", "phone"].includes(medium)) return "Call";
  return a.utmSource.slice(0, 50) || referrerHost(a.referrer).slice(0, 50) || "Direct";
}

type StorageLike = Pick<Storage, "getItem" | "setItem">;

/**
 * Record the first touch. A stored touch younger than 90 days is kept, except
 * that a prospect code is added if the stored touch has none (a letter
 * recipient who had already visited). Never throws: blocked storage means no
 * attribution, not a broken page.
 */
export function recordFirstTouch(storage: StorageLike, touch: Attribution, now = Date.now()): void {
  try {
    const stored = cleanAttribution(JSON.parse(storage.getItem(ATTRIBUTION_KEY) ?? "null"), now);
    const fresh = stored.firstSeenAt && now - Date.parse(stored.firstSeenAt) < ATTRIBUTION_DAYS * DAY_MS;
    if (!fresh) return storage.setItem(ATTRIBUTION_KEY, JSON.stringify(touch));
    if (!stored.code && touch.code) storage.setItem(ATTRIBUTION_KEY, JSON.stringify({ ...stored, code: touch.code }));
  } catch {
    /* storage unavailable */
  }
}

export function readFirstTouch(storage: StorageLike, now = Date.now()): Attribution {
  try {
    const a = cleanAttribution(JSON.parse(storage.getItem(ATTRIBUTION_KEY) ?? "null"), now);
    return a.firstSeenAt && now - Date.parse(a.firstSeenAt) < ATTRIBUTION_DAYS * DAY_MS ? a : EMPTY_ATTRIBUTION;
  } catch {
    return EMPTY_ATTRIBUTION;
  }
}

/** Leads row fields for an attribution. Empty values are left out. */
export function attributionFields(a: Attribution): Record<string, string> {
  const map: [string, string][] = [
    ["Code", a.code],
    ["UtmSource", a.utmSource],
    ["UtmMedium", a.utmMedium],
    ["UtmCampaign", a.utmCampaign],
    ["UtmTerm", a.utmTerm],
    ["UtmContent", a.utmContent],
    ["Referrer", a.referrer],
    ["LandingPath", a.landingPath],
    ["FirstSeenAt", a.firstSeenAt],
  ];
  return Object.fromEntries(map.filter(([, v]) => v));
}
