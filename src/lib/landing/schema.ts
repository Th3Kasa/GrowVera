import { SITE_URL, absoluteUrl } from "@/lib/site";
import { PAID_PLANS, PRICING_PATH, getPlan, type PublicPlan } from "@/lib/plans";
import type { Industry } from "./industries";

/**
 * JSON-LD for the industry pages. The Service node references the site-wide
 * Organization by @id (published once, in src/lib/site.ts). No street address, no ratings
 * and no reviews. FAQPage mirrors the visible FAQ on the page, word for word.
 */
const orgId = `${SITE_URL}/#organization`;
const australia = { "@type": "Country", name: "Australia" } as const;

/**
 * One Offer per public plan. Amounts come from src/lib/plans.ts, in AUD, no GST added
 * (GrowVera is not registered for GST). Monthly plans carry a per-month price specification.
 */
function planOffer(plan: PublicPlan) {
  const base = { "@type": "Offer", name: plan.name, priceCurrency: "AUD", url: `${SITE_URL}${PRICING_PATH}`, areaServed: australia };
  if (plan.price.kind === "free") return { ...base, price: "0", url: `${SITE_URL}/audit` };
  if (plan.price.kind === "one_off") return { ...base, price: String(plan.price.amount) };
  return {
    ...base,
    price: String(plan.price.amount),
    priceSpecification: { "@type": "UnitPriceSpecification", price: String(plan.price.amount), priceCurrency: "AUD", valueAddedTaxIncluded: false, unitCode: "MON", referenceQuantity: { "@type": "QuantitativeValue", value: 1, unitCode: "MON" } },
  };
}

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
        offers: [getPlan("free"), ...PAID_PLANS].map(planOffer),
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
