import { SITE, SITE_URL, absoluteUrl } from "@/lib/site";
import { INDUSTRIES_PATH, industryPath, type Industry } from "./industries";

/**
 * JSON-LD for the industry pages. The Organization node only references the
 * site-wide @id that app/layout.tsx publishes. No street address, no ratings,
 * no reviews and no FAQ markup (spec: growvera-kit/docs/seo/industry-keywords.md).
 */
const orgId = `${SITE_URL}/#organization`;
const professionalServiceId = `${SITE_URL}/#professional-service`;
const australia = { "@type": "Country", name: "Australia" } as const;

function breadcrumbs(items: { name: string; url: string }[]) {
  return {
    "@type": "BreadcrumbList",
    itemListElement: items.map((item, i) => ({ "@type": "ListItem", position: i + 1, name: item.name, item: item.url })),
  };
}

export function industryStructuredData(industry: Industry) {
  const url = absoluteUrl(industryPath(industry.slug));
  return {
    "@context": "https://schema.org",
    "@graph": [
      { "@type": "Organization", "@id": orgId, name: SITE.name, url: SITE_URL },
      {
        "@type": "ProfessionalService",
        "@id": professionalServiceId,
        name: SITE.name,
        url: `${SITE_URL}/`,
        email: SITE.email,
        image: `${SITE_URL}/icon.svg`,
        areaServed: australia,
        knowsAbout: ["AI visibility", "Answer engine optimisation", "Generative engine optimisation"],
      },
      {
        "@type": "Service",
        "@id": `${url}#service`,
        name: `AI visibility for ${industry.audience}`,
        serviceType: `AI visibility / answer engine optimisation for ${industry.audience}`,
        description: industry.metaDescription,
        provider: { "@id": orgId },
        areaServed: australia,
        audience: { "@type": "BusinessAudience", audienceType: industry.name },
        url,
      },
      breadcrumbs([
        { name: "Home", url: `${SITE_URL}/` },
        { name: "Industries", url: absoluteUrl(INDUSTRIES_PATH) },
        { name: industry.name, url },
      ]),
    ],
  };
}

export const INDUSTRIES_TITLE = "Industries We Help With AI Visibility | GrowVera";
export const INDUSTRIES_DESCRIPTION = "AI visibility for Australian local businesses, by industry: trades, professional services, and health and beauty. Request a free AI visibility check.";

export function industriesStructuredData() {
  const url = absoluteUrl(INDUSTRIES_PATH);
  return {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "CollectionPage",
        "@id": `${url}#webpage`,
        name: INDUSTRIES_TITLE,
        url,
        description: INDUSTRIES_DESCRIPTION,
        inLanguage: "en-AU",
        isPartOf: { "@id": `${SITE_URL}/#website` },
        publisher: { "@id": orgId },
      },
      breadcrumbs([
        { name: "Home", url: `${SITE_URL}/` },
        { name: "Industries", url },
      ]),
    ],
  };
}
