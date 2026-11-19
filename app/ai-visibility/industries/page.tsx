import type { Metadata } from "next";
import { ArrowRight } from "@phosphor-icons/react/dist/ssr";
import IndustryIcon from "@/components/landing/IndustryIcon";
import { Section, display, eyebrow, h2, muted, primaryLink } from "@/components/home/ui";
import { tile } from "@/components/home/sections";
import { GROUP_LABELS, GROUP_ORDER, INDUSTRIES_PATH, industriesByGroup, industryPath } from "@/lib/landing/industries";
import { INDUSTRIES_DESCRIPTION, INDUSTRIES_TITLE, industriesStructuredData } from "@/lib/landing/schema";
import { SITE, pageMetadata } from "@/lib/site";

export const metadata: Metadata = {
  ...pageMetadata({ path: INDUSTRIES_PATH, title: INDUSTRIES_TITLE, description: INDUSTRIES_DESCRIPTION }),
  title: { absolute: INDUSTRIES_TITLE },
};

const GROUP_INTRO: Record<(typeof GROUP_ORDER)[number], string> = {
  trades: "Home and property trades, where customers often ask for someone licensed, nearby and available.",
  professional: "Advice and services where trust and fit matter, and several are licensed or regulated.",
  "health-beauty": "Clinics, salons and vets. For registered health practitioners, advertising rules are checked with you first.",
};

/** /ai-visibility/industries: every industry page, grouped. Static. */
export default function IndustriesPage() {
  return (
    <div className="home-pad" style={{ background: "var(--color-bg)" }}>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(industriesStructuredData()) }} />
      <section aria-labelledby="industries-title" style={{ paddingTop: "clamp(6rem, 11vw, 8rem)", paddingBottom: "clamp(2rem, 5vw, 3rem)", background: "radial-gradient(ellipse 80% 60% at 85% 10%, var(--color-accent-soft) 0%, transparent 70%), var(--color-bg)" }}>
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
          <nav aria-label="Breadcrumb" style={{ marginBottom: "1.25rem" }}>
            <ol style={{ listStyle: "none", margin: 0, padding: 0, display: "flex", gap: "0.4rem", fontSize: "0.88rem", color: "var(--color-text-muted)" }}>
              <li><a href="/" style={{ color: "var(--color-text-muted)", textUnderlineOffset: "3px" }}>Home</a><span aria-hidden="true"> ›</span></li>
              <li aria-current="page" style={{ color: "var(--color-text)", fontWeight: 600 }}>Industries</li>
            </ol>
          </nav>
          <p style={eyebrow}>Industries</p>
          <h1 id="industries-title" style={{ fontFamily: display, fontSize: "clamp(2.2rem, 5.2vw, 3.8rem)", fontWeight: 900, lineHeight: 1.05, letterSpacing: "-0.04em", color: "var(--color-text)", margin: "0 0 1.1rem", maxWidth: "52rem" }}>
            AI visibility for Australian local businesses, by industry
          </h1>
          <p style={{ ...muted, fontSize: "1.15rem" }}>
            Customers ask AI assistants different questions for a plumber, an accountant or a dentist. Each page below shows the kind of questions we test for that industry, what the audit checks, and the sources that matter. Pick yours, or request a free check for any local business.
          </p>
        </div>
      </section>

      {GROUP_ORDER.map((group, gi) => (
        <Section key={group} id={`group-${group}`} labelledBy={`group-${group}-title`} tint={gi % 2 === 0}>
          <h2 id={`group-${group}-title`} style={{ ...h2, fontSize: "clamp(1.5rem, 3vw, 2.1rem)" }}>{GROUP_LABELS[group]}</h2>
          <p style={muted}>{GROUP_INTRO[group]}</p>
          <ul className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4" style={{ listStyle: "none", padding: 0, margin: "1.75rem 0 0" }}>
            {industriesByGroup(group).map((industry) => (
              <li key={industry.slug} style={{ ...tile, display: "flex", flexDirection: "column", gap: "1rem" }}>
                <IndustryIcon name={industry.icon} size={52} />
                <h3 style={{ fontFamily: display, fontSize: "1.2rem", fontWeight: 800, letterSpacing: "-0.02em", color: "var(--color-text)", margin: 0 }}>{industry.name}</h3>
                <a href={industryPath(industry.slug)} className="gv-pill" style={{ marginTop: "auto" }}>
                  View page<span className="sr-only">: AI visibility for {industry.audience}</span> <ArrowRight size={14} weight="bold" aria-hidden="true" />
                </a>
              </li>
            ))}
          </ul>
        </Section>
      ))}

      <section aria-labelledby="industries-close-title" style={{ paddingTop: "clamp(3.5rem, 8vw, 6rem)", paddingBottom: "clamp(3.5rem, 8vw, 6rem)" }}>
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
          <div style={{ background: "var(--color-accent-deepest)", borderRadius: "2rem", padding: "clamp(1.5rem, 5vw, 3.5rem)", textAlign: "center" }}>
            <h2 id="industries-close-title" style={{ ...h2, color: "#fff" }}>Not listed? The free check works for any local business</h2>
            <p style={{ fontSize: "1.05rem", color: "var(--color-on-dark-92)", lineHeight: 1.65, maxWidth: "36rem", margin: "0 auto" }}>
              Send your business name, trade and suburb. It is free and needs no logins, and we follow up by email. A request is not a finished report.
            </p>
            <div style={{ display: "flex", flexWrap: "wrap", gap: "1rem 1.5rem", alignItems: "center", justifyContent: "center", marginTop: "1.75rem" }}>
              <a href="/#check" style={{ ...primaryLink, background: "#fff", color: "var(--color-accent-deepest)" }}>
                Run my free AI visibility check <ArrowRight size={15} weight="bold" aria-hidden="true" />
              </a>
              <a href={SITE.bookingUrl} target="_blank" rel="noopener noreferrer" style={{ color: "#fff", fontWeight: 700, textUnderlineOffset: "3px" }}>
                Book a call with {SITE.founderFirstName}
                <span className="sr-only"> (opens in a new tab)</span>
              </a>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
