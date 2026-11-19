import LeadForm from "@/components/LeadForm";
import StakeEstimator from "@/components/StakeEstimator";
import ChatAnswerMock from "@/components/visuals/ChatAnswerMock";
import SearchResultsMock from "@/components/visuals/SearchResultsMock";
import DashboardSample from "@/components/visuals/DashboardSample";
import { PUBLIC_STATS, PUBLIC_STATS_NOTE, PUBLIC_STATS_SOURCE } from "@/lib/publicStats";
import { SITE } from "@/lib/site";
import { freeCheckBandLine, freeCheckLive } from "@/lib/freeCheck";
import { FAQS, VISIBLE_FAQ_COUNT, faqStructuredData, visibleFaqs } from "@/lib/tiers";
import HeroCheck from "./HeroCheck";
import { HowItWorksSection, OfferSection } from "./sections";
import { BookLink, CTA, CtaRow, RunCheck, Section, body, display, h1, h2, lead, muted } from "./ui";

/**
 * Homepage, in conversion order: the offer (pay once you're in the top 3) and
 * the free-check form, the problem in Australian figures, the visitor's own
 * numbers, what the findings look like, how it works, the offer with its risk
 * reversal, the full form, then FAQ.
 */
export default function HomeView({ paidAudit = false }: { paidAudit?: boolean }) {
  const visible = visibleFaqs();
  const more = FAQS.slice(VISIBLE_FAQ_COUNT);
  const [leadStat, ...otherStats] = PUBLIC_STATS;

  return (
    <div className="home-pad" style={{ background: "var(--color-bg)" }}>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(faqStructuredData(visible)) }} />

      {/* 1. Hero: the question, then step 1 of the free check. The form crosses into the next band. */}
      <section id="hero" aria-labelledby="home-title" style={{ position: "relative", zIndex: 1, paddingTop: "clamp(6.5rem, 11vw, 8.5rem)" }}>
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 lg:grid-cols-12 gap-x-6 gap-y-8">
          <div className="lg:col-span-7" style={{ marginBottom: "calc(-1 * var(--space-5))" }}>
            <h1 id="home-title" style={h1}>
              Be one of the first 3 businesses AI names in your suburb. <span className="gv-mark">Pay only once you are.</span>
            </h1>
            <p style={{ ...lead, marginBottom: "var(--space-4)" }}>
              Ask an AI assistant for a plumber nearby and it names a few businesses. {SITE.name} works on getting yours into the first 3, and you pay the agreed price once a dated screenshot shows you there. Nothing upfront. Start with a free check of where you stand today.
            </p>
            <HeroCheck cta={CTA.hero} live={freeCheckLive()} />
            <p style={{ ...body, marginTop: "var(--space-2)" }}>
              Rather talk first? <BookLink label={CTA.talkShort} />
            </p>
          </div>
          <div className="hidden lg:block lg:col-span-5 lg:pt-2">
            <ChatAnswerMock sample="accountant" caption="An AI-style answer" />
          </div>
        </div>
      </section>

      {/* 2. The problem: Australian figures, then a list of links vs a short answer. */}
      <Section id="why-this-matters" labelledBy="why-title" tint width="wide" style={{ paddingTop: "calc(var(--space-section) + var(--space-5))" }}>
        <div className="grid grid-cols-1 md:grid-cols-12 gap-x-6 gap-y-8">
          <div className="md:col-span-7">
            <h2 id="why-title" style={h2}>More than half of Australians use AI tools</h2>
            <p style={{ fontFamily: display, fontSize: "clamp(3.052rem, 2.5rem + 2.5vw, 4.768rem)", fontWeight: 800, letterSpacing: "-0.035em", lineHeight: 1, color: "var(--color-text)", margin: "var(--space-3) 0 var(--space-2)" }}>{leadStat.figure}</p>
            <p style={{ ...lead, color: "var(--color-text)" }}>{leadStat.text}</p>
          </div>
          <ul className="md:col-span-4 md:col-start-9" style={{ listStyle: "none", padding: 0, margin: 0, alignSelf: "end" }}>
            {otherStats.map((s) => (
              <li key={s.figure} style={{ padding: "var(--space-2) 0", borderTop: "1px solid var(--color-border-strong)" }}>
                <p style={{ fontFamily: display, fontSize: "var(--step-6)", fontWeight: 800, letterSpacing: "-0.025em", lineHeight: 1, color: "var(--color-text)", margin: "0 0 0.35rem" }}>{s.figure}</p>
                <p style={{ ...body, color: "var(--color-text)" }}>{s.text}</p>
              </li>
            ))}
          </ul>
          <p className="md:col-span-12" style={{ ...body, fontSize: "0.92rem", paddingTop: "var(--space-2)", borderTop: "1px solid var(--color-border)" }}>
            Source:{" "}
            <a href={PUBLIC_STATS_SOURCE.url} target="_blank" rel="noopener noreferrer" className="gv-link" style={{ fontWeight: 600 }}>
              {PUBLIC_STATS_SOURCE.name}
              <span className="sr-only"> (opens in a new tab)</span>
            </a>
            , {PUBLIC_STATS_SOURCE.date}. {PUBLIC_STATS_NOTE}
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-x-6 gap-y-8" style={{ marginTop: "var(--space-5)" }}>
          <div className="lg:col-span-4">
            <h3 id="shift-title" style={{ ...h2, fontSize: "var(--step-5)" }}>A search gives a list. An AI assistant gives a short answer.</h3>
            <p style={muted}>
              A search shows a page of links to compare. An AI assistant can reply with one answer that names only a few businesses. Nobody can promise yours will be one of them, which is why you pay for Top 3 Work only once it is. The free check shows where you stand today.
            </p>
            <CtaRow href="#check" label={CTA.problem} book={false} />
          </div>
          <div className="lg:col-span-4 lg:col-start-5">
            <SearchResultsMock />
          </div>
          <div className="lg:col-span-4 lg:pt-16">
            <ChatAnswerMock sample="salon" caption="An AI-style answer" />
          </div>
        </div>
      </Section>

      {/* 3. The visitor's own numbers (their arithmetic, not a prediction). */}
      <Section id="whats-at-stake" labelledBy="stake-title" width="wide">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-x-6 gap-y-8">
          <div className="lg:col-span-4">
            <h2 id="stake-title" style={h2}>What could more work be worth to you?</h2>
            <p style={muted}>Put in your own numbers. Nothing you type here is sent anywhere. The figure is illustrative, not a prediction.</p>
          </div>
          <div className="lg:col-span-7 lg:col-start-6">
            <StakeEstimator formId="check" />
          </div>
        </div>
      </Section>

      {/* 4. Sample findings: the kind of measurement behind the work, with made-up data. */}
      <Section id="sample-dashboard" labelledBy="sample-title" tint width="wide">
        <div style={{ maxWidth: "40rem", marginBottom: "var(--space-4)" }}>
          <h2 id="sample-title" style={h2}>What the findings look like</h2>
          <p style={muted}>A made-up salon, laid out on one screen. Every name and number below is invented.</p>
        </div>
        <DashboardSample />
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
            <h2 id="close-title" style={{ ...h2, color: "#fff" }}>{freeCheckLive() ? "Send it. We email you the report." : "Send a request. We follow up by email."}</h2>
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
