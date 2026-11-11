import type { GbpFacts, SiteFacts } from "./types";
import { sameBusiness } from "./analyze";

/**
 * Technical and reputation checks that need no client logins: the Google
 * Business Profile (via Places API), the website's structured data and on-page
 * signals, AI-crawler access in robots.txt, and llms.txt.
 */

const UA = "Mozilla/5.0 (compatible; GrowVeraAudit/1.0; +https://growvera.com.au)";

/** Crawlers whose access decides whether AI assistants can read the site. */
export const AI_CRAWLERS = ["GPTBot", "OAI-SearchBot", "ChatGPT-User", "PerplexityBot", "ClaudeBot", "Google-Extended", "Applebot-Extended"];

const LOCAL_TYPES = /LocalBusiness|Contractor|Plumber|Electrician|HVACBusiness|Locksmith|HousePainter|RoofingContractor|AutoRepair|MovingCompany|ProfessionalService|RealEstateAgent|HomeAndConstructionBusiness|Store|Service$|Business$/;

async function get(url: string, ms = 15_000): Promise<{ ok: boolean; status: number; text: string; finalUrl: string }> {
  const ctrl = new AbortController();
  const t = setTimeout(() => ctrl.abort(), ms);
  try {
    const res = await fetch(url, { headers: { "User-Agent": UA, Accept: "text/html,*/*" }, redirect: "follow", signal: ctrl.signal });
    const text = await res.text();
    return { ok: res.ok, status: res.status, text: text.slice(0, 2_000_000), finalUrl: res.url || url };
  } catch {
    return { ok: false, status: 0, text: "", finalUrl: url };
  } finally {
    clearTimeout(t);
  }
}

function collectTypes(node: unknown, out: Set<string>) {
  if (Array.isArray(node)) return node.forEach((n) => collectTypes(n, out));
  if (!node || typeof node !== "object") return;
  const o = node as Record<string, unknown>;
  const t = o["@type"];
  if (typeof t === "string") out.add(t);
  if (Array.isArray(t)) t.forEach((x) => typeof x === "string" && out.add(x));
  for (const v of Object.values(o)) if (v && typeof v === "object") collectTypes(v, out);
}

