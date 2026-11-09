import { MODELS, hasLLM } from "../config";
import { complete, extractJson } from "../llm";

/**
 * Turn a free-text AI answer into an ordered list of recommended businesses,
 * then decide whether (and where) the client appears. A cheap model does the
 * extraction when one is configured; a list/bold heuristic is the fallback.
 */

const STOP = new Set(["pty", "ltd", "the", "and", "co", "group", "services", "service", "au", "com", "sydney", "nsw"]);

export function normalise(name: string): string {
  return name
    .toLowerCase()
    .replace(/&/g, " and ")
    .replace(/[^a-z0-9\s]/g, " ")
    .split(/\s+/)
    .filter((w) => w && !STOP.has(w))
    .join(" ");
}

export function domainOf(url?: string | null): string {
  if (!url) return "";
  try {
    return new URL(url.startsWith("http") ? url : `https://${url}`).hostname.toLowerCase().replace(/^www\./, "");
  } catch {
    return "";
  }
}

/**
 * Loose match on whole tokens: one name's meaningful tokens (3+ chars) are all
 * in the other's, or they share 2+ meaningful tokens. Substring matching is
 * deliberately avoided ("A Co" must not match "Cronulla Rapid Plumbing").
 */
const GENERIC = new Set(["plumbing", "plumber", "plumbers", "electrical", "electrician", "electricians", "roofing", "building", "builders", "builder", "landscaping", "landscapes", "cleaning", "cleaners", "painting", "painters", "solar", "mechanical", "mechanics", "auto", "locksmith", "locksmiths", "air", "conditioning", "aircon", "hvac", "realty", "real", "estate", "property", "trades", "local", "pro", "pros", "gas", "drains"]);

export function sameBusiness(a: string, b: string): boolean {
  // Generic trade words never count on their own: "Sydney Plumbing" ≠ "Cronulla Rapid Plumbing".
  const tok = (s: string) => normalise(s).split(" ").filter((w) => w.length > 2 && !GENERIC.has(w));
  const x = tok(a);
  const y = tok(b);
  if (!x.length || !y.length) return false;
  const xs = new Set(x);
  const ys = new Set(y);
  if (x.every((w) => ys.has(w)) || y.every((w) => xs.has(w))) return true;
  return y.filter((w) => xs.has(w)).length >= 2;
}

function heuristicList(text: string): string[] {
  const out: string[] = [];
  for (const line of text.split("\n")) {
    const m = line.match(/^\s*(?:\d+[.)]|[-*•])\s+(.+)$/);
    if (!m) continue;
    const bold = m[1].match(/\*\*(.+?)\*\*/);
    let name = (bold ? bold[1] : m[1]).split(/\s[–—-]\s|:|\(|,/)[0];
    name = name.replace(/[*_`[\]]/g, "").trim();
    if (name.length >= 3 && name.length <= 80) out.push(name);
  }
  if (out.length === 0) {
    for (const m of text.matchAll(/\*\*(.+?)\*\*/g)) {
      const name = m[1].replace(/[:.]$/, "").trim();
      if (name.length >= 3 && name.length <= 80) out.push(name);
    }
  }
  return [...new Set(out)].slice(0, 10);
}

export async function extractRecommended(text: string): Promise<string[]> {
  if (!text.trim()) return [];
  if (hasLLM()) {
    try {
      const raw = await complete({
        model: MODELS.cheap,
        system:
          'Extract the businesses this answer recommends or names as options, in the order they appear. Return ONLY JSON: {"businesses": ["Name", ...]}. Business names only. No directories (e.g. hipages, Yelp), no generic advice. Empty list if none.',
        prompt: text.slice(0, 6000),
        maxTokens: 300,
        cacheSystem: true,
      });
      const parsed = extractJson<{ businesses?: unknown }>(raw);
      if (parsed && Array.isArray(parsed.businesses)) {
        return parsed.businesses.filter((b): b is string => typeof b === "string" && b.trim().length > 1).slice(0, 10);
      }
    } catch (err) {
      console.warn(`  [aeo] extraction fell back to heuristic: ${(err as Error).message}`);
    }
  }
  return heuristicList(text);
}

export function locateSubject(
  subjectName: string,
  website: string | null | undefined,
  text: string,
  citations: string[],
  recommended: string[],
): { mentioned: boolean; position: number | null } {
  const idx = recommended.findIndex((r) => sameBusiness(r, subjectName));
  if (idx >= 0) return { mentioned: true, position: idx + 1 };
  const dom = domainOf(website);
  const inText = normalise(text).includes(normalise(subjectName)) && normalise(subjectName).length > 3;
  const inCites = !!dom && citations.some((c) => domainOf(c) === dom || domainOf(c).endsWith(`.${dom}`));
  const inTextDomain = !!dom && text.toLowerCase().includes(dom);
  return { mentioned: inText || inCites || inTextDomain, position: null };
}
