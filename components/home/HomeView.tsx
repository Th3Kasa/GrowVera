import { CheckCircle, XCircle } from "@phosphor-icons/react/dist/ssr";
import ScorecardForm from "@/components/ScorecardForm";
import StakeEstimator from "@/components/StakeEstimator";
import StatFigure from "@/components/StatFigure";
import PlanCards from "@/components/PlanCards";
import ChatAnswerMock from "@/components/visuals/ChatAnswerMock";
import ScorecardSample from "@/components/visuals/ScorecardSample";
import SearchResultsMock from "@/components/visuals/SearchResultsMock";
import { GST_LINE, getPlan, OVERHAUL_CREDIT_LINE, planPriceLabel } from "@/lib/plans";
import { getStat } from "@/lib/publicStats";
import { faqStructuredData } from "@/lib/tiers";
import { LEGAL_IDENTITY, SITE } from "@/lib/site";
import { BookLink, CTA, RunCheck, Section, body, display, h1, h2, h3, lead, muted } from "./ui";

/**
 * Homepage, eleven sections in order. One primary action, "Get my free Scorecard"
 * (the form, #check), and one secondary, "Talk to Basem" (/book). The pitch is what
 * a homeowner sees when they look an installer up, not a promise of results.
 */

const overhaulPlan = getPlan("overhaul");
const capturePlan = getPlan("capture");

/** The six questions on the home page. Exactly these; FAQPage data is built from them. */
const HOME_FAQS: readonly { q: string; a: string }[] = [
  { q: "How long does the free Scorecard take?", a: "It is not instant. Basem checks it by hand and emails it to you, and there is no fixed number of days." },
  { q: "Does the Scorecard check how fast I reply to leads?", a: "No. That is a question for the call." },
  { q: "Do I need to give you website or Google logins?", a: "No." },
  { q: "Can you promise more installs or a #1 ranking?", a: "No. Nobody honestly can. We fix what homeowners see and how enquiries are followed up." },
  { q: "Who actually does the work?", a: "Basem does. You deal directly with him, not an account manager." },
  { q: "Is there a long-term lock-in?", a: "Monthly plans have a 3-month minimum, then run month to month. Cancel by email. There is no exit fee." },
];

const BEFORE = [
  "Your phone number is not tap-to-call on mobile.",
  "The quote button sits below the fold.",
  "You have fewer Google reviews than nearby installers.",
  "There is no LocalBusiness structured data.",
];

const AFTER = [
  "Tap-to-call and a “Get a quote” button at the top on mobile.",
  "A clear enquiry and quote follow-up flow.",
  "A simple system to ask customers for genuine Google reviews.",
  "LocalBusiness structured data and clear service areas.",
];

const STEPS = [
  { title: "Free Scorecard", price: "A$0", text: "Send your business name and suburb. No logins. Basem checks it by hand and emails it to you." },
  { title: "Quick call", price: "Optional", text: "We go through your Scorecard and how quotes are followed up today." },
  { title: overhaulPlan.name, price: `${planPriceLabel(overhaulPlan)} one-off, no GST added`, text: "The work list is agreed in writing before you pay." },
  { title: "Monthly plan", price: "Optional", text: `${capturePlan.name} is ${planPriceLabel(capturePlan)} a month, no GST added. ${OVERHAUL_CREDIT_LINE}` },
] as const;

const RISKS = [
  { title: "Written approval first", text: "We publish nothing on your website, listings or profiles until you approve the exact wording in writing." },
  { title: "Clear scope upfront", text: "Every paid plan starts with a written scope you see before any payment." },
  { title: "Overhaul credited forward", text: `${planPriceLabel(overhaulPlan)}, no GST added, comes off month 1 if you start a monthly plan within 14 days.` },
  { title: "Clean, ethical work", text: "No fake reviews, no paid links, and no lock-in after month 3." },
] as const;

const card = { padding: "clamp(1.25rem, 3vw, 1.75rem)" } as const;

