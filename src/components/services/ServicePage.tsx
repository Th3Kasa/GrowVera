import Breadcrumbs from "@/components/Breadcrumbs";
import { List, RunCheck, Eyebrow, Section, body, h1, h2, h3, lead, muted } from "@/components/home/ui";
import { CTA_HREF, CTA_LABEL } from "@/lib/navigation";
import { SERVICES, SERVICES_HUB, type Service } from "@/lib/services";
import { SITE, SITE_URL, pageMetadata } from "@/lib/site";

function serviceLd(service: Service) {
  const url = `${SITE_URL}${service.path}`;
  return {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "Service",
        "@id": `${url}#service`,
        name: service.label,
        serviceType: service.label,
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
          { "@type": "ListItem", position: 2, name: "Services", item: `${SITE_URL}${SERVICES_HUB.path}` },
          { "@type": "ListItem", position: 3, name: service.label, item: url },
        ],
      },
    ],
  };
}

/**
 * One service page. Order (the Commander's brief on PR #129): hero with a one-line promise and the
 * Book a Growth Call button, the problem, what we set up, how it works, what you get, FAQ, closing CTA.
 * Uses the site's own Section, type scale, list, accordion and dark closing band: no new patterns.
 */
export default function ServicePage({ service }: { service: Service }) {
  const others = SERVICES.filter((s) => s.slug !== service.slug);
  return (
    <div style={{ background: "var(--color-bg)" }}>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(serviceLd(service)) }} />

      {/* 1. Hero: one promise, one action. */}
      <section id="hero" aria-labelledby="service-title" style={{ paddingTop: "clamp(6.5rem, 11vw, 8.5rem)", paddingBottom: "var(--space-section)" }}>
        <div className="gv-container">
          <div style={{ maxWidth: "48rem" }}>
            <Breadcrumbs items={[{ name: "Home", href: "/" }, { name: "Services", href: SERVICES_HUB.path }, { name: service.label }]} />
            <h1 id="service-title" style={h1}>{service.h1}</h1>
            <p style={{ ...lead, margin: "0 0 var(--space-4)" }}>{service.blurb}</p>
            <RunCheck href={CTA_HREF}>{CTA_LABEL}</RunCheck>
          </div>
        </div>
      </section>

      {/* 2. The problem, and who it is for. */}
      <Section id="problem" labelledBy="problem-title" tint width="narrow">
        <Eyebrow>The problem</Eyebrow>
        <h2 id="problem-title" style={h2}>{service.problemTitle}</h2>
        <p style={{ ...body, margin: "1rem 0 0", maxWidth: "38rem" }}>{service.problem}</p>
        <h3 style={{ ...h3, margin: "1.75rem 0 0.75rem" }}>Who it is for</h3>
        <List items={service.whoFor} />
      </Section>

      {/* The named entry offer, where a service has one. */}
      {service.entryOffer ? (
        <Section id="entry-offer" labelledBy="entry-title" width="narrow">
          <Eyebrow>Start here</Eyebrow>
          <h2 id="entry-title" style={h2}>{service.entryOffer.name}</h2>
          {service.entryOffer.paras.map((para) => (
            <p key={para} style={{ ...body, margin: "1rem 0 0", maxWidth: "38rem" }}>{para}</p>
          ))}
          <div style={{ marginTop: "var(--space-4)" }}>
            <RunCheck href={CTA_HREF}>{CTA_LABEL}</RunCheck>
          </div>
        </Section>
      ) : null}

      {/* 3. What we set up. */}
      <Section id="set-up" labelledBy="setup-title" tint={!service.entryOffer} width="narrow">
        <Eyebrow>What we set up</Eyebrow>
        <h2 id="setup-title" style={h2}>What goes in</h2>
        <div style={{ marginTop: "var(--space-3)" }}>
          <List items={service.setUp} />
        </div>
      </Section>

      {/* 4. How it works, in steps. */}
      <Section id="how-it-works" labelledBy="how-title" tint={!!service.entryOffer}>
        <Eyebrow>How it works</Eyebrow>
        <h2 id="how-title" style={h2}>How it works</h2>
        <ol className="grid grid-cols-1 md:grid-cols-2 gap-5" style={{ listStyle: "none", margin: "var(--space-3) 0 0", padding: 0 }}>
          {service.steps.map((step, i) => (
            <li key={step} className="gv-e1">
              <span aria-hidden="true" className="gv-timeline-node" style={{ marginBottom: "0.9rem" }}>{i + 1}</span>
              <p style={body}>{step}</p>
            </li>
          ))}
        </ol>
      </Section>

      {/* 5. What you get. */}
      <Section id="what-you-get" labelledBy="get-title" tint={!service.entryOffer} width="narrow">
        <Eyebrow>What you get</Eyebrow>
        <h2 id="get-title" style={h2}>What you get</h2>
        <div style={{ marginTop: "var(--space-3)" }}>
          <List items={service.get} />
        </div>
        <p style={{ ...muted, marginTop: "var(--space-3)" }}>Nothing here is a promise of leads, jobs or rankings.</p>
      </Section>

      {/* 6. FAQ. */}
      <Section id="faq" labelledBy="faq-title" tint={!!service.entryOffer}>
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

      {/* 7. Closing CTA. */}
      <section id="close" aria-labelledby="close-title" className="gv-on-dark gv-section" style={{ background: "var(--color-accent)" }}>
        <div className="gv-container">
          <div style={{ maxWidth: "40rem" }}>
            <h2 id="close-title" style={{ ...h2, color: "#fff" }}>Talk it through with Basem</h2>
            <p style={{ fontSize: "var(--step-2)", color: "var(--color-on-dark-92)", lineHeight: 1.65, margin: "1rem 0 var(--space-4)" }}>
              Book a Growth Call and Basem will talk through how this would work for your business.
            </p>
            <RunCheck href={CTA_HREF} variant="light">{CTA_LABEL}</RunCheck>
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
