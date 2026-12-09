import LeadForm from "@/components/LeadForm";
import StakeEstimator from "@/components/StakeEstimator";
import ChatAnswerMock from "@/components/visuals/ChatAnswerMock";
import SearchResultsMock from "@/components/visuals/SearchResultsMock";
import ScorecardSample from "@/components/visuals/ScorecardSample";
import StatFigure from "@/components/StatFigure";
import { PUBLIC_STATS_NOTE, getStat } from "@/lib/publicStats";
import { SITE } from "@/lib/site";
import { freeCheckBandLine, freeCheckLive } from "@/lib/freeCheck";
import { FAQS, VISIBLE_FAQ_COUNT, faqStructuredData, visibleFaqs } from "@/lib/tiers";
import HeroCheck from "./HeroCheck";
import { HowItWorksSection, OfferSection } from "./sections";
import { BookLink, CTA, CtaRow, RunCheck, Section, body, display, h1, h2, lead, muted } from "./ui";

/**
 * Homepage, in conversion order: the question and the form, the problem in
 * published figures, the visitor's own lead numbers, a sample Scorecard, how it
 * works, the offer with its risk reversal, the full form, then FAQ. The pitch
 * is yield on leads already bought (evidence report, 9 Dec 2026), not missed
 * calls or lead prices. AI answers are a bonus check.
 */
