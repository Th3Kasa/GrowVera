/**
 * Decide whether an answer named a prospect. Reuses the AEO recommendation
 * parser output (the ordered list of businesses an answer names) and its name
 * normaliser / loose matcher. Only a firm match counts as "named":
 *
 *   name    the normalised business name equals a name the answer lists
 *   domain  the answer's own text contains the prospect's website domain
 *
 * A loose token match (same tokens, different wording) is AMBIGUOUS: it is
 * flagged for the QA pass and is never counted as "named". A citation of the
 * prospect's website is recorded as "cited" but is not "named" either: the
 * assistant used the page, it did not name the business.
 */
import { domainOf, normalise, sameBusiness } from "../aeo/analyze";

export type MatchMethod = "name" | "domain";

export interface MatchResult {
  named: boolean;
  method: MatchMethod | null;
  ambiguous: boolean;
  ambiguousNames: string[];
  cited: boolean;
}

export interface MatchInput {
  business: string;
  website?: string;
  /** Normalised names of the OTHER prospects in the cell. */
  otherBusinesses?: string[];
}

/**
 * True when the text mentions the domain itself (optionally as a subdomain such
 * as www.), not as the tail of a longer name: "bestplumbing.com.au" must not
 * count as naming "plumbing.com.au".
 */
export function mentionsDomain(text: string, dom: string): boolean {
  const escaped = dom.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  return new RegExp(`(?<![a-z0-9-])${escaped}(?![a-z0-9-]|\\.[a-z0-9])`, "i").test(text);
}

export function matchProspect(p: MatchInput, answer: { text: string; citations: string[]; recommended: string[] }): MatchResult {
  const mine = normalise(p.business);
  const dom = domainOf(p.website);
  const ambiguousNames: string[] = [];
  let method: MatchMethod | null = null;

  for (const r of answer.recommended) {
    const n = normalise(r);
    if (mine && n === mine) {
      // Another prospect in the same cell with the identical normalised name makes this one unsafe to claim.
      if ((p.otherBusinesses ?? []).some((o) => normalise(o) === mine)) ambiguousNames.push(r);
      else method = "name";
    } else if (sameBusiness(r, p.business)) {
      ambiguousNames.push(r);
    }
  }
  if (!method && dom && dom.includes(".") && mentionsDomain(answer.text, dom) && ambiguousNames.length === 0) method = "domain";

  const cited = !!dom && answer.citations.some((c) => domainOf(c) === dom || domainOf(c).endsWith(`.${dom}`));
  const named = method !== null;
  return { named, method, ambiguous: !named && ambiguousNames.length > 0, ambiguousNames: [...new Set(ambiguousNames)], cited };
}