export default function HomeView({ paidAudit = false }: { paidAudit?: boolean }) {
  const firstQuote = getStat("first-quote");
  const leadPrice = getStat("solarquotes-lead");

  return (
    <div className="home-pad" style={{ background: "var(--color-bg)" }}>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(faqStructuredData(HOME_FAQS)) }} />

      {/* 1. Hero: the question and step 1 of the free Scorecard. */}
      <section id="hero" aria-labelledby="home-title" style={{ position: "relative", zIndex: 1, paddingTop: "clamp(6.5rem, 11vw, 8.5rem)", paddingBottom: "var(--space-section)" }}>
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 lg:grid-cols-12 gap-x-6 gap-y-8 items-start">
          <div className="lg:col-span-7">
            <h1 id="home-title" style={h1}>
              How many of the leads you buy <span className="gv-mark">actually turn into installs</span>?
            </h1>
            <p style={{ ...lead, marginBottom: "var(--space-4)" }}>
              A free Scorecard for Australian Solar & Battery and HVAC installers, checked by Basem. See what homeowners find when they look you up: your mobile quote path, your Google reviews next to nearby installers, and AI answers.
            </p>
            <ScorecardForm id="check" paidAudit={paidAudit} />
            <p style={{ ...body, marginTop: "var(--space-2)" }}>
              Rather talk first? <BookLink label={CTA.talkShort} />
            </p>
          </div>
          {/* Desktop only: on mobile the mock would push the form below the fold, so it is omitted. */}
          <div className="hidden lg:block lg:col-span-5 lg:pt-2">
            <SearchResultsMock />
          </div>
        </div>
      </section>

      {/* 2. The pain: two published figures, then one bridge line. */}
      <Section id="why" labelledBy="why-title" tint width="wide">
        <h2 id="why-title" style={h2}>A bought lead is a race, and homeowners check you before they reply.</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-x-6 gap-y-6" style={{ marginTop: "var(--space-3)" }}>
          <div className="gv-e1" style={card}>
            <StatFigure stat={firstQuote} size="small" />
          </div>
          <div className="gv-e1" style={card}>
            <StatFigure stat={leadPrice} size="small" />
          </div>
        </div>
        <p style={{ ...lead, marginTop: "var(--space-4)", fontSize: "var(--step-2)" }}>
          Speed gets you in the race. What homeowners see when they look you up decides whether they pick up.
        </p>
      </Section>

      {/* 3. The calculator: the visitor's own numbers, with the result beside the inputs. */}
      <Section id="calculator" labelledBy="calculator-title" width="wide">
        <div style={{ maxWidth: "42rem", marginBottom: "var(--space-4)" }}>
          <h2 id="calculator-title" style={h2}>What is a small lift in close rate worth to you?</h2>
          <p style={muted}>Put in your own lead numbers. Nothing you type here is sent anywhere.</p>
        </div>
        <StakeEstimator />
        <div style={{ marginTop: "var(--space-4)" }}>
          <RunCheck href="#check">{CTA.hero}</RunCheck>
        </div>
      </Section>

      {/* 4. Solution: how homeowners check an installer, then the Scorecard itself. */}
      <Section id="how-homeowners-check" labelledBy="solution-title" width="wide">
        <h2 id="solution-title" style={h2}>Before they call back, homeowners look you up.</h2>
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-x-6 gap-y-6" style={{ marginTop: "var(--space-3)" }}>
          <div>
            <SearchResultsMock />
            <p style={{ ...muted, fontSize: "0.95rem", marginTop: "var(--space-2)" }}>A homeowner compares installers in their suburb on Google.</p>
          </div>
          <div>
            <ChatAnswerMock />
            <p style={{ ...muted, fontSize: "0.95rem", marginTop: "var(--space-2)" }}>An AI assistant answers the same question, and names who to call.</p>
          </div>
        </div>
        <div style={{ marginTop: "var(--space-6)" }}>
          <h3 id="scorecard-title" style={{ ...h2, fontSize: "var(--step-4)" }}>What your free Scorecard looks like</h3>
          <ScorecardSample />
        </div>
      </Section>


      {/* 5. The 7-Day Overhaul, as the work done. */}
      <Section id="overhaul" labelledBy="overhaul-title" tint width="wide">
        <h2 id="overhaul-title" style={h2}>What the 7-Day Overhaul works on</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-x-6 gap-y-6" style={{ marginTop: "var(--space-3)" }}>
          <div className="gv-e1" style={card}>
            <h3 style={h3}>Before</h3>
            <ul style={{ listStyle: "none", padding: 0, margin: "var(--space-2) 0 0", display: "grid", gap: "0.7rem" }}>
              {BEFORE.map((item) => (
                <li key={item} style={{ display: "flex", gap: "0.65rem", ...body }}>
                  <XCircle size={20} weight="fill" aria-hidden="true" style={{ flexShrink: 0, marginTop: "0.15rem", color: "var(--color-text-muted)" }} />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </div>
          <div className="gv-e1" style={card}>
            <h3 style={h3}>After the Overhaul</h3>
            <ul style={{ listStyle: "none", padding: 0, margin: "var(--space-2) 0 0", display: "grid", gap: "0.7rem" }}>
              {AFTER.map((item) => (
                <li key={item} style={{ display: "flex", gap: "0.65rem", ...body, color: "var(--color-text)" }}>
                  <CheckCircle size={20} weight="fill" aria-hidden="true" style={{ flexShrink: 0, marginTop: "0.15rem", color: "var(--color-accent-deep)" }} />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </Section>

      {/* 6. How it works: four steps, one line each. */}
      <Section id="how-it-works" labelledBy="how-title" width="wide">
        <h2 id="how-title" style={h2}>How it works</h2>
        <ol className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4" style={{ listStyle: "none", padding: 0, margin: "var(--space-3) 0 0", gap: "var(--space-3) var(--space-3)" }}>
          {STEPS.map((step, i) => (
            <li key={step.title} className="gv-e1" style={{ padding: "clamp(1.1rem, 2.5vw, 1.4rem)" }}>
              <p aria-hidden="true" style={{ fontFamily: display, fontWeight: 700, fontSize: "var(--step-2)", color: "var(--color-text-muted)", margin: "0 0 0.4rem", fontVariantNumeric: "tabular-nums" }}>
                {String(i + 1).padStart(2, "0")}
              </p>
              <h3 style={h3}>
                <span className="sr-only">Step {i + 1}: </span>
                {step.title}
              </h3>
              <p style={{ fontWeight: 700, color: "var(--color-accent-deep)", margin: "0 0 0.4rem", fontSize: "0.95rem" }}>{step.price}</p>
              <p style={{ ...body, fontSize: "0.95rem" }}>{step.text}</p>
            </li>
          ))}
        </ol>
        <p style={{ ...body, marginTop: "var(--space-3)" }}>
          <a href="/how-we-check" className="gv-link">See how it works</a>
        </p>
      </Section>

      {/* 7. The founder. */}
      <Section id="basem" labelledBy="basem-title" tint width="wide">
        <div className="gv-e1 grid grid-cols-1 md:grid-cols-12 gap-x-6 gap-y-4 items-start" style={{ padding: "clamp(1.5rem, 3vw, 2.25rem)" }}>
          <div className="md:col-span-2" aria-hidden="true">
            <div style={{ width: "64px", height: "64px", borderRadius: "50%", background: "#0f5132", color: "#fff", display: "flex", alignItems: "center", justifyContent: "center", fontFamily: display, fontWeight: 700, fontSize: "1.5rem" }}>B</div>
          </div>
          <div className="md:col-span-10">
            <h2 id="basem-title" style={h2}>You deal directly with Basem, not an account manager.</h2>
            <p style={{ ...body, color: "var(--color-text)" }}>
              Basem works directly with each installer. GrowVera is built only for Australian Solar & Battery and HVAC installers. Nothing goes live without your written approval.
            </p>
            <p style={{ ...muted, fontSize: "0.9rem", marginTop: "var(--space-2)" }}>ABN {LEGAL_IDENTITY.abn}</p>
          </div>
        </div>
      </Section>

      {/* 8. Pricing: the four plans, with the trust bar inside PlanCards. */}
      <Section id="pricing" labelledBy="pricing-title" tint width="wide">
        <h2 id="pricing-title" style={h2}>Clear pricing. Written scope before you pay.</h2>
        <div style={{ marginTop: "var(--space-3)" }}>
          <PlanCards />
        </div>
        <p style={{ ...muted, marginTop: "var(--space-3)", fontSize: "0.92rem" }}>{GST_LINE}</p>
        <p style={{ ...body, marginTop: "var(--space-2)" }}>
          <a href="/pricing" className="gv-link">Compare plans</a>
        </p>
      </Section>

      {/* 9. Risk reversal. */}
      <Section id="risk" labelledBy="risk-title" width="wide">
        <h2 id="risk-title" style={h2}>What you are not risking</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-x-6 gap-y-6" style={{ marginTop: "var(--space-3)" }}>
          {RISKS.map((item) => (
            <div key={item.title} className="gv-e1" style={card}>
              <h3 style={h3}>{item.title}</h3>
              <p style={body}>{item.text}</p>
            </div>
          ))}
        </div>
      </Section>

      {/* 10. FAQ: exactly the six questions above. */}
      <Section id="faq" labelledBy="faq-title" tint width="wide">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-x-6 gap-y-6">
          <div className="lg:col-span-4">
            <div className="lg:sticky" style={{ top: "6rem" }}>
              <h2 id="faq-title" style={h2}>Before you send it</h2>
              <p style={muted}>
                Something else? Email <a href={`mailto:${SITE.email}`} className="gv-link">{SITE.email}</a>
              </p>
            </div>
          </div>
          <div className="lg:col-span-7 lg:col-start-6" style={{ borderTop: "1px solid var(--color-border-strong)" }}>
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
      <section id="final-cta" aria-labelledby="close-title" className="gv-on-dark" style={{ background: "#0f5132", paddingTop: "var(--space-section)", paddingBottom: "var(--space-section)", marginBottom: 0 }}>
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 lg:grid-cols-12 gap-x-6 gap-y-8 items-start">
          <div className="lg:col-span-5">
            <h2 id="close-title" style={{ ...h2, color: "#fff" }}>See what homeowners see when they look you up.</h2>
            <p style={{ fontSize: "var(--step-2)", color: "rgba(255,255,255,0.92)", lineHeight: 1.65, maxWidth: "32rem", margin: 0 }}>
              Get your free Scorecard, checked by Basem. No logins, no obligation.
            </p>
            <p style={{ marginTop: "var(--space-3)", fontSize: "var(--step-2)", color: "rgba(255,255,255,0.92)" }}>
              Rather talk first? <BookLink label={CTA.talkShort} light />
            </p>
          </div>
          <div className="lg:col-span-6 lg:col-start-7">
            <ScorecardForm id="check-final" paidAudit={paidAudit} />
          </div>
        </div>
      </section>
    </div>
  );
}
