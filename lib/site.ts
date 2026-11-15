import type { Metadata } from "next";
import { formatEngineList } from "./answerEngines";
import { formatAudWords, getOffer, paidAuditEnabled } from "./tiers";

/**
 * Canonical origin for metadata, sitemap, robots and JSON-LD.
 *
 * https://www.growvera.com.au is the live preferred host (owner-confirmed).
 * The apex 307 to www is a Vercel domain setting, outside this repo — do not
 * "fix" it by changing domains or DNS. An env value of either host still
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
  const base = `Request a free check of how ${formatEngineList()} answer questions about your trade and suburb.`;
  return paidAudit ? `${base} Full audit ${formatAudWords(getOffer("audit")!.price)}.` : base;
}

/**
 * Public legal identity from ABN Lookup for 50 329 139 726, viewed 16 Nov 2026.
 * Entity name MORKOS, BASEM EZZAT. Individual/Sole Trader. ABN active from
 * 17 Aug 2026. Not currently registered for GST. The record listed no business
 * name. Main business location on that record was a postcode only (NSW 2170);
 * it is not published, and no street address is published.
 */
export const LEGAL_IDENTITY = {
  tradingName: "GrowVera",
  entityName: "MORKOS, BASEM EZZAT",
  entityTypeLabel: "Sole trader",
  abn: "50 329 139 726",
  gstRegistered: false,
  businessNameNote: "[Business name registration not confirmed on ABN Lookup]",
  onlineOnly: "Online only. No street address is published.",
} as const;

export const SITE = {
  name: "GrowVera",
  /** Public address already used on this branch. SMTP may override via NOTIFY_TO. */
  email: "help@growvera.com.au",
  abn: LEGAL_IDENTITY.abn,
  title: "Does AI recommend your business?",
  /** Cal.com booking page for a call with the founder. Prefilled by lib/qualify.ts bookingLink(). */
  bookingUrl: "https://cal.com/growvera/book-audit",
  /** The founder's first name, as on "Book a call with …" (owner decision, 12 Nov 2026). */
  founderFirstName: "Basem",
  get description(): string {
    return siteDescription();
  },
} as const;

/**
 * Who is writing, for letters and marketing email (Spam Act 2003: accurate
 * sender identification). The draft linter (`npm run outreach:lint`) requires
 * an exact match for every field set here. legalName, phone and postalAddress
 * are not recorded in the code yet: until the owner fills them in, the linter
 * checks the draft's values for shape only and warns.
 */
export const SENDER: Readonly<{ abn: string; email: string; legalName: string; phone: string; postalAddress: string }> = {
  abn: SITE.abn,
  email: SITE.email,
  legalName: "",
  phone: "",
  postalAddress: "",
};

/**
 * Indexing for public pages.
 * Preview deployments are noindex. Production, development and local builds
 * stay indexable. Never key this off the request host: www must not be noindexed.
 * Returned from each public page, not the root layout, so the not-found
 * route does not also emit "index, follow" beside Next's noindex tag.
 */
export function publicRobots(vercelEnv: string | undefined = process.env.VERCEL_ENV): Metadata["robots"] {
  if (vercelEnv === "preview") return { index: false, follow: false };
  return { index: true, follow: true };
}

export function absoluteUrl(path: string): string {
  if (path === "/" || path === "") return `${SITE_URL}/`;
  return `${SITE_URL}${path.startsWith("/") ? path : `/${path}`}`;
}

export const INDEXABLE_ROUTES = [
  { path: "/", changeFrequency: "weekly", priority: 1 },
  { path: "/audit", changeFrequency: "weekly", priority: 0.9 },
  { path: "/pricing", changeFrequency: "monthly", priority: 0.8 },
  { path: "/how-we-check", changeFrequency: "monthly", priority: 0.6 },
  { path: "/privacy", changeFrequency: "yearly", priority: 0.2 },
  { path: "/terms", changeFrequency: "yearly", priority: 0.2 },
  { path: "/disclaimer", changeFrequency: "yearly", priority: 0.2 },
] as const;

export function pageMetadata(opts: {
  path: string;
  title?: string;
  description: string;
  vercelEnv?: string;
}): Metadata {
  const path = opts.path === "/" ? "/" : opts.path;
  const heading = opts.title ?? SITE.title;
  const robots = publicRobots(opts.vercelEnv);
  const image = {
    url: "/opengraph-image",
    width: 1200,
    height: 630,
    alt: "GrowVera: request a free AI visibility check. A request is not a finished report.",
  };
  const openGraph: Metadata["openGraph"] = {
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
    { "@type": "Offer", name: "Free AI Visibility Check", price: "0", priceCurrency: "AUD", url: `${SITE_URL}/audit` },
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
        legalName: LEGAL_IDENTITY.entityName,
        identifier: { "@type": "PropertyValue", name: "ABN", value: SITE.abn },
        areaServed: { "@type": "Country", name: "Australia" },
      },
      {
        "@type": "WebSite",
        "@id": `${SITE_URL}/#website`,
        name: SITE.name,
        url: `${SITE_URL}/`,
        inLanguage: "en-AU",
        publisher: { "@id": orgId },
      },
      {
        "@type": "Service",
        "@id": `${SITE_URL}/#service`,
        name: "Free AI Visibility Check",
        serviceType: "Answer engine optimisation",
        description: siteDescription(paidAudit),
        provider: { "@id": orgId },
        areaServed: { "@type": "Country", name: "Australia" },
        url: `${SITE_URL}/audit`,
        offers,
      },
    ],
  };
}
