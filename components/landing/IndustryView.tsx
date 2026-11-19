import type { CSSProperties } from "react";
import { ChatCircleText, CheckCircle, ArrowRight, Scales } from "@phosphor-icons/react/dist/ssr";
import HeroCheck from "@/components/home/HeroCheck";
import { CompareSection, HowItWorksSection, MethodSection, PlansSection, WhySection, body, h3, tag, tile } from "@/components/home/sections";
import { BookLink, CtaRow, Section, display, eyebrow, h2, muted, primaryLink, textLink } from "@/components/home/ui";
import ChatAnswerMock from "@/components/visuals/ChatAnswerMock";
import SearchResultsMock from "@/components/visuals/SearchResultsMock";
import SampleLabel from "@/components/visuals/SampleLabel";
import { SITE } from "@/lib/site";
import { INDUSTRIES_PATH, getIndustry, industryPath, isHealthIndustry, type Industry } from "@/lib/landing/industries";
import { industryStructuredData } from "@/lib/landing/schema";
import IndustryIcon from "./IndustryIcon";
import RotatingWord from "./RotatingWord";

/** The in-page form the CTAs point to (the second hero-style form). */
const FORM_ANCHOR = "#find-out";

/** Health pages: the "Why GrowVera" tile in words that pass the clinic patterns (lib/clinicRules.ts). */
const HEALTH_PAGE_TILE = "For registered health practitioners, we check Australian health-advertising rules with you before anything is published, and nothing goes live without your written approval.";

const crumbLink: CSSProperties = { color: "var(--color-text-muted)", textUnderlineOffset: "3px" };

