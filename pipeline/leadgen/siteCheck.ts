/**
 * Own-site check for one listing (docs/growth/PLAN.md A3). The phone and
 * website come from Places and are used in memory only. The result holds
 * only our findings from the installer's site.
 */
import { defaultDeps, safeGet, type FetchDeps } from "./fetchSafe";
import {
  STATIC_HTML_LIMIT,
  detectSignals,
  extractIdentity,
  findTradeWord,
  visibleText,
} from "./signals";
import type { SiteCheck, Trade } from "./types";

export const SOCIAL_HOSTS = [
  "facebook.com",
  "fb.com",
  "instagram.com",
  "linktr.ee",
  "tiktok.com",
  "x.com",
  "twitter.com",
  "youtube.com",
  "linkedin.com",
  "yellowpages.com.au",
  "hipages.com.au",
  "oneflare.com.au",
  "business.site",
  "g.page",
] as const;

function parseLoose(raw: string): URL | undefined {
  const s = raw.trim();
  if (!s) return undefined;
  try {
    return new URL(/^[a-z][a-z0-9+.-]*:\/\//i.test(s) ? s : `https://${s}`);
  } catch {
    return undefined;
  }
}

function isSocialHost(host: string): boolean {
  return SOCIAL_HOSTS.some((h) => host === h || host.endsWith(`.${h}`));
}

/** The given URL first, then https/http crossed with www/no-www for the same host and path. */
export function urlVariants(url: string): string[] {
  const u = parseLoose(url);
  if (!u) return [];
  const host = u.hostname.toLowerCase();
  const bare = host.replace(/^www\./, "");
  const hosts = [host, host.startsWith("www.") ? bare : `www.${bare}`];
  const out = [u.toString()];
  for (const protocol of ["https:", "http:"]) {
    for (const h of hosts) {
      const v = new URL(u.toString());
      v.protocol = protocol;
      v.hostname = h;
      v.port = "";
      v.hash = "";
      out.push(v.toString());
    }
  }
  return [...new Set(out)];
}

const digitsOnly = (s: string) => s.replace(/\D/g, "");

/** True when the last 7 digits of the listing phone equal those of any phone on the site. */
export function phoneMatches(listingPhone: string | undefined, sitePhones: string[]): boolean {
  if (!listingPhone) return false;
  const want = digitsOnly(listingPhone);
  if (want.length < 7) return false;
  const tail = want.slice(-7);
  return sitePhones.some((p) => {
    const d = digitsOnly(p);
    return d.length >= 7 && d.slice(-7) === tail;
  });
}

export async function checkSite(
  input: { website?: string; phone?: string; trade: Trade },
  deps: FetchDeps = defaultDeps,
  now: () => Date = () => new Date(),
): Promise<SiteCheck> {
  const fetchedAt = now().toISOString();
  const website = input.website?.trim();

  if (!website) {
    return {
      fetchedAt,
      status: "none",
      reason: "No website listed on Google",
      identity: { phones: [] },
      signals: [],
      limits: [STATIC_HTML_LIMIT],
    };
  }

  const start = parseLoose(website);
  if (start && isSocialHost(start.hostname.toLowerCase())) {
    return {
      fetchedAt,
      status: "social",
      reason: "Listed link is a social or directory profile, not the business's own site",
      identity: { phones: [] },
      signals: [],
      limits: [STATIC_HTML_LIMIT],
    };
  }

  const variants = urlVariants(website);
  let loaded: { finalUrl: string; html: string } | undefined;
  for (const variant of variants) {
    try {
      const page = await safeGet(variant, deps);
      if (page.status < 400) {
        loaded = page;
        break;
      }
    } catch {
      // refused or failed: try the next variant
    }
  }

  if (!loaded) {
    return {
      fetchedAt,
      status: "unreachable",
      reason: `None of ${variants.length} URL variants loaded`,
      identity: { phones: [] },
      signals: [
        {
          id: "site_unreachable",
          // Scoring-only: a firewall, a bot block or a bad hour looks the same as a dead site.
          kind: "scoring",
          fetchedAt,
          detail: "The website listed on Google did not load when checked",
        },
      ],
      limits: [STATIC_HTML_LIMIT],
    };
  }

  // A listed site that redirects to a social or directory page is not an own site.
  const landed = parseLoose(loaded.finalUrl);
  if (landed && isSocialHost(landed.hostname.toLowerCase())) {
    return { fetchedAt, finalUrl: loaded.finalUrl, status: "social", reason: "Listed site redirects to a social or directory profile", identity: { phones: [] }, signals: [], limits: [STATIC_HTML_LIMIT] };
  }

  const identity = extractIdentity(loaded.html);
  const phoneOk = phoneMatches(input.phone, identity.phones);
  const word = findTradeWord(visibleText(loaded.html), input.trade);

  if (phoneOk || word) {
    const reason = [
      phoneOk ? "phone last 7 digits match" : undefined,
      word ? `trade word '${word}' found` : undefined,
    ]
      .filter(Boolean)
      .join("; ");
    return {
      fetchedAt,
      finalUrl: loaded.finalUrl,
      status: "own",
      reason,
      identity,
      signals: detectSignals(loaded.html, fetchedAt),
      limits: [STATIC_HTML_LIMIT],
    };
  }

  return {
    fetchedAt,
    finalUrl: loaded.finalUrl,
    status: "mismatch",
    reason: `Site shows no matching phone number and no '${input.trade}' trade word`,
    identity,
    signals: [
      {
        id: "site_mismatch",
        // Scoring-only: the site may simply belong to someone else; never quoted to them.
        kind: "scoring",
        fetchedAt,
        detail: "The website listed on Google does not show the business's phone number or its trade",
      },
    ],
    limits: [STATIC_HTML_LIMIT],
  };
}
