import { freeCheckLive } from "./freeCheck";
import type { Metadata } from "next";
import { formatAudWords, getOffer, paidAuditEnabled } from "./tiers";
import { INDUSTRIES } from "./landing/industries";
import { BLOG_POSTS, HAS_APPROVED_POST } from "./blog";

/**
 * Canonical origin for metadata, sitemap, robots and JSON-LD.
 *
 * https://www.growvera.com.au is the live preferred host (owner-confirmed).
 * The apex → www redirect lives outside this repo: a permanent Cloudflare
 * Redirect Rule (301, docs/hosting/cloudflare-cutover.md §5). Do not "fix" it in code. An env value of either host still
 * resolves here so a stale apex default cannot publish the wrong canonical.
 */
export const CANONICAL_HOST = "www.growvera.com.au";

export function canonicalOrigin(raw: string | undefined = process.env.NEXT_PUBLIC_SITE_URL): string {
  if (!raw) return `https://${CANONICAL_HOST}`;
  try {
    const url = new URL(raw);
    if (url.hostname === CANONICAL_HOST || url.hostname === "growvera.com.au") {
      return `https://${CANONICAL_HOST}`;
    }
    return url.origin;
  } catch {
    return `https://${CANONICAL_HOST}`;
  }
}

export const SITE_URL = canonicalOrigin();

/** Site meta description. Names the full-audit price only while it is on sale. */
export function siteDescription(paidAudit: boolean = paidAuditEnabled()): string {
  const base = "Facebook and Instagram ads for Australian solar and HVAC businesses: 10 booked quote visits in 60 days, no fee until we hit 10.";
  return paidAudit ? `${base} Full audit ${formatAudWords(getOffer("audit")!.price)}.` : base;
}

/**
 * Public identity is the trading name and ABN only (owner decision on PR #23).
 * The ABN Lookup entity name is not published. No street address.
 */
export const LEGAL_IDENTITY = {
  tradingName: "GrowVera",
  entityTypeLabel: "Sole trader",
  abn: "50 329 139 726",
  gstRegistered: false,
} as const;

/** Google Business Profile service areas besides Greater Sydney (keep in step with docs/growth/gbp-edit-list.md). */
export const GBP_SERVICE_AREAS = ["Liverpool", "Fairfield", "Parramatta", "Blacktown", "Penrith", "Campbelltown", "Camden", "Sutherland Shire", "The Hills", "Central Coast", "Wollongong"] as const;

export const PUBLIC_IDENTITY_LINE = `${LEGAL_IDENTITY.tradingName}, ABN ${LEGAL_IDENTITY.abn}`;

export const SITE = {
  name: "GrowVera",
  /** Public address already used on this branch. SMTP may override via NOTIFY_TO. */
  email: "help@growvera.com.au",
  /** Public business line, inbound only, forwards to the owner; never a personal mobile. */
  phone: "02 8776 6399",
  phoneHref: "tel:+61287766399",
  abn: LEGAL_IDENTITY.abn,
  title: "10 Booked Quote Visits for Solar & HVAC Installers",
  /** Cal.com booking page for a call with the founder. Prefilled by src/lib/qualify.ts bookingLink(), embedded on /book after a click. */
  bookingUrl: "https://cal.com/growvera/book-audit",
  /** The on-site booking page every "talk to Basem" link points to. */
  bookPath: "/book",
  /** The founder's first name, as on "Book a call with …" (owner decision, 12 Nov 2026). */
  founderFirstName: "Basem",
  get description(): string {
    return siteDescription();
  },
} as const;

/**
 * Which deployment this is: DEPLOY_ENV (host-neutral, set on the Cloudflare
 * Worker and at build time). Unset = production-like.
 */
export function deployEnv(): string | undefined {
  return process.env.DEPLOY_ENV || undefined;
}

/**
 * Indexing for public pages.
 * Preview deployments are noindex. Production, development and local builds
 * stay indexable. Never key this off the request host: www must not be noindexed.
 * Prerendered pages read this at BUILD time, so a preview build must also be
 * built with DEPLOY_ENV=preview.
 * Returned from each public page, not the root layout, so the not-found
 * route does not also emit "index, follow" beside Next's noindex tag.
 */
export function publicRobots(env: string | undefined = deployEnv()): Metadata["robots"] {
  if (env === "preview") return { index: false, follow: false };
  return { index: true, follow: true };
}

export function absoluteUrl(path: string): string {
  if (path === "/" || path === "") return `${SITE_URL}/`;
  return `${SITE_URL}${path.startsWith("/") ? path : `/${path}`}`;
}

