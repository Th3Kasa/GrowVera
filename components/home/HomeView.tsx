import { ChatText, CheckCircle, DeviceMobile, Lightning, Star, XCircle } from "@phosphor-icons/react/dist/ssr";
import FounderNote from "@/components/FounderNote";
import Reveal from "@/components/motion/Reveal";
import ScorecardForm from "@/components/ScorecardForm";
import StakeEstimator from "@/components/StakeEstimator";
import StatFigure from "@/components/StatFigure";
import PlanCards from "@/components/PlanCards";
import ChatAnswerMock from "@/components/visuals/ChatAnswerMock";
import ScorecardSample from "@/components/visuals/ScorecardSample";
import SearchResultsMock from "@/components/visuals/SearchResultsMock";
import { GST_LINE, getPlan, planPriceLabel } from "@/lib/plans";
import { getStat } from "@/lib/publicStats";
import { faqStructuredData } from "@/lib/tiers";
import { SITE } from "@/lib/site";
import { BookLink, CTA, Eyebrow, RunCheck, Section, SectionHead, body, h1, h2, h3, lead, muted } from "./ui";

/**
 * Homepage, ten sections in order. One primary action, "Get my free Scorecard"
 * (the form, #check), and one secondary, "Talk to Basem" (/book). The pitch is what
 * a homeowner sees when they look an installer up, not a promise of results.
 */

const overhaulPlan = getPlan("overhaul");
const capturePlan = getPlan("capture");

/** The six questions on the home page. Exactly these; FAQPage data is built from them. */
const HOME_FAQS: readonly { q: string; a: string }[] = [
  { q: "How long does the free Scorecard take?", a: "Not instant. Basem checks it by hand and emails it. No fixed number of days." },
  { q: "Does the Scorecard check how fast I reply to leads?", a: "No. That is for the call." },
  { q: "Do I need to give you website or Google logins?", a: "No." },
  { q: "Can you promise more installs or a #1 ranking?", a: "No. Nobody honestly can. We fix what homeowners see and how enquiries are followed up." },
  { q: "Who actually does the work?", a: "Basem does." },
  { q: "Is there a long-term lock-in?", a: "Monthly plans have a 3-month minimum, then month to month. Cancel by email, with no exit fee." },
];

const BEFORE = [
  "Phone number not tap-to-call on mobile.",
  "Quote button below the fold.",
  "Fewer Google reviews than nearby installers.",
  "No LocalBusiness structured data.",
];

const AFTER = [
  "Tap-to-call and a “Get a quote” button at the top on mobile.",
  "A clear enquiry and quote follow-up flow.",
  "A simple system to ask for genuine Google reviews.",
  "LocalBusiness structured data and clear service areas.",
];

/** What a homeowner checks before calling an installer back: the three parts of the Scorecard. */
const LOOKUPS = [
  { icon: DeviceMobile, title: "Your website on a phone", text: "Can they tap to call, and is the quote button near the top?" },
  { icon: Star, title: "Your Google reviews", text: "How your rating and review count sit next to installers nearby." },
  { icon: ChatText, title: "AI answers", text: "Whether AI assistants name you when a homeowner asks for an installer in your area." },
] as const;

const STEPS = [
  { title: "Free Scorecard", price: "A$0", text: "Business name, suburb and email. Basem checks it by hand." },
  { title: "Quick call", price: "Optional", text: "We go through your Scorecard and how quotes are followed up today." },
  { title: overhaulPlan.name, price: `${planPriceLabel(overhaulPlan)} one-off, no GST added`, text: "Work list agreed in writing before you pay." },
  { title: "Monthly plan", price: "Optional", text: `From ${planPriceLabel(capturePlan)} a month, no GST added. Start within 14 days and the Conversion Fix comes off month 1.` },
] as const;

/** One reassurance block for the whole page (the plan cards here skip their own trust bar). */
const RISKS = [
  { title: "Written approval first", text: "Nothing is published until you approve the wording in writing." },
  { title: "Written scope before you pay", text: "Every paid plan starts with a call and a written scope." },
  { title: "Conversion Fix credited", text: `${planPriceLabel(overhaulPlan)}, no GST added, comes off month 1 if you start within 14 days.` },
  { title: "No lock-in after month 3", text: "No fake reviews, no paid links, and no exit fee." },
] as const;

const card = { padding: "clamp(1.25rem, 3vw, 1.75rem)" } as const;

