import Image from "next/image";
import { ArrowRight, Check, Phone } from "@phosphor-icons/react/dist/ssr";
import ScorecardForm, { ScorecardRiskNote, type ScorecardTrade } from "@/components/ScorecardForm";
import { StepsPricingSection } from "@/components/home/sections";
import { BookLink, CastHead, CTA, Eyebrow, Section, SectionHead, body, h1, h2, h3, muted } from "@/components/home/ui";
import Breadcrumbs from "@/components/Breadcrumbs";
import CastChip, { type CastName } from "@/components/motion/CastChip";
import Reveal from "@/components/motion/Reveal";
import ChatAnswerMock from "@/components/visuals/ChatAnswerMock";
import SearchResultsMock from "@/components/visuals/SearchResultsMock";
import { SITE } from "@/lib/site";
import { getIndustry, isHealthIndustry, type Industry } from "@/lib/landing/industries";
import { industryStructuredData } from "@/lib/landing/schema";
import IndustryIcon from "./IndustryIcon";

/** The closing form with the trade filled in, the nearest form for CTAs in the bottom half. */
const CLOSING_FORM = "#check";

/** Health pages: the risk-reversal item in words that pass the clinic patterns (src/lib/clinicRules.ts). */
const HEALTH_PAGE_TEXT = "For registered health practitioners, we check Australian health-advertising rules with you before anything is published, and nothing goes live without your written approval.";

/** The trade's own characters lead the row in the closing band. */
const CAST_ORDER: Record<"solar" | "hvac", readonly CastName[]> = {
  solar: ["sunny", "volt", "ping", "starla", "breeze"],
  hvac: ["breeze", "ping", "starla", "sunny", "volt"],
};

