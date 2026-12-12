/**
 * One cheap Airtable call that tells the pipeline, loudly, whether Airtable
 * will accept it. src/lib/airtable.ts swallows non-OK responses and returns [], so
 * without this check a refused key or an exhausted monthly cap looks like an
 * empty CRM. run.ts calls this before anything else reads Airtable.
 *
 * Never prints the API key. Error bodies are included only for 429 and are
 * truncated.
 */
import { AIRTABLE, isConfigured } from "../src/lib/airtable";

export type ProbeFailureKind =
  | "missing_keys"
  | "unauthorized"
  | "forbidden"
  | "not_found"
  | "rate_or_cap"
  | "network"
  | "other";

export type ProbeResult =
  | { ok: true }
  | { ok: false; kind: ProbeFailureKind; status?: number; message: string };

const BILLING_LIMIT = "PUBLIC_API_BILLING_LIMIT_EXCEEDED";
const CAP_TEXT = "the workspace has used its monthly API call allowance (Free plan: 1,000 calls a month)";

async function bodyText(res: Response): Promise<string> {
  try {
    return (await res.text()).slice(0, 300);
  } catch {
    return "";
  }
}

/** Probe Airtable with ONE GET on the Settings table. */
export async function probeAirtable(fetchImpl: typeof fetch = fetch): Promise<ProbeResult> {
  if (!isConfigured()) {
    return { ok: false, kind: "missing_keys", message: "AIRTABLE_API_KEY or AIRTABLE_BASE_ID is not set." };
  }

  const table = encodeURIComponent(AIRTABLE.tables.settings());
  const url = `https://api.airtable.com/v0/${AIRTABLE.baseId()}/${table}?maxRecords=1&pageSize=1`;

  let res: Response;
  try {
    res = await fetchImpl(url, { headers: { Authorization: `Bearer ${AIRTABLE.apiKey()}` } });
  } catch (err) {
    return { ok: false, kind: "network", message: `could not reach api.airtable.com: ${(err as Error).message}` };
  }

  if (res.ok) return { ok: true };

  const status = res.status;
  if (status === 401) {
    return { ok: false, kind: "unauthorized", status, message: "Airtable returned 401: the API key/token is invalid or revoked." };
  }
  if (status === 403) {
    const body = await bodyText(res);
    if (body.includes(BILLING_LIMIT)) {
      return { ok: false, kind: "rate_or_cap", status, message: `Airtable returned 403: ${CAP_TEXT}.` };
    }
    return {
      ok: false,
      kind: "forbidden",
      status,
      message: "Airtable returned 403: the token lacks scope on this base (needs data.records:read and schema.bases:read).",
    };
  }
  if (status === 404) {
    return {
      ok: false,
      kind: "not_found",
      status,
      message: "Airtable returned 404: the base id (AIRTABLE_BASE_ID) or the Settings table name is wrong.",
    };
  }
  if (status === 429) {
    const body = await bodyText(res);
    return {
      ok: false,
      kind: "rate_or_cap",
      status,
      message: `Airtable returned 429: rate limited or over the monthly cap.${body ? ` Response: ${body}` : ""}`,
    };
  }
  return { ok: false, kind: "other", status, message: `Airtable returned ${status}.` };
}

const CHECKLIST = [
  "Owner checklist:",
  "1. Airtable → workspace → Billing: check the plan and the API call usage this month.",
  "2. Airtable → Builder hub → Personal access tokens: check the token exists, has data.records:read/write and schema.bases:read on this base, and matches the AIRTABLE_API_KEY GitHub secret.",
  "3. Fix, then GitHub → Actions → Lead Engine → Enable workflow (only the owner can). See docs/growth/lead-engine-diagnosis.md.",
];

/** Multi-line message for the console. Ends with the owner checklist on failure. */
export function probeMessage(r: ProbeResult): string {
  if (r.ok) return "Airtable probe: ok";
  const head = `Airtable probe failed (${r.kind}${r.status ? `, HTTP ${r.status}` : ""}). The pipeline stopped before any work.`;
  return [head, r.message, "", ...CHECKLIST].join("\n");
}
