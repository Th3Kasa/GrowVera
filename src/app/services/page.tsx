import Breadcrumbs from "@/components/Breadcrumbs";
import { Eyebrow, RunCheck, Section, body, h1, h2, lead } from "@/components/home/ui";
import ImageSlot from "@/components/services/ImageSlot";
import ServiceCard from "@/components/services/ServiceCard";
import { CTA_HREF, CTA_LABEL } from "@/lib/navigation";
import { SERVICE_IMAGE_CAPTION, SERVICES, SERVICES_HUB } from "@/lib/services";
import { pageMetadata, SITE_URL } from "@/lib/site";

export const metadata = pageMetadata({
  path: SERVICES_HUB.path,
  title: SERVICES_HUB.title,
  description: SERVICES_HUB.description,
});

const HUB_URL = `${SITE_URL}${SERVICES_HUB.path}`;

/** WebPage, BreadcrumbList and an ItemList of the six service pages. No Service, Offer or price nodes on the hub. */
const hubLd = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "CollectionPage",
      "@id": `${HUB_URL}#webpage`,
      url: HUB_URL,
      name: SERVICES_HUB.title,
      description: SERVICES_HUB.description,
      inLanguage: "en-AU",
      isPartOf: { "@id": `${SITE_URL}/#website` },
      mainEntity: { "@id": `${HUB_URL}#services` },
    },
    {
      "@type": "ItemList",
      "@id": `${HUB_URL}#services`,
      name: "GrowVera services",
      itemListElement: SERVICES.map((service, i) => ({
        "@type": "ListItem",
        position: i + 1,
        name: service.label,
        url: `${SITE_URL}${service.path}`,
      })),
    },
    {
      "@type": "BreadcrumbList",
      itemListElement: [
        { "@type": "ListItem", position: 1, name: "Home", item: `${SITE_URL}/` },
        { "@type": "ListItem", position: 2, name: SERVICES_HUB.label, item: HUB_URL },
      ],
    },
  ],
};

export default function ServicesPage() {
  return (
    <div style={{ background: "var(--color-bg)" }}>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(hubLd) }} />

      <section id="hero" aria-labelledby="services-title" style={{ paddingTop: "clamp(6.5rem, 11vw, 8.5rem)", paddingBottom: "var(--space-section)" }}>
        <div className="gv-container">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-x-10 gap-y-8 items-center">
            <div className="lg:col-span-7">
              <Breadcrumbs items={[{ name: "Home", href: "/" }, { name: SERVICES_HUB.label }]} />
              <h1 id="services-title" style={h1}>{SERVICES_HUB.h1}</h1>
              <p style={{ ...lead, margin: "0 0 var(--space-4)" }}>{SERVICES_HUB.lead}</p>
              <RunCheck href={CTA_HREF}>{CTA_LABEL}</RunCheck>
            </div>
            <div className="lg:col-span-5">
              <ImageSlot src={SERVICES_HUB.image.src} alt={SERVICES_HUB.image.alt} priority caption={SERVICE_IMAGE_CAPTION} />
            </div>
          </div>
        </div>
      </section>

      <Section id="services" labelledBy="services-list-title" tint>
        <Eyebrow>The six services</Eyebrow>
        <h2 id="services-list-title" style={h2}>Choose what you need</h2>
        <ul className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5" style={{ listStyle: "none", margin: "var(--space-3) 0 0", padding: 0 }} data-service-grid>
          {SERVICES.map((service) => (
            <li key={service.slug}>
              <ServiceCard service={service} />
            </li>
          ))}
        </ul>
      </Section>

      <section id="close" aria-labelledby="close-title" className="gv-on-dark gv-section" style={{ background: "var(--color-accent)" }}>
        <div className="gv-container">
          <div style={{ maxWidth: "40rem" }}>
            <h2 id="close-title" style={{ ...h2, color: "#fff" }}>Not sure where to start?</h2>
            <p style={{ ...body, fontSize: "var(--step-2)", color: "var(--color-on-dark-92)", margin: "1rem 0 var(--space-4)" }}>
              Tell Basem about your business on a short call. He will say which service fits and which can wait, and agree the scope with you in writing before any work starts.
            </p>
            <RunCheck href={CTA_HREF} variant="light">{CTA_LABEL}</RunCheck>
          </div>
        </div>
      </section>
    </div>
  );
}