export default function IndustryView({ industry, paidAudit = false }: { industry: Industry; paidAudit?: boolean }) {
  const related = industry.related.map((slug) => getIndustry(slug)).filter((i): i is Industry => Boolean(i));
  const health = isHealthIndustry(industry);
  /** The Scorecard's trade string for this page (pipeline/aeo/prompts.ts): HVAC or Solar & Battery. */
  const scorecardTrade: ScorecardTrade = industry.slug === "hvac" ? "air conditioning installer" : "solar installer";
  const dated = industry.dated;
  const datedChecked = dated ? new Date(`${dated.checkedOn}T00:00:00Z`).toLocaleDateString("en-AU", { day: "numeric", month: "long", year: "numeric", timeZone: "UTC" }) : "";
  return (
    <div style={{ background: "var(--color-bg)" }}>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(industryStructuredData(industry)) }} />

      {/* 1. Hero: the trade, one line on the three checks, then step 1 of the form. */}
      <section id="hero" aria-labelledby="industry-title" style={{ paddingTop: "clamp(6rem, 10vw, 8rem)", paddingBottom: "var(--space-4)" }}>
        <div className="gv-container grid grid-cols-1 lg:grid-cols-12 gap-x-12 gap-y-8 items-start">
          <div className="lg:col-span-7">
            <Breadcrumbs items={[{ name: "Home", href: "/" }, { name: industry.name }]} />
            <p style={{ display: "flex", alignItems: "center", gap: "0.5rem", fontFamily: "var(--font-display)", fontSize: "1rem", fontWeight: 600, color: "var(--color-accent-deep)", margin: "0 0 var(--space-2)" }}>
              <IndustryIcon name={industry.icon} size={22} />
              Built for {industry.audience}
            </p>
            <h1 id="industry-title" style={h1}>{industry.h1}</h1>
            {/* Answer first: who it is for, the problem, what the Scorecard shows (at most 60 words). */}
            <p data-hero-answer="" style={{ ...body, maxWidth: "38rem", margin: "0 0 var(--space-3)" }}>{industry.sub}</p>
            <div className="flex flex-wrap items-center gap-3">
              <a href="#hero-check" className="gv-btn">
                {CTA.hero}
                <ArrowRight size={15} weight="bold" aria-hidden="true" />
              </a>
              <a href={SITE.phoneHref} className="gv-btn gv-btn--ghost" aria-label={`Call GrowVera on ${SITE.phone}`}>
                <Phone size={16} weight="bold" aria-hidden="true" /> {SITE.phone}
              </a>
            </div>
            <ScorecardRiskNote />
            {/* The existing honest-limit sentence, moved up from the FAQ. */}
            <p style={{ ...muted, fontSize: "0.9rem", margin: "0.75rem 0 0", maxWidth: "38rem" }}>{industry.limit}</p>
            {/* Four deliverables, the same three checks the Scorecard runs plus the fix order. No results. */}
            <ul aria-label="What the Scorecard covers" style={{ listStyle: "none", margin: "1.25rem 0 0", padding: 0, display: "grid", gap: "0.55rem" }}>
              {industry.heroTicks.map((t) => (
                <li key={t} style={{ ...body, display: "flex", gap: "0.6rem", alignItems: "flex-start", color: "var(--color-text)" }}>
                  <span aria-hidden="true" style={{ flex: "0 0 auto", marginTop: "0.2rem", width: "1.25rem", height: "1.25rem", borderRadius: "999px", background: "var(--ink-900)", color: "#fff", display: "grid", placeItems: "center" }}>
                    <Check size={12} weight="bold" />
                  </span>
                  {t}
                </li>
              ))}
            </ul>
          </div>
          {/* The form sits right of the copy on desktop, in the brand-green frame, and follows it on a phone. The hero button jumps here. */}
          <div className="lg:col-span-5">
            <div style={{ borderRadius: "calc(var(--radius-1) + 6px)", padding: "6px", background: "var(--accent-brand)", boxShadow: "var(--shadow-e2)", position: "relative", zIndex: 0 }}>
              <ScorecardForm id="hero-check" defaultTrade={scorecardTrade} />
            </div>
          </div>
        </div>
      </section>

      {/* Editorial photo band: an illustrative image, captioned once, never shown as a client job. */}
      <figure className="gv-container" style={{ margin: "0 auto", paddingBottom: "var(--space-section)" }}>
        <div style={{ position: "relative", aspectRatio: "21 / 9", borderRadius: "var(--radius-1)", overflow: "hidden", background: "var(--color-bg-section)" }}>
          <Image src={industry.photo.src} alt={industry.photo.alt} fill sizes="(min-width: 1280px) 1200px, 100vw" style={{ objectFit: "cover", objectPosition: "center 60%" }} />
        </div>
        <figcaption style={{ fontSize: "11px", color: "var(--color-text-muted)", marginTop: "0.5rem" }}>Illustrative AI-generated image, not a client job.</figcaption>
      </figure>

      {/* The problem, then what it costs: one angle per page (industry.problem). */}
      <Section id="the-problem" labelledBy="problem-title" width="narrow">
        <Eyebrow>The problem</Eyebrow>
        <h2 id="problem-title" style={h2}>{industry.problem.title}</h2>
        {industry.problem.paras.map((para) => (
          <p key={para} style={{ ...body, margin: "1rem 0 0" }}>{para}</p>
        ))}
      </Section>

      {/* The worked example: round numbers, labelled as an example, with the shared-enquiry economics under it. */}
      <Section id="enquiry-value" labelledBy="worked-title" width="narrow" tint>
        <Eyebrow>Worked example</Eyebrow>
        <p style={{ display: "inline-block", fontSize: "0.85rem", fontWeight: 700, color: "var(--color-accent-deep)", border: "1.5px solid var(--color-accent)", borderRadius: 999, padding: "0.15rem 0.75rem", margin: "0 0 0.75rem" }}>{industry.worked.badge}</p>
        <h2 id="worked-title" style={h2}>{industry.worked.title}</h2>
        {industry.worked.paras.map((para) => (
          <p key={para} style={{ ...body, margin: "1rem 0 0" }}>{para}</p>
        ))}
        <dl style={{ margin: "1.5rem 0 0" }}>
          {industry.worked.rows.map((row) => (
            <div key={row.label} style={{ display: "grid", gridTemplateColumns: "minmax(0, 1fr) auto", gap: "0.25rem 1.25rem", padding: "0.7rem 0", borderTop: "1px solid var(--color-border)" }}>
              <dt style={{ ...body, margin: 0 }}>{row.label}</dt>
              <dd className="tnum" style={{ margin: 0, fontWeight: 700, color: "var(--color-text)", textAlign: "right" }}>{row.value}</dd>
            </div>
          ))}
        </dl>
        <p style={{ ...muted, fontSize: "0.85rem", marginTop: "0.75rem" }}>{industry.worked.label}</p>
        <p style={{ ...body, margin: "1.5rem 0 0" }}>{industry.worked.shared.text}</p>
        {industry.worked.shared.source ? (
          <p style={{ ...muted, fontSize: "0.85rem", marginTop: "0.5rem" }}>
            Source:{" "}
            <a href={industry.worked.shared.source.href} target="_blank" rel="noopener noreferrer" className="gv-link">
              {industry.worked.shared.source.label}<span className="sr-only"> (opens in a new tab)</span>
            </a>
            , {industry.worked.shared.source.date}, checked {industry.worked.shared.source.checked}. {industry.worked.shared.source.scope}
          </p>
        ) : null}
      </Section>

      {/* 2. What homeowners check before they call you back: the three Scorecard checks. */}
      <Section id="what-homeowners-check" labelledBy="checks-title" tint>
        <CastHead loop="starla" id="checks-title" eyebrow="Two checks plus a bonus" title={industry.checksTitle} intro={industry.checksIntro} />
        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
          {industry.checks.map((check, i) => (
            <Reveal key={check.title} className="gv-e1" delay={i * 80} style={{ padding: "clamp(1.25rem, 3vw, 1.6rem)" }}>
              <span aria-hidden="true" className="gv-timeline-node" style={{ marginBottom: "0.9rem" }}>{i + 1}</span>
              <h3 style={{ ...h3, fontFamily: "var(--font-display)", fontSize: "var(--step-4)", fontWeight: 700 }}>{check.title}</h3>
              <p style={body}>{check.text}</p>
            </Reveal>
          ))}
        </div>
      </Section>

      {/* 3. A list of links vs a short answer, for this industry, with made-up data. */}
      <Section id="the-shift" labelledBy="shift-title">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-x-10 gap-y-8 items-center">
          <div className="lg:col-span-4">
            <Eyebrow>Search list or AI answer</Eyebrow>
            <h2 id="shift-title" style={{ ...h2, fontSize: "var(--step-5)" }}>{industry.shiftTitle}</h2>
            <p style={{ ...muted, marginTop: "1rem" }}>{industry.shiftNote}</p>
          </div>
          <div className="lg:col-span-5">
            <SearchResultsMock data={industry.shift.search} />
          </div>
          <div className="lg:hidden">
            <ChatAnswerMock data={industry.shift.answer} caption="An AI-style answer" />
          </div>
          <p className="hidden lg:block lg:col-span-3" style={{ ...body, paddingLeft: "1.25rem", borderLeft: "2px solid var(--color-accent)" }}>
            {industry.shiftAside}
          </p>
        </div>
      </Section>

      {/* 3b. A dated hook (rebates, incentives), only for trades that have one. Every fact is sourced and dated. */}
      {dated ? (
        <Section id="dates" labelledBy="dates-title" width="narrow">
          <Eyebrow>Dates to know</Eyebrow>
          <h2 id="dates-title" style={h2}>{dated.title}</h2>
          <p style={{ ...body, margin: "1rem 0 1.5rem" }}>{dated.intro}</p>
          <dl style={{ margin: 0 }}>
            {dated.items.map((item) => (
              <div key={item.when} style={{ display: "grid", gridTemplateColumns: "minmax(9rem, auto) 1fr", gap: "0.25rem 1.25rem", padding: "0.9rem 0", borderTop: "1px solid var(--color-border)" }}>
                <dt style={{ fontWeight: 700, color: "var(--color-text)" }}>{item.when}</dt>
                <dd style={{ ...body, margin: 0 }}>{item.text}</dd>
              </div>
            ))}
          </dl>
          <p style={{ ...muted, fontSize: "0.85rem", marginTop: "1rem" }}>
            Checked <time dateTime={dated.checkedOn}>{datedChecked}</time>. Sources: {dated.sources.map((s, i) => (
              <span key={s.href}>
                {i > 0 ? ", " : null}
                <a href={s.href} target="_blank" rel="noopener noreferrer" className="gv-link">
                  {s.label}<span className="sr-only"> (opens in a new tab)</span>
                </a>
              </span>
            ))}.
          </p>
          {dated.link ? (
            <p style={{ marginTop: "1rem" }}>
              <a href={dated.link.href} className="gv-link gv-link-arrow">
                {dated.link.label}
                <ArrowRight size={14} weight="bold" aria-hidden="true" />
              </a>
            </p>
          ) : null}
        </Section>
      ) : null}

      {/* 3c. After the enquiry: what the monthly plans do and the funnel steps reported each month. */}
      {industry.followUp ? (
        <Section id="after-the-enquiry" labelledBy="follow-up-title" width="narrow" style={{ borderTop: "1px solid var(--color-border)" }}>
          <Eyebrow>{industry.followUp.eyebrow}</Eyebrow>
          <h2 id="follow-up-title" style={h2}>{industry.followUp.title}</h2>
          {industry.followUp.paras.map((para) => (
            <p key={para} style={{ ...body, margin: "1rem 0 0" }}>{para}</p>
          ))}
          <h3 style={{ ...h3, margin: "1.75rem 0 0.75rem" }}>{industry.followUp.stepsTitle}</h3>
          <ol style={{ display: "flex", flexWrap: "wrap", gap: "0.5rem", listStyle: "none", margin: 0, padding: 0 }}>
            {industry.followUp.steps.map((step, i) => (
              <li key={step} style={{ fontSize: "0.92rem", fontWeight: 600, color: "var(--color-accent-deep)", background: "var(--color-accent-soft)", borderRadius: 999, padding: "0.3rem 0.8rem" }}>
                <span className="tnum">{i + 1}.</span> {step}
              </li>
            ))}
          </ol>
          <p style={{ ...muted, margin: "0.9rem 0 0" }}>{industry.followUp.stepsNote}</p>
        </Section>
      ) : null}

      {/* 4. Shared with home: how it works and what it costs. */}
      <StepsPricingSection copy={industry.stepsCopy} ctaHref={CLOSING_FORM} loop={industry.slug === "hvac" ? "breeze" : "sunny"} tint />

      {/* 7. Industry FAQ, mirrored in FAQPage JSON-LD (src/lib/landing/schema.ts). */}
      <Section id="industry-faq" labelledBy="faq-title">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-x-10 gap-y-6">
          <div className="lg:col-span-4">
            <div className="lg:sticky" style={{ top: "6rem" }}>
              <h2 id="faq-title" style={h2}>{industry.faqTitle}</h2>
              {/* The quotable short answer, as the section's lead: one Q&A style on the page (the accordion). */}
              <p data-answer-block="" style={{ ...body, margin: "1rem 0 0" }}>{industry.answer.a}</p>
              <p style={{ ...muted, marginTop: "1.25rem" }}>
                Something else? Email <a href={`mailto:${SITE.email}`} className="gv-link">{SITE.email}</a>
              </p>
            </div>
          </div>
          <div className="lg:col-span-8" style={{ borderTop: "1px solid var(--color-border-strong)" }}>
            {industry.faqs.map((item, i) => (
              <details key={item.q} open={i === 0} className="gv-faq">
                <summary>{item.q}</summary>
                <p>{item.a}</p>
              </details>
            ))}
          </div>
        </div>
      </Section>

      {/* 8. Advertising rules, for regulated industries. */}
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

      {/* The full form, with the trade filled in: the last thing on the page before related links. */}
      <section id="free-check" aria-labelledby="find-out-title" className="gv-on-dark gv-section" style={{ background: "var(--color-accent)" }}>
        <div className="gv-container grid grid-cols-1 lg:grid-cols-12 gap-x-10 gap-y-8 items-center">
          <div className="lg:col-span-5">
            <div aria-hidden="true" style={{ display: "flex", gap: "0.6rem", marginBottom: "1.5rem" }}>
              {CAST_ORDER[industry.slug === "hvac" ? "hvac" : "solar"].map((name, i) => (
                <CastChip key={name} name={name} size={52} phase={i / 5} ring />
              ))}
            </div>
            <h2 id="find-out-title" style={{ ...h2, color: "#fff" }}>Get your free Scorecard for your {industry.noun}</h2>
            <p style={{ fontSize: "var(--step-2)", color: "var(--color-on-dark-92)", lineHeight: 1.65, margin: "1rem 0 0" }}>
              {industry.closingLine}
            </p>
            <p style={{ marginTop: "var(--space-3)", fontSize: "var(--step-2)", color: "var(--color-on-dark-92)" }}>
              Rather speak to a person? <BookLink light />
            </p>
          </div>
          <div className="lg:col-span-7">
            <ScorecardForm id="check" paidAudit={paidAudit} defaultTrade={scorecardTrade} />
          </div>
        </div>
      </section>

      {/* The other installer page and the method, for internal linking: one row, not a sparse grid. */}
      <section id="related-pages" aria-labelledby="related-title" style={{ padding: "2.5rem 0" }}>
        <div className="gv-container flex flex-col md:flex-row md:items-center" style={{ gap: "1rem 2.5rem" }}>
          <h2 id="related-title" style={{ ...h3, fontFamily: "var(--font-display)", fontWeight: 700, margin: 0, whiteSpace: "nowrap" }}>{industry.relatedTitle}</h2>
          <ul className="flex flex-col sm:flex-row flex-wrap" style={{ listStyle: "none", padding: 0, margin: 0, gap: "0.5rem 2rem" }}>
            {related.map((r) => (
              <li key={r.slug}>
                <a href={r.path} className="gv-link gv-link-arrow" data-related-industry="">
                  <IndustryIcon name={r.icon} size={18} />
                  {r.name} installer marketing
                  <ArrowRight size={14} weight="bold" aria-hidden="true" />
                </a>
              </li>
            ))}
            <li>
              <a href="/leads-going-cold" className="gv-link gv-link-arrow">Why quotes go quiet and how to follow up <ArrowRight size={14} weight="bold" aria-hidden="true" /></a>
            </li>
            <li>
              <a href="/how-we-check" className="gv-link gv-link-arrow">How the free Scorecard is checked <ArrowRight size={14} weight="bold" aria-hidden="true" /></a>
            </li>
            <li>
              <a href="/seo-vs-ai-search" className="gv-link gv-link-arrow">SEO and AI search, explained <ArrowRight size={14} weight="bold" aria-hidden="true" /></a>
            </li>
          </ul>
        </div>
      </section>
    </div>
  );
}
