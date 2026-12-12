import MethodHero, { SCORECARD_ANSWER } from "@/components/howWeCheck/MethodHero";
import MethodSteps, { buildSteps } from "@/components/howWeCheck/MethodSteps";
import ThreeChecks from "@/components/howWeCheck/ThreeChecks";
import SampleReport from "@/components/howWeCheck/SampleReport";
import Limits from "@/components/howWeCheck/Limits";
import CheckCta from "@/components/howWeCheck/CheckCta";
import { SITE_URL, pageMetadata } from "@/lib/site";

export const metadata = pageMetadata({
  path: "/how-we-check",
  title: "Free Enquiry Scorecard for Solar & HVAC Installers",
  description: "How the free installer Scorecard works: two checks plus a bonus AI check on your enquiry path, Google reviews and AI answers, with a worked example.",
});

const PAGE_URL = `${SITE_URL}/how-we-check`;

/** WebPage, BreadcrumbList and HowTo for the four visible steps. HowTo has no rich result now; it is kept as plain machine-readable structure. */
function ld() {
  return {
    "@context": "https://schema.org",
    "@graph": [
      { "@type": "WebPage", "@id": `${PAGE_URL}#webpage`, url: PAGE_URL, name: "How the free installer Scorecard works", description: SCORECARD_ANSWER, inLanguage: "en-AU", isPartOf: { "@id": `${SITE_URL}/#website` } },
      {
        "@type": "BreadcrumbList",
        itemListElement: [
          { "@type": "ListItem", position: 1, name: "Home", item: `${SITE_URL}/` },
          { "@type": "ListItem", position: 2, name: "How it works", item: PAGE_URL },
        ],
      },
      {
        "@type": "HowTo",
        "@id": `${PAGE_URL}#steps`,
        name: "How the free Scorecard and the paid plans work",
        step: buildSteps().map((s, i) => ({ "@type": "HowToStep", position: i + 1, name: s.title, text: s.desc })),
      },
    ],
  };
}

/** How it works: the steps, the three checks, a worked example and the closing band. Static and server-rendered. */
export default function HowWeCheckPage() {
  return (
    <div style={{ background: "var(--color-bg)" }}>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(ld()) }} />
      <MethodHero />
      <MethodSteps />
      <ThreeChecks />
      <SampleReport />
      <Limits />
      <CheckCta />
    </div>
  );
}
