import type { Metadata } from "next";
import { GUIDE_ROUTES, SITE, SITE_URL, pageMetadata } from "@/lib/site";
import { GUIDE_DETAILS, type GuideDetails } from "./registry";

export interface GuideRoute extends GuideDetails { path: string; approved: boolean }

/** The registry entry for a WS5 guide path. Throws for a path that is not registered. */
export function guideRoute(path: string): GuideRoute {
  const route = GUIDE_ROUTES.find((guide) => guide.path === path);
  const details = GUIDE_DETAILS[path];
  if (!route || !details) throw new Error(`Guide route not registered in GUIDE_ROUTES and GUIDE_DETAILS: ${path}`);
  return { ...route, ...details };
}

/** Canonical metadata for a guide. Unapproved guides are noindex, nofollow. */
export function guideMetadata(path: string, description: string): Metadata {
  const route = guideRoute(path);
  const base = pageMetadata({ path, title: route.title, description });
  if (!route.approved) return { ...base, alternates: undefined, robots: { index: false, follow: false } };
  return base;
}

/** Article and BreadcrumbList JSON-LD for a guide. No ratings, reviews, FAQPage or address. */
export function guideStructuredData(path: string, headline: string, description: string) {
  const route = guideRoute(path);
  const orgId = `${SITE_URL}/#organization`;
  return {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "Article",
        "@id": `${SITE_URL}${path}#article`,
        headline,
        description,
        inLanguage: "en-AU",
        datePublished: route.published,
        dateModified: route.updated,
        mainEntityOfPage: `${SITE_URL}${path}`,
        image: [`${SITE_URL}/opengraph-image`],
        author: {
          "@type": "Person",
          "@id": `${SITE_URL}/about#basem`,
          name: SITE.founderFirstName,
          url: `${SITE_URL}/about`,
          jobTitle: "Founder",
          worksFor: { "@id": orgId },
        },
        publisher: { "@id": orgId },
      },
      {
        "@type": "BreadcrumbList",
        itemListElement: [
          { "@type": "ListItem", position: 1, name: "Home", item: `${SITE_URL}/` },
          { "@type": "ListItem", position: 2, name: route.title, item: `${SITE_URL}${path}` },
        ],
      },
    ],
  };
}