export default function HomeView({ paidAudit = false }: { paidAudit?: boolean }) {
  const firstQuote = getStat("first-quote");
  const leadPrice = getStat("solarquotes-lead");

  return (
    <div style={{ background: "var(--color-bg)" }}>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(faqStructuredData(HOME_FAQS)) }} />

      {/* 1. Hero: the question and step 1 of the free Scorecard. Both columns end level. */}
      <section id="hero" aria-labelledby="home-title" style={{ position: "relative", zIndex: 1, paddingTop: "clamp(6.5rem, 11vw, 8.5rem)", paddingBottom: "var(--space-section)" }}>
        <div className="gv-container grid grid-cols-1 lg:grid-cols-12 gap-x-10 gap-y-8 items-stretch">
          <div className="lg:col-span-7">
            <Eyebrow>For Solar &amp; Battery and HVAC installers</Eyebrow>
            <h1 id="home-title" style={h1}>
              How many of the leads you buy <span className="gv-mark">actually turn into installs</span>?
            </h1>
            <p style={{ ...lead, margin: "1.1rem 0 var(--space-4)" }}>
              A free Scorecard, checked by Basem. See what homeowners find when they look you up: your mobile quote path, your Google reviews next to nearby installers, and AI answers.
            </p>
            <ScorecardForm id="check" paidAudit={paidAudit} />
          </div>
          {/* Desktop only: on mobile the mock would push the form below the fold. */}
          <div className="hidden lg:flex lg:col-span-5 flex-col" style={{ gap: "1.25rem", paddingTop: "2.25rem" }}>
            <SearchResultsMock />
            <div style={{ border: "1px solid var(--color-border-strong)", borderRadius: "var(--radius-1)", background: "var(--color-bg-card)", padding: "1.25rem 1.4rem" }}>
              <p style={{ margin: "0 0 0.8rem", fontFamily: "var(--font-display)", fontSize: "1.05rem", fontWeight: 700, color: "var(--color-text)" }}>What your Scorecard covers</p>
              <ul style={{ listStyle: "none", margin: 0, padding: 0, display: "grid", gap: "0.75rem" }}>
                {LOOKUPS.map(({ icon: Icon, title, text }) => (
                  <li key={title} style={{ display: "grid", gridTemplateColumns: "1.5rem 1fr", gap: "0.7rem", alignItems: "start" }}>
                    <Icon size={20} aria-hidden="true" style={{ color: "var(--color-accent-deep)", marginTop: "0.1rem" }} />
                    <span style={{ fontSize: "0.92rem", lineHeight: 1.45, color: "var(--color-text-body)" }}>
                      <b style={{ fontWeight: 600, color: "var(--color-text)" }}>{title}.</b> {text}
                    </span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      </section>

      {/* 2. The pain: two published figures, then the takeaway as one callout. */}
      <Section id="why" labelledBy="why-title" tint>
        <SectionHead id="why-title" eyebrow="The race for a bought lead" title="A bought lead is a race, and homeowners check you before they reply." />
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          <Reveal className="gv-e1" style={card}>
            <StatFigure stat={firstQuote} size="small" />
          </Reveal>
          <Reveal className="gv-e1" style={card} delay={80}>
            <StatFigure stat={leadPrice} size="small" />
          </Reveal>
        </div>
        <Reveal className="gv-callout" style={{ marginTop: "1.25rem" }}>
          <Lightning size={22} weight="fill" aria-hidden="true" style={{ color: "var(--color-accent)", flexShrink: 0, marginTop: "0.15rem" }} />
          <p style={{ margin: 0, fontSize: "var(--step-3)", lineHeight: 1.45, color: "var(--color-text)", fontWeight: 600 }}>
            Speed gets you in the race. What homeowners see when they look you up decides whether they pick up.
          </p>
        </Reveal>
      </Section>

      {/* 3. The calculator: the visitor's own numbers; the next step sits under the result. */}
      <Section id="calculator" labelledBy="calculator-title">
        <SectionHead id="calculator-title" eyebrow="Your own numbers" title="What are leads that go cold worth to you?" intro="Change any number. Nothing you type is sent anywhere." />
        <StakeEstimator cta={{ href: "#check", label: CTA.problem }} />
      </Section>

      {/* 4. How homeowners check an installer, beside a sample AI answer. */}
      <Section id="how-homeowners-check" labelledBy="solution-title" style={{ borderTop: "1px solid var(--color-border)" }}>
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-x-10 gap-y-8 items-center">
          <div className="lg:col-span-6">
            <Eyebrow>How homeowners check you</Eyebrow>
            <h2 id="solution-title" style={h2}>Before they call back, homeowners look you up.</h2>
            <p style={{ ...body, margin: "1rem 0 1.5rem", maxWidth: "34rem" }}>
              A homeowner with three quotes on the table searches each installer, reads the reviews and, more and more, asks an AI assistant who to trust nearby. The Scorecard shows you that view of your business.
            </p>
            <ul style={{ listStyle: "none", margin: 0, padding: 0, display: "grid", gap: "1rem" }}>
              {LOOKUPS.map(({ icon: Icon, title, text }) => (
                <li key={title} style={{ display: "grid", gridTemplateColumns: "2.5rem 1fr", gap: "0.9rem", alignItems: "start" }}>
                  <span aria-hidden="true" style={{ width: "2.5rem", height: "2.5rem", borderRadius: "var(--radius-inner)", background: "var(--color-accent-soft)", display: "grid", placeItems: "center", color: "var(--color-accent-deep)" }}>
                    <Icon size={20} />
                  </span>
                  <span>
                    <span style={{ display: "block", fontWeight: 600, color: "var(--color-text)", fontSize: "var(--step-2)" }}>{title}</span>
                    <span style={{ display: "block", fontSize: "0.95rem", color: "var(--color-text-body)", lineHeight: 1.5, marginTop: "0.15rem" }}>{text}</span>
                  </span>
                </li>
              ))}
            </ul>
          </div>
          <div className="lg:col-span-6" style={{ display: "grid", gap: "1.5rem" }}>
            {/* The hero shows the search mock on desktop, so here it is mobile-only. */}
            <div className="lg:hidden">
              <SearchResultsMock />
            </div>
            <Reveal>
              <ChatAnswerMock />
            </Reveal>
          </div>
        </div>
      </Section>

      {/* 5. The Scorecard itself, beside what it contains. */}
      <Section id="scorecard" labelledBy="scorecard-title" tint>
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-x-10 gap-y-8 items-start">
          <div className="lg:col-span-4 lg:sticky" style={{ top: "6rem" }}>
            <Eyebrow>Sample</Eyebrow>
            <h2 id="scorecard-title" style={h2}>What your free Scorecard looks like</h2>
            <p style={{ ...body, margin: "1rem 0 1.5rem" }}>
              One page, in plain words: what a homeowner sees on your website, your Google reviews next to nearby installers, the AI check, and the fixes to look at first.
            </p>
            <RunCheck href="#check">{CTA.hero}</RunCheck>
          </div>
          <Reveal className="lg:col-span-8">
            <ScorecardSample />
          </Reveal>
        </div>
      </Section>

      {/* 6. The 7-Day Conversion Fix, as the work done. */}
      <Section id="overhaul" labelledBy="overhaul-title">
        <SectionHead id="overhaul-title" eyebrow={`${planPriceLabel(overhaulPlan)} one-off, no GST added`} title={`What the ${overhaulPlan.name} works on`} />
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          <Reveal className="gv-e1" style={card}>
            <h3 style={h3}>Before</h3>
            <ul style={{ listStyle: "none", padding: 0, margin: "var(--space-2) 0 0", display: "grid", gap: "0.75rem" }}>
              {BEFORE.map((item) => (
                <li key={item} style={{ display: "flex", gap: "0.65rem", ...body }}>
                  <XCircle size={20} weight="fill" aria-hidden="true" style={{ flexShrink: 0, marginTop: "0.15rem", color: "var(--color-text-muted)" }} />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </Reveal>
          <Reveal className="gv-e1" style={{ ...card, borderColor: "var(--color-accent)" }} delay={80}>
            <h3 style={h3}>After the Conversion Fix</h3>
            <ul style={{ listStyle: "none", padding: 0, margin: "var(--space-2) 0 0", display: "grid", gap: "0.75rem" }}>
              {AFTER.map((item) => (
                <li key={item} style={{ display: "flex", gap: "0.65rem", ...body, color: "var(--color-text)" }}>
                  <CheckCircle size={20} weight="fill" aria-hidden="true" style={{ flexShrink: 0, marginTop: "0.15rem", color: "var(--color-accent-deep)" }} />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </Reveal>
        </div>
      </Section>

      {/* 7. How it works: a timeline, then the descriptive link to the method page. */}
      <Section id="how-it-works" labelledBy="how-title" tint>
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-x-10 gap-y-8">
          <div className="lg:col-span-4">
            <Eyebrow>Four steps</Eyebrow>
            <h2 id="how-title" style={h2}>How it works</h2>
            <p style={{ ...body, margin: "1rem 0 0" }}>
              Start free. Every paid step starts with a call and a written scope. Read{" "}
              <a href="/how-we-check" className="gv-link">how the Scorecard is checked, with a worked example</a>.
            </p>
          </div>
          <Reveal as="ol" className="gv-timeline lg:col-span-7 lg:col-start-6">
            {STEPS.map((step, i) => (
              <li key={step.title}>
                <span aria-hidden="true" className="gv-timeline-node">{i + 1}</span>
                <div style={{ paddingTop: "0.35rem" }}>
                  <h3 style={{ ...h3, margin: 0 }}>
                    <span className="sr-only">Step {i + 1}: </span>
                    {step.title}
                  </h3>
                  <p style={{ fontWeight: 600, color: "var(--color-accent-deep)", margin: "0.2rem 0 0.35rem", fontSize: "0.92rem" }}>{step.price}</p>
                  <p style={{ ...body, fontSize: "0.98rem", maxWidth: "34rem" }}>{step.text}</p>
                </div>
              </li>
            ))}
          </Reveal>
        </div>
      </Section>

      {/* 8. The founder, compact. */}
      <Section id="basem" labelledBy="basem-title">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-x-10 gap-y-6 items-center" style={{ borderTop: "1px solid var(--color-border-strong)", borderBottom: "1px solid var(--color-border-strong)", padding: "clamp(1.5rem, 3vw, 2.25rem) 0" }}>
          <div className="lg:col-span-4">
            <FounderNote />
          </div>
          <div className="lg:col-span-8">
            <h2 id="basem-title" style={{ ...h2, fontSize: "var(--step-5)" }}>You talk to {SITE.founderFirstName} from the first call to the monthly review.</h2>
            <p style={{ ...body, margin: "0.75rem 0 1.1rem", maxWidth: "40rem" }}>
              {SITE.name} works only with Australian Solar &amp; Battery and HVAC installers. {SITE.founderFirstName} does the work, and nothing goes live without your written approval.
            </p>
            <BookLink label={CTA.talkShort} />
          </div>
        </div>
      </Section>

      {/* 9. Pricing, then the one reassurance block. */}
      <Section id="pricing" labelledBy="pricing-title" tint>
        <SectionHead id="pricing-title" eyebrow="Pricing" title="Clear pricing. Written scope before you pay." intro={GST_LINE} />
        <PlanCards trustBar={false} />
        <p style={{ ...body, margin: "1.25rem 0 0" }}>
          <a href="/pricing#compare" className="gv-link">Compare every plan side by side</a>
        </p>
        <div id="risk" aria-labelledby="risk-title" role="region" style={{ marginTop: "var(--space-5)", paddingTop: "var(--space-4)", borderTop: "1px solid var(--color-border-strong)" }}>
          <h3 id="risk-title" style={{ ...h3, fontFamily: "var(--font-display)", fontSize: "var(--step-4)", fontWeight: 700, margin: "0 0 1.25rem" }}>What you are not risking</h3>
          <ul className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-x-8 gap-y-5" style={{ listStyle: "none", margin: 0, padding: 0 }}>
            {RISKS.map((item) => (
              <li key={item.title} style={{ display: "grid", gridTemplateColumns: "1.4rem 1fr", gap: "0.6rem" }}>
                <CheckCircle size={20} weight="fill" aria-hidden="true" style={{ color: "var(--color-accent)", marginTop: "0.1rem" }} />
                <span>
                  <span style={{ display: "block", fontWeight: 600, color: "var(--color-text)" }}>{item.title}</span>
                  <span style={{ display: "block", fontSize: "0.92rem", color: "var(--color-text-body)", lineHeight: 1.5, marginTop: "0.2rem" }}>{item.text}</span>
                </span>
              </li>
            ))}
          </ul>
        </div>
      </Section>

      {/* 10. FAQ: exactly the six questions above. */}
      <Section id="faq" labelledBy="faq-title">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-x-10 gap-y-6">
          <div className="lg:col-span-4">
            <div className="lg:sticky" style={{ top: "6rem" }}>
              <h2 id="faq-title" style={h2}>Questions</h2>
              <p style={{ ...muted, margin: "0.75rem 0 1.1rem" }}>Short answers to what installers ask first. Anything else, ask Basem on a call.</p>
              <BookLink label={CTA.talkShort} />
            </div>
          </div>
          <div className="lg:col-span-8" style={{ borderTop: "1px solid var(--color-border-strong)" }}>
            {HOME_FAQS.map((item, i) => (
              <details key={item.q} open={i === 0} className="gv-faq">
                <summary>{item.q}</summary>
                <p>{item.a}</p>
              </details>
            ))}
          </div>
        </div>
      </Section>

      {/* 11. Final band: the same form, with its own id. No gap to the footer. */}
      <section id="final-cta" aria-labelledby="close-title" className="gv-on-dark gv-section" style={{ background: "var(--color-accent)", marginBottom: 0 }}>
        <div className="gv-container grid grid-cols-1 lg:grid-cols-12 gap-x-10 gap-y-8 items-center">
          <div className="lg:col-span-5">
            <h2 id="close-title" style={{ ...h2, color: "#fff" }}>See what homeowners see when they look you up.</h2>
            <p style={{ fontSize: "var(--step-2)", color: "rgba(255,255,255,0.92)", lineHeight: 1.65, maxWidth: "32rem", margin: "1rem 0 0" }}>
              Get your free Scorecard, checked by Basem. No logins, no obligation.
            </p>
          </div>
          <div className="lg:col-span-7">
            <ScorecardForm id="check-final" paidAudit={paidAudit} />
          </div>
        </div>
      </section>
    </div>
  );
}
