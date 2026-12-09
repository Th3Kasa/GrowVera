import type { CSSProperties } from "react";
import { ArrowRight } from "@phosphor-icons/react/dist/ssr";
import ScorecardForm, { type ScorecardTrade } from "@/components/ScorecardForm";
import { HowItWorksSection, OfferSection } from "@/components/home/sections";
import { BookLink, CTA, CtaRow, Section, body, display, h1, h2, h3, lead, muted } from "@/components/home/ui";
import ChatAnswerMock from "@/components/visuals/ChatAnswerMock";
import SearchResultsMock from "@/components/visuals/SearchResultsMock";
import SampleLabel from "@/components/visuals/SampleLabel";
import { SITE } from "@/lib/site";
import { freeCheckBandLine } from "@/lib/freeCheck";
import { paidAuditEnabled } from "@/lib/tiers";
import { INDUSTRIES_PATH, getIndustry, industryPath, isHealthIndustry, type Industry } from "@/lib/landing/industries";
import { industryStructuredData } from "@/lib/landing/schema";
import IndustryIcon from "./IndustryIcon";

/** The full free-check form on this page. Every CTA here points to it. */
const FORM_ANCHOR = "#check";

/** Health pages: the risk-reversal item in words that pass the clinic patterns (lib/clinicRules.ts). */
const HEALTH_PAGE_TEXT = "For registered health practitioners, we check Australian health-advertising rules with you before anything is published, and nothing goes live without your written approval.";

const crumbLink: CSSProperties = { color: "var(--color-text-muted)", textUnderlineOffset: "3px" };

function Breadcrumbs({ industry }: { industry: Industry }) {
  return (
    <nav aria-label="Breadcrumb" style={{ marginBottom: "var(--space-3)" }}>
      <ol style={{ listStyle: "none", margin: 0, padding: 0, display: "flex", flexWrap: "wrap", gap: "0.4rem", fontSize: "0.9rem", color: "var(--color-text-muted)" }}>
        <li><a href="/" style={crumbLink}>Home</a><span aria-hidden="true"> ›</span></li>
        <li><a href={INDUSTRIES_PATH} style={crumbLink}>Industries</a><span aria-hidden="true"> ›</span></li>
        <li aria-current="page" style={{ color: "var(--color-text)", fontWeight: 600 }}>{industry.name}</li>
      </ol>
    </nav>
  );
}