/**
 * Last real content change per indexable route (ISO YYYY-MM-DD), used as the sitemap lastmod.
 * Bump a page's date when its visible content changes. A route in INDEXABLE_ROUTES without an entry fails seo:check.
 */
/**
 * The one serviceType for every Service node: the site-wide Service below, each service page and the paid-plan
 * Services in src/lib/plans.ts. scripts/pricing-check.ts asserts they match.
 */
export const SERVICE_TYPE = "Enquiry conversion and local search for installers";

/**
 * The six service pages and the hub (src/lib/services.ts is the source for their copy). Paths are written out here, not
 * imported, because services.ts imports plans.ts, which imports this file. scripts/pricing-check.ts asserts they match SERVICE_PATHS.
 */
export const SERVICE_ROUTES = [
  "/services",
  "/services/lead-generation-system",
  "/services/google-meta-ads",
  "/services/ai-follow-up-crm",
  "/services/seo-aeo-geo",
  "/services/website-landing-pages",
  "/services/job-booking-system",
] as const;

export const ROUTE_LASTMOD: Record<string, string> = {
  "/": "2026-12-13",
  "/audit": "2026-12-13",
  "/services": "2026-12-18",
  "/services/lead-generation-system": "2026-12-18",
  "/services/google-meta-ads": "2026-12-18",
  "/services/ai-follow-up-crm": "2026-12-18",
  "/services/seo-aeo-geo": "2026-12-18",
  "/services/website-landing-pages": "2026-12-18",
  "/services/job-booking-system": "2026-12-18",
  "/how-we-check": "2026-12-13",
  "/about": "2026-12-13",
  "/seo-vs-ai-search": "2026-12-13",
  "/privacy": "2026-12-17",
  "/terms": "2026-12-12",
  "/disclaimer": "2026-12-12",
  "/hvac": "2026-12-13",
  "/solar-and-battery": "2026-12-13",
  "/battery-rebate-2027-installers": "2026-12-13",
  "/missed-calls": "2026-12-13",
  "/leads-going-cold": "2026-12-13",
  "/google-reviews-for-installers": "2026-12-13",
  "/shared-vs-exclusive-solar-leads": "2026-12-13",
  "/installer-marketing-cost-australia": "2026-12-16",
  "/cost-per-booked-quote-visit": "2026-12-16",
  "/facebook-ads-for-solar-installers": "2026-12-16",
  // /blog is in the sitemap only once a post is approved; its lastmod is the newest approved post.
  ...(HAS_APPROVED_POST ? { "/blog": BLOG_POSTS.filter((post) => post.approved).map((post) => post.updated).sort().reverse()[0] } : {}),
  // Approved blog posts: lastmod is the post's own updated date.
  ...Object.fromEntries(BLOG_POSTS.filter((post) => post.approved).map((post) => [post.href, post.updated])),
};

/**
 * Guide pages (WS5, append-only). An entry joins the sitemap only once approved: true.
 * Until then its page must set robots index: false (scripts/seo-check.ts). Each approved
 * guide also needs a ROUTE_LASTMOD entry.
 */
export const GUIDE_ROUTES: { path: string; approved: boolean }[] = [
  { path: "/battery-rebate-2027-installers", approved: true },
  { path: "/shared-vs-exclusive-solar-leads", approved: true },
  { path: "/leads-going-cold", approved: true },
  { path: "/missed-calls", approved: true },
  { path: "/google-reviews-for-installers", approved: true },
  { path: "/installer-marketing-cost-australia", approved: true },
  { path: "/cost-per-booked-quote-visit", approved: true },
  { path: "/facebook-ads-for-solar-installers", approved: true },
];

export const INDEXABLE_ROUTES = [
  { path: "/", changeFrequency: "weekly", priority: 1 },
  { path: "/audit", changeFrequency: "weekly", priority: 0.9 },
  { path: "/services", changeFrequency: "monthly", priority: 0.9 },
  ...SERVICE_ROUTES.filter((path) => path !== "/services").map((path) => ({ path, changeFrequency: "monthly" as const, priority: 0.8 })),
  { path: "/how-we-check", changeFrequency: "monthly", priority: 0.6 },
  { path: "/about", changeFrequency: "monthly", priority: 0.6 },
  { path: "/seo-vs-ai-search", changeFrequency: "monthly", priority: 0.5 },
  { path: "/privacy", changeFrequency: "yearly", priority: 0.2 },
  { path: "/terms", changeFrequency: "yearly", priority: 0.2 },
  { path: "/disclaimer", changeFrequency: "yearly", priority: 0.2 },
  // Industry pages: one static route per installer (src/lib/landing/industries.ts).
  ...INDUSTRIES.map((industry) => ({ path: industry.path, changeFrequency: "monthly" as const, priority: 0.6 })),
  ...(HAS_APPROVED_POST ? [{ path: "/blog", changeFrequency: "weekly" as const, priority: 0.7 }] : []),
  // Approved blog posts (src/lib/blog.ts, approved: true).
  ...BLOG_POSTS.filter((post) => post.approved).map((post) => ({ path: post.href, changeFrequency: "monthly" as const, priority: 0.5 })),
  // Approved guide pages (WS5).
  ...GUIDE_ROUTES.filter((guide) => guide.approved).map((guide) => ({ path: guide.path, changeFrequency: "monthly" as const, priority: 0.5 })),
] as const;

