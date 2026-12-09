import { freeCheckLive } from "@/lib/freeCheck";
import type { Metadata } from "next";
import { ArrowRight } from "@phosphor-icons/react/dist/ssr";
import IndustryIcon from "@/components/landing/IndustryIcon";
import { BookLink, CTA, RunCheck, body, h1, h2, lead } from "@/components/home/ui";
import { GROUP_LABELS, GROUP_ORDER, INDUSTRIES_PATH, industriesByGroup, industryPath } from "@/lib/landing/industries";
import { INDUSTRIES_DESCRIPTION, INDUSTRIES_TITLE, industriesStructuredData } from "@/lib/landing/schema";
import { pageMetadata } from "@/lib/site";

export const metadata: Metadata = {
  ...pageMetadata({ path: INDUSTRIES_PATH, title: INDUSTRIES_TITLE, description: INDUSTRIES_DESCRIPTION }),
  title: { absolute: INDUSTRIES_TITLE },
};

const GROUP_INTRO: Record<(typeof GROUP_ORDER)[number], string> = {
  trades: "Solar and battery installers, and ducted air conditioning businesses. The audit checks licence details, the systems and suburbs you cover and your review profile.",
  professional: "Advice and services, several of them licensed or regulated. Your industry's advertising rules are checked with you first.",
  "health-beauty": "Clinics, salons and vets. For registered health practitioners, advertising rules are checked with you first.",
};

/** /ai-visibility/industries: every industry page, as a directory of plain rows. Static. */
export default function IndustriesPage() {
  return (
    <div className="home-pad" style={{ background: "var(--color-bg)" }}>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(industriesStructuredData()) }} />
      <section aria-labelledby="industries-title" style={{ paddingTop: "clamp(6rem, 10vw, 8rem)", paddingBottom: "var(--space-4)" }}>
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <nav aria-label="Breadcrumb" style={{ marginBottom: "var(--space-3)" }}>
            <ol style={{ listStyle: "none", margin: 0, padding: 0, display: "flex", gap: "0.4rem", fontSize: "0.9rem", color: "var(--color-text-muted)" }}>
              <li><a href="/" style={{ color: "var(--color-text-muted)", textUnderlineOffset: "3px" }}>Home</a><span aria-hidden="true"> ›</span></li>
              <li aria-current="page" style={{ color: "var(--color-text)", fontWeight: 600 }}>Industries</li>
            </ol>
          </nav>
          <h1 id="industries-title" style={{ ...h1, maxWidth: "48rem" }}>
            AI visibility for Australian local businesses, by industry
          </h1>
          <p style={lead}>
            Homeowners ask AI assistants who can install solar, add a battery or put in ducted air conditioning. There is a page for each of those trades, showing the questions the audit asks and what it checks. Pick yours, or request a free check for any local business.
          </p>
        </div>
      </section>

      <section aria-label="Industries" style={{ paddingBottom: "var(--space-section)" }}>
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 md:grid-cols-3 gap-x-8 gap-y-12">
          {GROUP_ORDER.map((group) => (
            <div key={group} id={`group-${group}`}>
              <h2 id={`group-${group}-title`} style={{ ...h2, fontSize: "var(--step-4)" }}>{GROUP_LABELS[group]}</h2>
              <p style={{ ...body, minHeight: "4.8em" }}>{GROUP_INTRO[group]}</p>
              <ul style={{ listStyle: "none", padding: 0, margin: "var(--space-2) 0 0", borderTop: "1px solid var(--color-border-strong)" }} aria-labelledby={`group-${group}-title`}>
                {industriesByGroup(group).map((industry) => (
                  <li key={industry.slug}>
                    <a href={industryPath(industry.slug)} className="gv-row-link">
                      <IndustryIcon name={industry.icon} size={22} />
                      <span>{industry.name}<span className="sr-only">: AI visibility for {industry.audience}</span></span>
                      <ArrowRight size={14} weight="bold" aria-hidden="true" className="gv-row-arrow" />
                    </a>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </section>

      <section aria-labelledby="industries-close-title" className="gv-on-dark" style={{ background: "var(--color-accent-deepest)", paddingTop: "var(--space-section)", paddingBottom: "var(--space-section)" }}>
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <h2 id="industries-close-title" style={{ ...h2, color: "#fff", maxWidth: "36rem" }}>Not listed? The free check works for any local business</h2>
          <p style={{ fontSize: "var(--step-2)", color: "var(--color-on-dark-92)", lineHeight: 1.65, maxWidth: "36rem", margin: 0 }}>
            {freeCheckLive() ? "Send your business name, trade and suburb. It is free and needs no logins, and we email you a link to a short report. There is no promised turnaround." : "Send your business name, trade and suburb. It is free and needs no logins, and we follow up by email. A request is not a finished report."}
          </p>
          <div style={{ display: "flex", flexWrap: "wrap", gap: "1rem 1.5rem", alignItems: "center", marginTop: "var(--space-4)" }}>
            <RunCheck href="/#check" variant="light">{CTA.hero}</RunCheck>
            <BookLink light />
          </div>
        </div>
      </section>
    </div>
  );
}