export default function IndustryView({ industry, paidAudit = false }: { industry: Industry; paidAudit?: boolean }) {
  const related = industry.related.map((slug) => getIndustry(slug)).filter((i): i is Industry => Boolean(i));
  const health = isHealthIndustry(industry);
  /** The Scorecard's trade string for this page (pipeline/aeo/prompts.ts): ducted air-con or solar and battery. */
  const scorecardTrade: ScorecardTrade = industry.slug === "hvac" ? "air conditioning installer" : "solar installer";
  const [firstPrompt, ...restPrompts] = industry.prompts;
  const [mainChecks, minorChecks] = [industry.checks.slice(0, 2), industry.checks.slice(2)];
  return (
    <div className="home-pad" style={{ background: "var(--color-bg)" }}>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(industryStructuredData(industry)) }} />

      {/* 1. Hero: the question for this industry, then step 1 of the on-page form. */}
      <section id="hero" aria-labelledby="industry-title" style={{ paddingTop: "clamp(6rem, 10vw, 8rem)", paddingBottom: "var(--space-5)" }}>
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 lg:grid-cols-12 gap-x-6 gap-y-6">
          <div className="lg:col-span-7">
            <Breadcrumbs industry={industry} />
            <p style={{ display: "flex", alignItems: "center", gap: "0.5rem", fontSize: "var(--step-2)", fontWeight: 600, color: "var(--ink-700)", margin: "0 0 var(--space-2)" }}>
              <IndustryIcon name={industry.icon} size={22} />
              Built for {industry.audience}
            </p>
            <h1 id="industry-title" style={h1}>
              Do {industry.h1Words[0]} <span className="gv-mark">recommend</span> your {industry.noun}?
            </h1>
            <p style={{ ...lead, marginBottom: "var(--space-4)" }}>{industry.sub}</p>
            <ScorecardForm id="hero-check" defaultTrade={scorecardTrade} />
            <p style={{ ...body, marginTop: "var(--space-2)" }}>
              Rather talk first? <BookLink label={CTA.talkShort} />
            </p>
          </div>
          <div className="hidden lg:block lg:col-span-5 lg:pt-24">
            <ChatAnswerMock data={industry.shift.answer} caption="An AI-style answer" />
          </div>
        </div>
      </section>

      {/* 2. What customers ask AI: one question as a pull-quote, the rest as rows. */}
      <Section id="customer-questions" labelledBy="asks-title" tint width="wide">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-x-6 gap-y-8">
          <div className="lg:col-span-5">
            <h2 id="asks-title" style={h2}>What customers ask AI about {industry.topic}</h2>
            <p style={muted}>Examples of the questions homeowners ask AI assistants about this work, written by {SITE.name}. Each is tied to a real suburb.</p>
          </div>
          <blockquote className="lg:col-span-7" style={{ margin: 0, paddingLeft: "var(--space-3)", borderLeft: "3px solid var(--color-accent)" }}>
            <p style={{ fontFamily: display, fontSize: "var(--step-4)", fontWeight: 600, lineHeight: 1.3, letterSpacing: "-0.015em", color: "var(--color-text)", margin: 0 }}>&ldquo;{firstPrompt}&rdquo;</p>
          </blockquote>
          <ul className="lg:col-span-7 lg:col-start-6" style={{ listStyle: "none", padding: 0, margin: 0 }}>
            {restPrompts.map((prompt) => (
              <li key={prompt} style={{ padding: "var(--space-2) 0", borderTop: "1px solid var(--color-border-strong)", fontSize: "var(--step-2)", color: "var(--color-text)", lineHeight: 1.55 }}>
                &ldquo;{prompt}&rdquo;
              </li>
            ))}
          </ul>
        </div>
      </Section>

      {/* 3. What we check: the two that decide it, then the rest. */}
      <Section id="what-we-check" labelledBy="checks-title" width="wide">
        <h2 id="checks-title" style={h2}>What we check for {industry.audience}</h2>
        <p style={muted}>{paidAuditEnabled() ? "The Full AI Visibility Audit looks at these for your business. The free Scorecard is where it starts." : "These are what the Full AI Visibility Audit looks at. The audit is not on sale at the moment; the free Scorecard is where to start."}</p>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-x-6" style={{ marginTop: "var(--space-4)" }}>
          {mainChecks.map((check) => (
            <div key={check.title} style={{ padding: "var(--space-3) 0", borderTop: "2px solid var(--color-text)" }}>
              <h3 style={{ ...h3, fontSize: "var(--step-4)", fontWeight: 700 }}>{check.title}</h3>
              <p style={{ ...body, maxWidth: "34rem" }}>{check.text}</p>
            </div>
          ))}
          {minorChecks.map((check) => (
            <div key={check.title} style={{ padding: "var(--space-2) 0", borderTop: "1px solid var(--color-border-strong)" }}>
              <h3 style={h3}>{check.title}</h3>
              <p style={{ ...body, maxWidth: "34rem" }}>{check.text}</p>
            </div>
          ))}
        </div>
        <CtaRow href={FORM_ANCHOR} label={CTA.industry(industry.noun)} />
      </Section>

      {/* 4. A list of links vs a short answer, for this industry, with made-up data. */}
      <Section id="the-shift" labelledBy="shift-title" tint width="wide">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-x-6 gap-y-8">
          <div className="lg:col-span-4">
            <h2 id="shift-title" style={{ ...h2, fontSize: "var(--step-5)" }}>A search gives a list. An AI assistant gives a short answer.</h2>
            <p style={muted}>A search shows a list of {industry.audience} to compare. An AI assistant can reply with one answer that names only a few. Nobody can promise yours will be one of them.</p>
            <div style={{ marginTop: "var(--space-3)" }}>
              <SampleLabel extra="the businesses, links and answer here are invented" />
            </div>
          </div>
          <div className="lg:col-span-4 lg:col-start-5">
            <SearchResultsMock data={industry.shift.search} />
          </div>
          <div className="lg:col-span-4 lg:pt-16 lg:hidden">
            <ChatAnswerMock data={industry.shift.answer} caption="An AI-style answer" />
          </div>
          <p className="hidden lg:block lg:col-span-4" style={{ ...body, alignSelf: "center" }}>
            Compare it with the AI-style answer near the top of this page: same made-up businesses, but a short answer that names only a few.
          </p>
        </div>
      </Section>

      {/* 5–6. Shared: how it works, the offer. */}
      <HowItWorksSection paidAudit={paidAudit} ctaHref={FORM_ANCHOR} />
      <OfferSection paidAudit={paidAudit} {...(health ? { healthText: HEALTH_PAGE_TEXT } : {})} />

      {/* 7. The full free-check form, with the trade filled in. */}
      <section id="free-check" aria-labelledby="find-out-title" className="gv-on-dark" style={{ background: "var(--color-accent-deepest)", paddingTop: "var(--space-section)", paddingBottom: "var(--space-section)" }}>
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 lg:grid-cols-12 gap-x-6 gap-y-8 items-start">
          <div className="lg:col-span-5">
            <h2 id="find-out-title" style={{ ...h2, color: "#fff" }}>Find out what AI says about your {industry.noun}</h2>
            <p style={{ fontSize: "var(--step-2)", color: "var(--color-on-dark-92)", lineHeight: 1.65, margin: 0 }}>
              Your trade is already picked. {freeCheckBandLine()}
            </p>
            <p style={{ marginTop: "var(--space-3)", fontSize: "var(--step-2)", color: "var(--color-on-dark-92)" }}>
              Rather speak to a person? <BookLink light />
            </p>
          </div>
          <div className="lg:col-span-6 lg:col-start-7">
            <ScorecardForm id="check" paidAudit={paidAudit} defaultTrade={scorecardTrade} />
          </div>
        </div>
      </section>

      {/* 8. Industry FAQ (no FAQ rich-result markup on these pages). */}
      <Section id="industry-faq" labelledBy="faq-title" width="wide">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-x-6 gap-y-6">
          <div className="lg:col-span-4">
            <div className="lg:sticky" style={{ top: "6rem" }}>
              <h2 id="faq-title" style={h2}>Questions from {industry.audience}</h2>
              <p style={muted}>
                Something else? Email <a href={`mailto:${SITE.email}`} className="gv-link">{SITE.email}</a>
              </p>
            </div>
          </div>
          <div className="lg:col-span-7 lg:col-start-6" style={{ borderTop: "1px solid var(--color-border-strong)" }}>
            {industry.faqs.map((item, i) => (
              <details key={item.q} open={i === 0} className="gv-faq">
                <summary>{item.q}</summary>
                <p>{item.a}</p>
              </details>
            ))}
          </div>
        </div>
      </Section>

      {/* 9. Advertising rules, for regulated industries. */}
      {industry.rules ? (
        <Section id="advertising-rules" labelledBy="rules-title" tint width="narrow">
          <div style={{ paddingLeft: "var(--space-3)", borderLeft: "3px solid var(--color-text)" }}>
            <h2 id="rules-title" style={{ ...h3, fontSize: "var(--step-4)", fontWeight: 700 }}>Your industry&apos;s advertising rules</h2>
            <p style={{ ...body, color: "var(--color-text)" }}>{industry.rules.lead}</p>
            <p style={{ ...body, marginTop: "0.6rem" }}>{industry.rules.detail}</p>
            <p style={{ marginTop: "0.8rem" }}>
              <a href="/terms" className="gv-link">Read the Terms</a>
            </p>
          </div>
        </Section>
      ) : null}

      {/* 10. Other industries: plain links, kept for internal linking. */}
      <Section id="other-industries" labelledBy="other-title" width="wide" tint={!industry.rules}>
        <h2 id="other-title" style={{ ...h2, fontSize: "var(--step-5)" }}>AI visibility for other local businesses</h2>
        <ul className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-x-6" style={{ listStyle: "none", padding: 0, margin: "var(--space-3) 0 0" }}>
          {related.map((r) => (
            <li key={r.slug}>
              <a href={industryPath(r.slug)} className="gv-row-link" data-related-industry="">
                <IndustryIcon name={r.icon} size={20} />
                <span>{r.name}</span>
                <ArrowRight size={14} weight="bold" aria-hidden="true" className="gv-row-arrow" />
              </a>
            </li>
          ))}
        </ul>
        <p style={{ marginTop: "var(--space-3)" }}>
          <a href={INDUSTRIES_PATH} className="gv-link">View all industries</a>
        </p>
      </Section>
    </div>
  );
}
