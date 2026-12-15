import HomeView from "@/components/home/HomeView";
import { pageMetadata, SITE, SITE_URL } from "@/lib/site";
import { paidAuditEnabled } from "@/lib/tiers";

export const metadata = pageMetadata({ path: "/", description: SITE.description });

/**
 * Home WebPage node. It points at the site-wide Organization, WebSite and Service
 * (src/lib/site.ts structuredData) by @id, so the free Scorecard Offer is not repeated.
 * The visible FAQ's FAQPage JSON-LD is emitted by HomeView. No ratings or reviews.
 */
const HOME_LD = {
  "@context": "https://schema.org",
  "@type": "WebPage",
  "@id": `${SITE_URL}/#webpage`,
  url: `${SITE_URL}/`,
  name: SITE.title,
  description: SITE.description,
  inLanguage: "en-AU",
  isPartOf: { "@id": `${SITE_URL}/#website` },
  about: { "@id": `${SITE_URL}/#service` },
  publisher: { "@id": `${SITE_URL}/#organization` },
};

export default function HomePage() {
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(HOME_LD) }} />
      <HomeView paidAudit={paidAuditEnabled()} />
    </>
  );
}