/** robots.txt → is "/" allowed for each AI crawler? (Simplified group matching.) */
export function parseRobots(robots: string): Record<string, boolean> {
  const groups: { agents: string[]; rules: { allow: boolean; path: string }[] }[] = [];
  let cur: (typeof groups)[number] | null = null;
  let lastWasAgent = false;
  for (const rawLine of robots.split(/\r?\n/)) {
    const line = rawLine.replace(/#.*$/, "").trim();
    const m = line.match(/^([A-Za-z-]+)\s*:\s*(.*)$/);
    if (!m) continue;
    const key = m[1].toLowerCase();
    const val = m[2].trim();
    if (key === "user-agent") {
      if (!cur || !lastWasAgent) {
        cur = { agents: [], rules: [] };
        groups.push(cur);
      }
      cur.agents.push(val.toLowerCase());
      lastWasAgent = true;
    } else {
      lastWasAgent = false;
      if (cur && (key === "disallow" || key === "allow")) cur.rules.push({ allow: key === "allow", path: val });
    }
  }
  const result: Record<string, boolean> = {};
  for (const bot of AI_CRAWLERS) {
    const g = groups.find((x) => x.agents.includes(bot.toLowerCase())) ?? groups.find((x) => x.agents.includes("*"));
    if (!g) {
      result[bot] = true;
      continue;
    }
    const blocksRoot = g.rules.some((r) => !r.allow && r.path === "/");
    const allowsRoot = g.rules.some((r) => r.allow && r.path === "/");
    result[bot] = !blocksRoot || allowsRoot;
  }
  return result;
}

export async function checkSite(website: string | null | undefined, suburb: string, trade: string, phone?: string): Promise<SiteFacts> {
  const empty: SiteFacts = {
    reachable: false,
    https: false,
    schemaTypes: [],
    hasLocalBusinessSchema: false,
    hasFaq: false,
    mentionsSuburb: false,
    mentionsTrade: false,
    phoneOnPage: false,
    llmsTxt: false,
    aiCrawlers: {},
  };
  if (!website) return empty;
  const url = website.startsWith("http") ? website : `https://${website}`;
  const page = await get(url);
  if (!page.ok) return { ...empty, url };

  const html = page.text;
  const origin = new URL(page.finalUrl).origin;
  const types = new Set<string>();
  for (const m of html.matchAll(/<script[^>]+application\/ld\+json[^>]*>([\s\S]*?)<\/script>/gi)) {
    try {
      collectTypes(JSON.parse(m[1].trim()), types);
    } catch {
      /* malformed JSON-LD counts as missing */
    }
  }
  const visible = html.replace(/<script[\s\S]*?<\/script>|<style[\s\S]*?<\/style>/gi, " ").replace(/<[^>]+>/g, " ").toLowerCase();
  const sub = suburb.replace(/\s+(NSW|VIC|QLD|WA|SA|TAS|ACT|NT)\b.*$/i, "").trim().toLowerCase();
  const digits = (phone ?? "").replace(/\D/g, "").replace(/^61/, "0");

  const [robots, llms] = await Promise.all([get(`${origin}/robots.txt`, 8000), get(`${origin}/llms.txt`, 8000)]);

  return {
    url: page.finalUrl,
    reachable: true,
    https: page.finalUrl.startsWith("https://"),
    title: html.match(/<title[^>]*>([\s\S]*?)<\/title>/i)?.[1]?.trim().slice(0, 200),
    metaDescription: html.match(/<meta[^>]+name=["']description["'][^>]+content=["']([^"']*)["']/i)?.[1]?.slice(0, 300),
    schemaTypes: [...types],
    hasLocalBusinessSchema: [...types].some((t) => LOCAL_TYPES.test(t)),
    hasFaq: types.has("FAQPage") || /frequently asked|\bfaqs?\b/i.test(visible),
    mentionsSuburb: !!sub && visible.includes(sub),
    mentionsTrade: visible.includes(trade.toLowerCase().replace(/s$/, "")),
    phoneOnPage: digits.length >= 8 && visible.replace(/\D/g, "").includes(digits.slice(-8)),
    llmsTxt: llms.ok && llms.text.length > 20 && !/<html/i.test(llms.text.slice(0, 500)),
    aiCrawlers: robots.ok ? parseRobots(robots.text) : Object.fromEntries(AI_CRAWLERS.map((b) => [b, true])),
  };
}

/** Google Business Profile facts via Places API (New). Empty when no key. */
export async function lookupPlace(name: string, suburb: string): Promise<GbpFacts> {
  const key = process.env.GOOGLE_PLACES_API_KEY;
  if (!key) return { found: false };
  try {
    const res = await fetch("https://places.googleapis.com/v1/places:searchText", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "X-Goog-Api-Key": key,
        "X-Goog-FieldMask": "places.displayName,places.rating,places.userRatingCount,places.regularOpeningHours,places.websiteUri,places.nationalPhoneNumber",
      },
      body: JSON.stringify({ textQuery: `${name} ${suburb}`, maxResultCount: 3, regionCode: "AU" }),
    });
    if (!res.ok) return { found: false };
    const data = (await res.json()) as {
      places?: {
        displayName?: { text?: string };
        rating?: number;
        userRatingCount?: number;
        regularOpeningHours?: unknown;
        websiteUri?: string;
        nationalPhoneNumber?: string;
      }[];
    };
    const p = (data.places ?? []).find((x) => sameBusiness(x.displayName?.text ?? "", name));
    if (!p) return { found: false };
    return {
      found: true,
      name: p.displayName?.text,
      rating: p.rating,
      reviews: p.userRatingCount,
      hasHours: !!p.regularOpeningHours,
      website: p.websiteUri,
      phone: p.nationalPhoneNumber,
    };
  } catch {
    return { found: false };
  }
}
