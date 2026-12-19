import Breadcrumbs from "@/components/Breadcrumbs";
import { CTA, Eyebrow, List, RunCheck, Section, body, h1, h2, h3, lead, muted } from "@/components/home/ui";
import { CTA_HREF, CTA_LABEL } from "@/lib/navigation";
import { SERVICE_IMAGE_CAPTION, SERVICES, SERVICES_HUB, type Service } from "@/lib/services";
import { SERVICE_TYPE, SITE, SITE_URL } from "@/lib/site";
import ImageSlot from "./ImageSlot";

/**
 * One Service node per page. serviceType is the site-wide value (src/lib/site.ts), no Offer, no price:
 * scripts/pricing-check.ts asserts both. The page's own @id is what the hub's ItemList points at.
 */
export function serviceLd(service: Service) {
  const url = `${SITE_URL}${service.path}`;
  return {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "WebPage",
        "@id": `${url}#webpage`,
        url,
        name: service.title,
        description: service.description,
        inLanguage: "en-AU",
        isPartOf: { "@id": `${SITE_URL}/#website` },
        about: { "@id": `${url}#service` },
      },
      {
        "@type": "Service",
        "@id": `${url}#service`,
        name: service.label,
        serviceType: SERVICE_TYPE,
        description: service.description,
        url,
        inLanguage: "en-AU",
        provider: { "@id": `${SITE_URL}/#organization` },
        areaServed: { "@type": "Country", name: "Australia" },
        audience: { "@type": "BusinessAudience", audienceType: "Australian solar, battery and HVAC installers" },
      },
      {
        "@type": "BreadcrumbList",
        itemListElement: [
          { "@type": "ListItem", position: 1, name: "Home", item: `${SITE_URL}/` },
          { "@type": "ListItem", position: 2, name: SERVICES_HUB.label, item: `${SITE_URL}${SERVICES_HUB.path}` },
          { "@type": "ListItem", position: 3, name: service.label, item: url },
        ],
      },
      {
        "@type": "FAQPage",
        mainEntity: service.faqs.map((item) => ({
          "@type": "Question",
          name: item.q,
          acceptedAnswer: { "@type": "Answer", text: item.a },
        })),
      },
    ],
  };
}

/**
 * One service page. Section order (plan 2026-12-19): outcome hero, problem, deliverables grid, four-step process,
 * who it suits, FAQ, closing band. Existing gv-* classes and the home helpers only: no new patterns.
 */