export function pageMetadata(opts: {
  path: string;
  title?: string;
  description: string;
  deployEnv?: string;
}): Metadata {
  const path = opts.path === "/" ? "/" : opts.path;
  const heading = opts.title ?? SITE.title;
  const robots = publicRobots(opts.deployEnv);
  const image = {
    url: "/opengraph-image",
    width: 1200,
    height: 630,
    alt: freeCheckLive() ? "GrowVera: a free Scorecard for Solar & Battery and HVAC installers. We email you a link to it." : "GrowVera: a free Scorecard for Solar & Battery and HVAC installers. A request is not a finished report.",
  };
  // Next replaces the layout's openGraph object, so repeat siteName, locale and type here
  // (Google reads og:site_name as a site-name signal).
  const openGraph: Metadata["openGraph"] = {
    siteName: SITE.name,
    locale: "en_AU",
    type: "website",
    title: heading,
    description: opts.description,
    url: path,
    images: [image],
  };
  const twitter: Metadata["twitter"] = {
    card: "summary_large_image",
    title: heading,
    description: opts.description,
    images: [image.url],
  };
  return {
    ...(opts.title ? { title: opts.title } : {}),
    description: opts.description,
    alternates: { canonical: path },
    openGraph,
    twitter,
    robots,
  };
}

/**
 * Organization, WebSite and the free check. The paid Offer is listed only
 * while the full audit is on sale. No FAQ, ratings or review markup.
 */
export function structuredData(paidAudit: boolean = paidAuditEnabled()) {
  const orgId = `${SITE_URL}/#organization`;
  const audit = getOffer("audit")!;
  const offers: Record<string, string>[] = [
    { "@type": "Offer", name: getOffer("mini")!.name, price: "0", priceCurrency: "AUD", url: `${SITE_URL}/audit` },
  ];
  if (paidAudit) offers.push({ "@type": "Offer", name: audit.name, price: String(audit.price), priceCurrency: "AUD", url: `${SITE_URL}/#full-audit` });
  return {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "Organization",
        "@id": orgId,
        name: SITE.name,
        url: SITE_URL,
        logo: `${SITE_URL}/icon.svg`,
        email: SITE.email,
        telephone: "+61287766399",
        contactPoint: {
          "@type": "ContactPoint",
          contactType: "customer service",
          telephone: SITE.phoneHref.replace(/^tel:/, ""),
          email: SITE.email,
          areaServed: "AU",
          availableLanguage: "en-AU",
        },
        identifier: { "@type": "PropertyValue", name: "ABN", value: SITE.abn },
        knowsAbout: ["Website enquiry paths for installers", "Google review checks", "AI visibility", "Answer engine optimisation", "Solar, battery and ducted air conditioning installer marketing"],
        // Australia-wide (the service is sold nationally), plus the Google Business Profile
        // service areas so the two match (owner decision 13 Dec 2026). No address.
        areaServed: [
          { "@type": "Country", name: "Australia" },
          { "@type": "Place", name: "Greater Sydney" },
          ...GBP_SERVICE_AREAS.map((name) => ({ "@type": "AdministrativeArea", name })),
        ],
        founder: { "@id": `${SITE_URL}/about#basem` },
      },
      {
        "@type": "WebSite",
        "@id": `${SITE_URL}/#website`,
        name: SITE.name,
        alternateName: ["Grow Vera", "growvera.com.au"],
        url: `${SITE_URL}/`,
        inLanguage: "en-AU",
        publisher: { "@id": orgId },
      },
      {
        "@type": "Service",
        "@id": `${SITE_URL}/#service`,
        name: getOffer("mini")!.name,
        serviceType: SERVICE_TYPE,
        description: siteDescription(paidAudit),
        provider: { "@id": orgId },
        areaServed: { "@type": "Country", name: "Australia" },
        audience: { "@type": "BusinessAudience", audienceType: "Australian Solar & Battery and HVAC installers" },
        url: `${SITE_URL}/audit`,
        offers,
      },
    ],
  };
}