export default function HomeView({ paidAudit = false }: { paidAudit?: boolean }) {
  const visible = visibleFaqs();
  const more = FAQS.slice(VISIBLE_FAQ_COUNT);
  const firstQuote = getStat("first-quote");
  const leadPrice = getStat("solarquotes-lead");

  return (
    <div className="home-pad" style={{ background: "var(--color-bg)" }}>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(faqStructuredData(visible)) }} />

      {/* 1. Hero: the question, then step 1 of the free check. The form crosses into the next band. */}
      <section id="hero" aria-labelledby="home-title" style={{ position: "relative", zIndex: 1, paddingTop: "clamp(6.5rem, 11vw, 8.5rem)" }}>
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 lg:grid-cols-12 gap-x-6 gap-y-8">
          <div className="lg:col-span-7" style={{ marginBottom: "calc(-1 * var(--space-5))" }}>
            <h1 id="home-title" style={h1}>
              How many of the leads you buy <span className="gv-mark">turn into installs</span>?
            </h1>
            <p style={{ ...lead, marginBottom: "var(--space-4)" }}>
              A free Scorecard for solar, battery and air-con installers. We check what a homeowner sees when they look you up: your website&apos;s enquiry and quote path, your Google reviews next to nearby installers and, as a bonus, what AI assistants say.
            </p>
            <HeroCheck cta={CTA.hero} live={freeCheckLive()} />
            <p style={{ ...body, marginTop: "var(--space-2)" }}>
              Rather talk first? <BookLink label={CTA.talkShort} />
            </p>
          </div>
          <div className="hidden lg:block lg:col-span-5 lg:pt-2">
            <SearchResultsMock />
          </div>
        </div>
      </section>

      {/* 2. The problem: published figures, then what a homeowner compares. */}
      <Section id="why-this-matters" labelledBy="why-title" tint width="wide" style={{ paddingTop: "calc(var(--space-section) + var(--space-5))" }}>
        <div className="grid grid-cols-1 md:grid-cols-12 gap-x-6 gap-y-8">
          <div className="md:col-span-7">
            <h2 id="why-title" style={h2}>A bought lead is a race between installers</h2>
            <p style={muted}>
              Shared leads are cheap to buy. The hard part is what happens after: who gets back first, whose quote gets followed up, and who looks trustworthy when the homeowner checks.
            </p>
            <StatFigure stat={firstQuote} style={{ marginTop: "var(--space-4)" }} />
          </div>
          <div className="md:col-span-4 md:col-start-9" style={{ alignSelf: "end", borderTop: "1px solid var(--color-border-strong)", paddingTop: "var(--space-2)" }}>
            <StatFigure stat={leadPrice} size="small" />
          </div>
          <p className="md:col-span-12" style={{ ...body, fontSize: "0.92rem", paddingTop: "var(--space-2)", borderTop: "1px solid var(--color-border)" }}>
            {PUBLIC_STATS_NOTE}
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-x-6 gap-y-8" style={{ marginTop: "var(--space-5)" }}>
          <div className="lg:col-span-5">
            <h3 id="shift-title" style={{ ...h2, fontSize: "var(--step-5)" }}>Before they call, homeowners look you up</h3>
            <p style={muted}>
              They open your website on their phone and look for a way to ask for a quote. They compare Google reviews. Some ask an AI assistant who to call. The Scorecard checks all three, in that order. It does not time how fast you reply; we ask you about that on the call.
            </p>
            <CtaRow href="#check" label={CTA.problem} book={false} />
          </div>
          <div className="lg:col-span-6 lg:col-start-7">
            <ChatAnswerMock sample="solar" caption="An AI-style answer" />
          </div>
        </div>
      </Section>

      {/* 3. The visitor's own numbers (their arithmetic, not a prediction). */}
      <Section id="whats-at-stake" labelledBy="stake-title" width="wide">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-x-6 gap-y-8">
          <div className="lg:col-span-4">
            <h2 id="stake-title" style={h2}>What would better follow-up be worth to you?</h2>
            <p style={muted}>Put in your own lead numbers. Nothing you type here is sent anywhere. The result is your arithmetic, not a forecast.</p>
          </div>
          <div className="lg:col-span-7 lg:col-start-6">
            <StakeEstimator formId="check" />
          </div>
        </div>
      </Section>

      {/* 4. A sample Scorecard, with made-up data. */}
      <Section id="sample-scorecard" labelledBy="sample-title" tint width="wide">
        <div style={{ maxWidth: "40rem", marginBottom: "var(--space-4)" }}>
          <h2 id="sample-title" style={h2}>What a Scorecard looks like</h2>
          <p style={muted}>A made-up installer, laid out on one screen. Every name and number below is invented.</p>
        </div>
        <ScorecardSample />
        <div style={{ marginTop: "var(--space-4)" }}>
          <RunCheck href="/how-we-check" variant="ghost">{CTA.sample}</RunCheck>
        </div>
      </Section>

      {/* 5. How it works: four steps. */}
      <HowItWorksSection paidAudit={paidAudit} />

      {/* 6. The offer, with what the visitor is not risking. */}
      <OfferSection paidAudit={paidAudit} />

      {/* 7. The full free-check form, on the one dark band. */}
      <section id="free-check" aria-labelledby="close-title" className="gv-on-dark" style={{ background: "var(--color-accent-deepest)", paddingTop: "var(--space-section)", paddingBottom: "var(--space-section)" }}>
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 lg:grid-cols-12 gap-x-6 gap-y-8 items-start">
          <div className="lg:col-span-5">
            <h2 id="close-title" style={{ ...h2, color: "#fff" }}>{freeCheckLive() ? "Send it. We email you your Scorecard." : "Send a request. We follow up by email."}</h2>
            <p style={{ fontSize: "var(--step-2)", color: "var(--color-on-dark-92)", lineHeight: 1.65, maxWidth: "32rem", margin: 0 }}>
              {freeCheckBandLine()}
            </p>
            <p style={{ marginTop: "var(--space-3)", fontSize: "var(--step-2)", color: "var(--color-on-dark-92)" }}>
              Rather speak to a person? <BookLink light />
            </p>
          </div>
          <div className="lg:col-span-6 lg:col-start-7">
            <LeadForm id="check" paidAudit={paidAudit} live={freeCheckLive()} />
          </div>
        </div>
      </section>

      {/* 8. FAQ: the questions that stop people sending it. */}
      <Section id="faq" labelledBy="faq-title" width="wide">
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
            {visible.map((item, i) => (
              <details key={item.q} open={i === 0} className="gv-faq">
                <summary>{item.q}</summary>
                <p>{item.a}</p>
              </details>
            ))}
            {more.map((item) => (
              <details key={item.q} className="gv-faq">
                <summary>{item.q}</summary>
                <p>{item.a}</p>
              </details>
            ))}
          </div>
        </div>
      </Section>
    </div>
  );
}
