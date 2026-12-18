import Breadcrumbs from "@/components/Breadcrumbs";
import { RunCheck, Section, body, h1, h2, lead } from "@/components/home/ui";
import { CTA_HREF, CTA_LABEL } from "@/lib/navigation";
import { SERVICES, SERVICES_HUB } from "@/lib/services";
import { SITE_URL, pageMetadata } from "@/lib/site";

export const metadata = pageMetadata({ path: SERVICES_HUB.path, title: SERVICES_HUB.title, description: SERVICES_HUB.description });

const PAGE_URL = `${SITE_URL}${SERVICES_HUB.path}`;

function ld() {
  return {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "CollectionPage",
        "@id": `${PAGE_URL}#webpage`,
        url: PAGE_URL,
        name: SERVICES_HUB.h1,
        description: SERVICES_HUB.description,
        inLanguage: "en-AU",
        isPartOf: { "@id": `${SITE_URL}/#website` },
        mainEntity: {
          "@type": "ItemList",
          itemListElement: SERVICES.map((s, i) => ({ "@type": "ListItem", position: i + 1, name: s.label, url: `${SITE_URL}${s.path}` })),
        },
      },
      {
        "@type": "BreadcrumbList",
        itemListElement: [
          { "@type": "ListItem", position: 1, name: "Home", item: `${SITE_URL}/` },
          { "@type": "ListItem", position: 2, name: "Services", item: PAGE_URL },
        ],
      },
    ],
  };
}

/** /services: the hub. Lists the six service pages with their one-line blurbs. */
export default function ServicesHubPage() {
  return (
    <div style={{ background: "var(--color-bg)" }}>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(ld()) }} />

      <section id="hero" aria-labelledby="services-title" style={{ paddingTop: "clamp(6.5rem, 11vw, 8.5rem)", paddingBottom: "var(--space-section)" }}>
        <div className="gv-container">
          <div style={{ maxWidth: "48rem" }}>
            <Breadcrumbs items={[{ name: "Home", href: "/" }, { name: "Services" }]} />
            <h1 id="services-title" style={h1}>{SERVICES_HUB.h1}</h1>
            <p style={{ ...lead, margin: "0 0 var(--space-4)" }}>{SERVICES_HUB.lead}</p>
            <RunCheck href={CTA_HREF}>{CTA_LABEL}</RunCheck>
          </div>
        </div>
      </section>

      <Section id="all-services" labelledBy="all-title" tint>
        <h2 id="all-title" style={h2}>The six services</h2>
        <ul className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5" style={{ listStyle: "none", margin: "var(--space-3) 0 0", padding: 0 }}>
          {SERVICES.map((s) => (
            <li key={s.slug} style={{ display: "flex" }}>
              <a href={s.path} className="gv-e1" style={{ display: "block", width: "100%", textDecoration: "none", color: "inherit" }}>
                <h3 style={{ fontFamily: "var(--font-display), system-ui, sans-serif", fontSize: "var(--step-4)", fontWeight: 700, color: "var(--color-text)", margin: "0 0 0.5rem" }}>{s.label}</h3>
                <p style={body}>{s.blurb}</p>
                <span className="gv-link" style={{ display: "inline-block", marginTop: "0.9rem" }}>See how it works</span>
              </a>
            </li>
          ))}
        </ul>
      </Section>

      <section id="close" aria-labelledby="close-title" className="gv-on-dark gv-section" style={{ background: "var(--color-accent)" }}>
        <div className="gv-container">
          <div style={{ maxWidth: "40rem" }}>
            <h2 id="close-title" style={{ ...h2, color: "#fff" }}>Not sure which one fits?</h2>
            <p style={{ fontSize: "var(--step-2)", color: "var(--color-on-dark-92)", lineHeight: 1.65, margin: "1rem 0 var(--space-4)" }}>
              Book a Growth Call and Basem will talk through where your enquiries come from today and what would help most.
            </p>
            <RunCheck href={CTA_HREF} variant="light">{CTA_LABEL}</RunCheck>
          </div>
        </div>
      </section>
    </div>
  );
}