export default function ServicePage({ service }: { service: Service }) {
  const others = SERVICES.filter((s) => s.slug !== service.slug);
  /** /book reads ?service= and puts the service name in the booking note. */
  const bookHref = `${CTA_HREF}?service=${service.slug}`;
  return (
    <div style={{ background: "var(--color-bg)" }}>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(serviceLd(service)) }} />

      {/* 1. Outcome hero: one promise, one action, one image slot. */}
      <section id="hero" aria-labelledby="service-title" style={{ paddingTop: "clamp(6.5rem, 11vw, 8.5rem)", paddingBottom: "var(--space-section)" }}>
        <div className="gv-container">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-x-10 gap-y-8 items-center">
            <div className="lg:col-span-7">
              <Breadcrumbs items={[{ name: "Home", href: "/" }, { name: SERVICES_HUB.label, href: SERVICES_HUB.path }, { name: service.label }]} />
              <h1 id="service-title" style={h1}>{service.h1}</h1>
              <p style={{ ...lead, margin: "0 0 var(--space-4)" }}>{service.outcome}</p>
              <div className="flex flex-wrap items-center gap-3">
                <RunCheck href={bookHref}>{CTA_LABEL}</RunCheck>
                {service.slug === "seo-aeo-geo" ? <RunCheck href="/audit#check" variant="ghost">{CTA.method}</RunCheck> : null}
              </div>
            </div>
            <div className="lg:col-span-5">
              <ImageSlot src={service.image.src} alt={service.image.alt} priority caption={SERVICE_IMAGE_CAPTION} />
            </div>
          </div>
        </div>
      </section>

      {/* 2. The problem. */}
      <Section id="problem" labelledBy="problem-title" tint width="narrow">
        <Eyebrow>The problem</Eyebrow>
        <h2 id="problem-title" style={h2}>{service.problemTitle}</h2>
        <p style={{ ...body, margin: "1rem 0 0", maxWidth: "38rem" }}>{service.problem}</p>
      </Section>

      {/* 3. Deliverables grid. */}
      <Section id="deliverables" labelledBy="deliverables-title">
        <Eyebrow>What you get</Eyebrow>
        <h2 id="deliverables-title" style={h2}>What is included</h2>
        <ul className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5" style={{ listStyle: "none", margin: "var(--space-3) 0 0", padding: 0 }} data-deliverables>
          {service.deliverables.map((item) => (
            <li key={item.title} className="gv-card gv-lift" style={{ padding: "clamp(1.1rem, 2vw, 1.5rem)" }}>
              <h3 style={h3}>{item.title}</h3>
              <p style={{ ...body, fontSize: "var(--step-1)" }}>{item.text}</p>
            </li>
          ))}
        </ul>
      </Section>

      {/* 4. Four-step process. */}
      <Section id="how-it-works" labelledBy="how-title" tint>
        <Eyebrow>How it works</Eyebrow>
        <h2 id="how-title" style={h2}>Four steps, in your own accounts</h2>
        <ol className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5" style={{ listStyle: "none", margin: "var(--space-3) 0 0", padding: 0 }}>
          {service.steps.map((step, i) => (
            <li key={step.title} className="gv-e1">
              <span aria-hidden="true" className="gv-timeline-node" style={{ marginBottom: "0.9rem" }}>{i + 1}</span>
              <h3 style={h3}>{step.title}</h3>
              <p style={{ ...body, fontSize: "var(--step-1)" }}>{step.text}</p>
            </li>
          ))}
        </ol>
      </Section>

      {/* 5. Who it suits. */}
      <Section id="who-for" labelledBy="who-title">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-x-10 gap-y-8">
          <div>
            <Eyebrow>Who it suits</Eyebrow>
            <h2 id="who-title" style={h2}>Who this is for</h2>
            <div style={{ marginTop: "var(--space-3)" }}>
              <List items={service.whoFor} />
            </div>
          </div>
          <div>
            <h3 style={{ ...h3, margin: "0 0 0.75rem" }}>Who it does not suit</h3>
            <List items={service.notFor} />
          </div>
        </div>
      </Section>

      {/* 6. FAQ. */}
      <Section id="faq" labelledBy="faq-title" tint>
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-x-10 gap-y-6">
          <div className="lg:col-span-4">
            <h2 id="faq-title" style={h2}>Questions</h2>
            <p style={{ ...muted, marginTop: "1rem" }}>
              Something else? Email <a href={`mailto:${SITE.email}`} className="gv-link">{SITE.email}</a>
            </p>
          </div>
          <div className="lg:col-span-8" style={{ borderTop: "1px solid var(--color-border-strong)" }}>
            {service.faqs.map((item, i) => (
              <details key={item.q} open={i === 0} className="gv-faq">
                <summary>{item.q}</summary>
                <p>{item.a}</p>
              </details>
            ))}
          </div>
        </div>
      </Section>

      {/* 7. Closing band. */}
      <section id="close" aria-labelledby="close-title" className="gv-on-dark gv-section" style={{ background: "var(--color-accent)" }}>
        <div className="gv-container">
          <div style={{ maxWidth: "40rem" }}>
            <h2 id="close-title" style={{ ...h2, color: "#fff" }}>{service.closingTitle}</h2>
            <p style={{ fontSize: "var(--step-2)", color: "var(--color-on-dark-92)", lineHeight: 1.65, margin: "1rem 0 var(--space-4)" }}>
              {service.closingText}
            </p>
            <RunCheck href={bookHref} variant="light">{CTA_LABEL}</RunCheck>
          </div>
        </div>
      </section>

      {/* Other services, for internal linking. */}
      <section id="other-services" aria-labelledby="other-title" style={{ padding: "2.5rem 0" }}>
        <div className="gv-container">
          <h2 id="other-title" style={{ ...h3, fontFamily: "var(--font-display)", fontWeight: 700, margin: "0 0 0.75rem" }}>Other services</h2>
          <ul className="flex flex-col sm:flex-row flex-wrap" style={{ listStyle: "none", padding: 0, margin: 0, gap: "0.5rem 2rem" }}>
            {others.map((s) => (
              <li key={s.slug}>
                <a href={s.path} className="gv-link" style={{ display: "inline-block", padding: "0.35rem 0" }}>{s.label}</a>
              </li>
            ))}
            <li>
              <a href={SERVICES_HUB.path} className="gv-link" style={{ display: "inline-block", padding: "0.35rem 0" }}>All services</a>
            </li>
          </ul>
        </div>
      </section>
    </div>
  );
}