function Breadcrumbs({ industry }: { industry: Industry }) {
  return (
    <nav aria-label="Breadcrumb" style={{ marginBottom: "1.25rem" }}>
      <ol style={{ listStyle: "none", margin: 0, padding: 0, display: "flex", flexWrap: "wrap", gap: "0.4rem", fontSize: "0.88rem", color: "var(--color-text-muted)" }}>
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
  return (
    <div className="home-pad" style={{ background: "var(--color-bg)" }}>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(industryStructuredData(industry)) }} />

      {/* Hero: eyebrow, H1 with a rotating word, sub, step 1 of the free check */}
      <section id="hero" aria-labelledby="industry-title" style={{ paddingTop: "clamp(6rem, 11vw, 8rem)", paddingBottom: "clamp(3rem, 7vw, 5rem)", background: "radial-gradient(ellipse 80% 60% at 85% 10%, var(--color-accent-soft) 0%, transparent 70%), var(--color-bg)" }}>
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
          <Breadcrumbs industry={industry} />
          <div style={{ display: "flex", alignItems: "center", gap: "0.75rem", marginBottom: "0.9rem" }}>
            <IndustryIcon name={industry.icon} size={40} />
            <p style={{ ...eyebrow, margin: 0 }}>Built for {industry.audience}</p>
          </div>
          <h1 id="industry-title" style={{ fontFamily: display, fontSize: "clamp(2.2rem, 5.5vw, 4rem)", fontWeight: 900, lineHeight: 1.05, letterSpacing: "-0.04em", color: "var(--color-text)", margin: "0 0 1.1rem" }}>
            Do <RotatingWord words={industry.h1Words} style={{ color: "var(--color-accent)" }} /> recommend your {industry.noun}?
          </h1>
          <p style={{ ...muted, fontSize: "1.15rem", marginBottom: "1.6rem" }}>{industry.sub}</p>
          <HeroCheck trade={industry.trade} />
          <p style={{ marginTop: "1rem", fontSize: "0.95rem", color: "var(--color-text-muted)" }}>
            Rather talk first? <BookLink />
          </p>
        </div>
      </section>

      {/* What customers ask AI */}
      <Section id="customer-questions" labelledBy="asks-title" tint>
        <p style={eyebrow}>Customer questions</p>
        <h2 id="asks-title" style={h2}>What customers ask AI about {industry.topic}</h2>
        <p style={muted}>People type whole questions into AI assistants, with their problem, their suburb and what they want. These are examples of the kind of question the audit asks for {industry.audience}, written by GrowVera.</p>
        <ul className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4" style={{ listStyle: "none", padding: 0, margin: "2rem 0 0" }}>
          {industry.prompts.map((prompt) => (
            <li key={prompt} style={{ ...tile, display: "flex", gap: "0.75rem", alignItems: "flex-start" }}>
              <ChatCircleText size={22} weight="duotone" aria-hidden="true" style={{ flexShrink: 0, color: "var(--color-accent)", marginTop: "0.15rem" }} />
              <p style={{ ...body, color: "var(--color-text)", fontSize: "1rem" }}>&ldquo;{prompt}&rdquo;</p>
            </li>
          ))}
        </ul>
      </Section>

      {/* What we check */}
      <Section id="what-we-check" labelledBy="checks-title">
        <p style={eyebrow}>What we check</p>
        <h2 id="checks-title" style={h2}>What we check for {industry.audience}</h2>
        <p style={muted}>The Full AI Visibility Audit looks at these for your business, and the free check request is where it starts.</p>
        <ul className={`grid grid-cols-1 sm:grid-cols-2 ${industry.checks.length === 4 ? "lg:grid-cols-4" : "lg:grid-cols-3"} gap-4`} style={{ listStyle: "none", padding: 0, margin: "2rem 0 0" }}>
          {industry.checks.map((check) => (
            <li key={check.title} style={tile}>
              <CheckCircle size={24} weight="duotone" aria-hidden="true" style={{ color: "var(--color-accent)" }} />
              <h3 style={h3}>{check.title}</h3>
              <p style={body}>{check.text}</p>
            </li>
          ))}
        </ul>
        <CtaRow href={FORM_ANCHOR} />
      </Section>

      {/* The shift, for this industry, with made-up data */}
      <Section id="the-shift" labelledBy="shift-title" tint>
        <p style={eyebrow}>The shift</p>
        <h2 id="shift-title" style={h2}>From a page of links to a short answer</h2>
        <p style={muted}>
          A search shows a list of {industry.audience} to compare. An AI assistant can reply with one short answer that names only a few. Clear, consistent public information can improve your chances of being one of them. Nobody can promise it.
        </p>
        <div style={{ margin: "1.25rem 0 0" }}>
          <SampleLabel extra="the businesses, links and answer below are invented" />
        </div>
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 items-start" style={{ marginTop: "1.25rem" }}>
          <SearchResultsMock data={industry.shift.search} />
          <ChatAnswerMock data={industry.shift.answer} caption="An AI-style answer" />
        </div>
      </Section>

      {/* Shared: how it works, method, why GrowVera */}
      <HowItWorksSection />
      <MethodSection paidAudit={paidAudit} ctaHref={FORM_ANCHOR} />
      <WhySection {...(health ? { healthText: HEALTH_PAGE_TILE } : {})} />

      {/* Second form */}
      <section id="find-out" aria-labelledby="find-out-title" style={{ background: "var(--color-bg-section)", paddingTop: "clamp(3.5rem, 8vw, 6rem)", paddingBottom: "clamp(3.5rem, 8vw, 6rem)" }}>
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
          <p style={eyebrow}>Free AI visibility check</p>
          <h2 id="find-out-title" style={h2}>Find out what AI says about your {industry.noun}</h2>
          <p style={{ ...muted, marginBottom: "1.5rem" }}>Start with your business name and suburb. The next step is the full form, with your trade already filled in.</p>
          <HeroCheck idPrefix="again" trade={industry.trade} title={`Check my ${industry.noun}`} />
        </div>
      </section>

      <CompareSection />
      <PlansSection paidAudit={paidAudit} />

      {/* Industry FAQ (no FAQ rich-result markup on these pages) */}
      <Section id="industry-faq" labelledBy="faq-title">
        <div className="grid grid-cols-1 lg:grid-cols-[18rem_1fr] gap-8">
          <div>
            <p style={eyebrow}>FAQ</p>
            <h2 id="faq-title" style={h2}>Questions from {industry.audience}</h2>
            <p style={{ ...muted, fontSize: "0.98rem" }}>
              Something else? Email <a href={`mailto:${SITE.email}`} style={textLink}>{SITE.email}</a>
            </p>
          </div>
          <div style={{ display: "grid", gap: "0.6rem" }}>
            {industry.faqs.map((item, i) => (
              <details key={item.q} open={i === 0} className="gv-faq">
                <summary>{item.q}</summary>
                <p>{item.a}</p>
              </details>
            ))}
          </div>
        </div>
      </Section>

      {/* Advertising rules, for regulated industries */}
      {industry.rules ? (
        <Section id="advertising-rules" labelledBy="rules-title" tint narrow>
          <div style={{ ...tile, display: "flex", gap: "1rem", alignItems: "flex-start", border: "1.5px solid var(--color-accent-border-vivid)" }}>
            <Scales size={28} weight="duotone" aria-hidden="true" style={{ flexShrink: 0, color: "var(--color-accent-deep)", marginTop: "0.2rem" }} />
            <div>
              <h2 id="rules-title" style={{ ...h3, fontSize: "1.4rem", marginTop: 0 }}>Your industry&apos;s advertising rules</h2>
              <p style={{ ...body, color: "var(--color-text)", fontSize: "1rem" }}>{industry.rules.lead}</p>
              <p style={{ ...body, marginTop: "0.6rem" }}>{industry.rules.detail}</p>
              <p style={{ marginTop: "0.8rem" }}>
                <a href="/terms" style={textLink}>Read the Terms</a>
              </p>
            </div>
          </div>
        </Section>
      ) : null}

      {/* Other industries */}
      <Section id="other-industries" labelledBy="other-title" tint={!industry.rules}>
        <p style={eyebrow}>Other industries</p>
        <h2 id="other-title" style={h2}>AI visibility for other local businesses</h2>
        <ul className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3" style={{ listStyle: "none", padding: 0, margin: "1.75rem 0 0" }}>
          {related.map((r) => (
            <li key={r.slug}>
              <a href={industryPath(r.slug)} className="gv-industry-link">
                <IndustryIcon name={r.icon} size={36} />
                <span>{r.name}</span>
              </a>
            </li>
          ))}
        </ul>
        <p style={{ marginTop: "1.5rem" }}>
          <a href={INDUSTRIES_PATH} style={textLink}>View all industries</a>
        </p>
      </Section>

      {/* Closing band */}
      <section aria-labelledby="close-title" style={{ paddingTop: "clamp(3.5rem, 8vw, 6rem)", paddingBottom: "clamp(3.5rem, 8vw, 6rem)" }}>
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
          <div style={{ background: "var(--color-accent-deepest)", borderRadius: "2rem", padding: "clamp(1.5rem, 5vw, 3.5rem)", textAlign: "center" }}>
            <p style={{ ...tag, color: "var(--color-on-dark-80)" }}>Free AI visibility check</p>
            <h2 id="close-title" style={{ ...h2, color: "#fff", marginTop: "0.75rem" }}>See how AI assistants answer for your {industry.noun}</h2>
            <p style={{ fontSize: "1.05rem", color: "var(--color-on-dark-92)", lineHeight: 1.65, maxWidth: "36rem", margin: "0 auto" }}>
              It is free and needs no logins. A request is not a finished report, and there is no promised turnaround.
            </p>
            <div style={{ display: "flex", flexWrap: "wrap", gap: "1rem 1.5rem", alignItems: "center", justifyContent: "center", marginTop: "1.75rem" }}>
              <a href={FORM_ANCHOR} style={{ ...primaryLink, background: "#fff", color: "var(--color-accent-deepest)" }}>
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
