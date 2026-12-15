import MethodHero, { SCORECARD_ANSWER } from "@/components/howWeCheck/MethodHero";
import MethodSteps from "@/components/howWeCheck/MethodSteps";
import ThreeChecks from "@/components/howWeCheck/ThreeChecks";
import SampleReport from "@/components/howWeCheck/SampleReport";
import Limits from "@/components/howWeCheck/Limits";
import CheckCta from "@/components/howWeCheck/CheckCta";
import FounderVideo from "@/components/trust/FounderVideo";
import JobPhotos from "@/components/trust/JobPhotos";
import { SITE_URL, pageMetadata } from "@/lib/site";

export const metadata = pageMetadata({
  path: "/how-we-check",
  title: "What the Installer Scorecard Checks",
  description: "Exactly what the free installer Scorecard checks on your enquiry path, Google reviews and AI answers, how each check is done, and what it leaves out.",
});

const PAGE_URL = `${SITE_URL}/how-we-check`;

/** WebPage and BreadcrumbList. No HowTo node: it has had no rich result since 2023 (schema F-01). */
function ld() {
  return {
    "@context": "https://schema.org",
    "@graph": [
      { "@type": "WebPage", "@id": `${PAGE_URL}#webpage`, url: PAGE_URL, name: "What the Installer Scorecard Checks", description: SCORECARD_ANSWER, inLanguage: "en-AU", isPartOf: { "@id": `${SITE_URL}/#website` } },
      {
        "@type": "BreadcrumbList",
        itemListElement: [
          { "@type": "ListItem", position: 1, name: "Home", item: `${SITE_URL}/` },
          { "@type": "ListItem", position: 2, name: "What the Scorecard checks", item: PAGE_URL },
        ],
      },
    ],
  };
}

/** Transparency page: what is checked, how, what is not, a worked example and the one closing CTA. Static and server-rendered. */
export default function HowWeCheckPage() {
  return (
    <div style={{ background: "var(--color-bg)" }}>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(ld()) }} />
      <MethodHero />
      <FounderVideo />
      <MethodSteps />
      <ThreeChecks />
      <SampleReport />
      <JobPhotos />
      <Limits />
      <CheckCta />
    </div>
  );
}
