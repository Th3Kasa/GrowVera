import { SITE, SITE_URL, absoluteUrl } from "@/lib/site";
import type { Industry } from "./industries";

/**
 * JSON-LD for the industry pages. The Organization node only references the
 * site-wide @id that src/app/layout.tsx publishes. No street address, no ratings
 * and no reviews. FAQPage mirrors the visible FAQ on the page, word for word.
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
  const url = absoluteUrl(industry.path);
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
        knowsAbout: ["AI visibility", "Answer engine optimisation", "Generative engine optimisation", "Google review checks", "website enquiry paths"],
      },
      {
        "@type": "Service",
        "@id": `${url}#service`,
        name: `Free Scorecard for ${industry.audience}`,
        serviceType: `AI visibility / answer engine optimisation for ${industry.audience}`,
        description: industry.metaDescription,
        provider: { "@id": orgId },
        areaServed: australia,
        audience: { "@type": "BusinessAudience", audienceType: industry.name },
        url,
      },
      breadcrumbs([
        { name: "Home", url: `${SITE_URL}/` },
        { name: industry.name, url },
      ]),
      {
        "@type": "FAQPage",
        "@id": `${url}#faq`,
        mainEntity: industry.faqs.map((f) => ({ "@type": "Question", name: f.q, acceptedAnswer: { "@type": "Answer", text: f.a } })),
      },
    ],
  };
}
