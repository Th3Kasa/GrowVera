/**
 * Hand-off from the homepage hero (business name, website, suburb, "online or
 * national" box) to the full free-check form at #check (components/LeadForm.tsx).
 * The industry pages use the same hero form and also pass the trade from a
 * hidden field; with no #check on those pages, the button goes to /#check.
 *
 * The hero does not post anything. With JavaScript it saves the three values in
 * sessionStorage and fires HERO_PREFILL_EVENT; without JavaScript it is a GET
 * form to /#check, so the values arrive as HERO_PARAMS in the query string.
 * LeadForm fills its own business, website and suburb inputs from either. The
 * /api/lead contract is unchanged: the visitor still adds trade, name, email,
 * the step-2 answers and the consent box at #check.
 */
export const HERO_PREFILL_KEY = "gv_hero_check";
export const HERO_PREFILL_EVENT = "gv:hero-prefill";
export const HERO_PARAMS = { business: "gv_business", website: "gv_website", suburb: "gv_suburb", online: "gv_online", trade: "gv_trade" } as const;

/** What the suburb field says for an online or national business (stored as the lead's Region). */
export const ONLINE_REGION = "Online or national (Australia-wide)";

export interface HeroPrefill {
  business: string;
  website: string;
  suburb: string;
  /** Set by the industry pages (app/ai-visibility/for/[slug]) from a hidden field, e.g. "Plumber". Empty from the homepage hero. */
  trade: string;
}

const clip = (v: unknown) => (typeof v === "string" ? v.trim().slice(0, 300) : "");

export function cleanPrefill(raw: Partial<Record<keyof HeroPrefill, unknown>> & { online?: unknown }): HeroPrefill | null {
  const online = raw.online === true || raw.online === "on" || raw.online === "1";
  const value = { business: clip(raw.business), website: clip(raw.website), suburb: online ? ONLINE_REGION : clip(raw.suburb), trade: clip(raw.trade) };
  // The trade alone (a hidden field) is not a hand-off: the visitor typed nothing.
  return value.business || value.website || value.suburb ? value : null;
}

export function prefillFromSearch(search: string): HeroPrefill | null {
  const q = new URLSearchParams(search);
  if (![...Object.values(HERO_PARAMS)].some((k) => q.has(k))) return null;
  return cleanPrefill({ business: q.get(HERO_PARAMS.business), website: q.get(HERO_PARAMS.website), suburb: q.get(HERO_PARAMS.suburb), online: q.get(HERO_PARAMS.online), trade: q.get(HERO_PARAMS.trade) });
}

export function readStoredPrefill(storage: Storage): HeroPrefill | null {
  try {
    const raw = storage.getItem(HERO_PREFILL_KEY);
    return raw ? cleanPrefill(JSON.parse(raw)) : null;
  } catch {
    return null;
  }
}
