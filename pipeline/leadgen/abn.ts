/**
 * ABN Lookup client (ABR JSON service). Offline checks (checksum, qualifying
 * rule, throttle) plus one GET to AbnDetails. The caller passes the GUID and
 * an optional fetch; the GUID is never put into an error or a log line.
 */

export interface AbnDetails {
  abn: string;
  active: boolean;
  entityName: string;
  businessNames: string[];
  state: string;
  postcode: string;
  gst: boolean;
  entityType: string;
}

const ABR_ABN_DETAILS = "https://abr.business.gov.au/json/AbnDetails.aspx";
const WEIGHTS = [10, 1, 3, 5, 7, 9, 11, 13, 15, 17, 19];

/** ATO checksum: 11 digits, subtract 1 from the first digit, weighted sum divisible by 89. */
export function validAbn(abn: string): boolean {
  const digits = abn.replace(/ /g, "");
  if (!/^\d{11}$/.test(digits) || digits[0] === "0") return false;
  const d = digits.split("").map(Number);
  d[0] -= 1;
  return d.reduce((sum, n, i) => sum + n * WEIGHTS[i], 0) % 89 === 0;
}

/** Fetches one ABN. Null when the register does not have it; throws on any other error. */
export async function abnDetails(abn: string, o: { guid: string; fetchImpl?: typeof fetch }): Promise<AbnDetails | null> {
  if (!validAbn(abn)) throw new Error("ABN Lookup: invalid ABN");
  if (!o.guid || o.guid.trim() === "") throw new Error("ABN Lookup: GUID missing");
  const digits = abn.replace(/ /g, "");
  const url = `${ABR_ABN_DETAILS}?abn=${digits}&callback=cb&guid=${encodeURIComponent(o.guid)}`;
  const doFetch = o.fetchImpl ?? fetch;

  let res: Response;
  try {
    res = await doFetch(url, { signal: AbortSignal.timeout(30_000) });
  } catch {
    throw new Error("ABN Lookup: request failed");
  }
  if (!res.ok) throw new Error(`ABN Lookup: HTTP ${res.status}`);

  const m = /^cb\(([\s\S]*)\);?$/.exec((await res.text()).trim());
  let rec: Record<string, unknown>;
  try {
    if (!m) throw new Error("no wrapper");
    rec = JSON.parse(m[1]) as Record<string, unknown>;
  } catch {
    throw new Error("ABN Lookup: unexpected response");
  }

  const str = (v: unknown) => (typeof v === "string" ? v : "");
  const message = str(rec.Message).trim();
  if (message) {
    if (/not found|no records/i.test(message) && !/guid|registered party|authenticat/i.test(message)) return null; // a GUID problem is an error, never "no such ABN"
    throw new Error(`ABN Lookup: ${message.split(o.guid).join("[guid]")}`);
  }

  return {
    abn: digits,
    active: str(rec.AbnStatus) === "Active",
    entityName: str(rec.EntityName),
    businessNames: Array.isArray(rec.BusinessName) ? rec.BusinessName.filter((x): x is string => typeof x === "string") : [],
    state: str(rec.AddressState),
    postcode: str(rec.AddressPostcode),
    gst: str(rec.Gst).length > 0,
    entityType: str(rec.EntityTypeName),
  };
}

/** Whether a looked-up ABN can be used for outreach. Not found and cancelled both fail. */
export function abnQualifies(d: AbnDetails | null): { ok: boolean; reason: string } {
  if (!d) return { ok: false, reason: "ABN not found on the ABN Lookup register" };
  if (!d.active) return { ok: false, reason: "ABN is cancelled or not active" };
  return { ok: true, reason: `active ABN, entity type: ${d.entityType || "unknown"}` };
}

/** Runs fn so that calls start at least minGapMs apart. `last` is shared by the caller. */
export async function throttled<T>(
  fn: () => Promise<T>,
  last: { at: number },
  minGapMs = 1000,
  sleep: (ms: number) => Promise<void> = (ms) => new Promise((r) => setTimeout(r, ms)),
): Promise<T> {
  const start = Math.max(Date.now(), last.at + minGapMs);
  last.at = start;
  const wait = start - Date.now();
  if (wait > 0) await sleep(wait);
  return fn();
}
