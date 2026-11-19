import LeadForm from "@/components/LeadForm";
import StakeEstimator from "@/components/StakeEstimator";
import ChatAnswerMock from "@/components/visuals/ChatAnswerMock";
import SearchResultsMock from "@/components/visuals/SearchResultsMock";
import DashboardSample from "@/components/visuals/DashboardSample";
import ScoreCard from "@/components/visuals/ScoreCard";
import { PUBLIC_STATS, PUBLIC_STATS_NOTE } from "@/lib/publicStats";
import { SITE } from "@/lib/site";
import { FAQS, VISIBLE_FAQ_COUNT, faqStructuredData, visibleFaqs } from "@/lib/tiers";
import HeroCheck from "./HeroCheck";
import Tabs from "./Tabs";
import ExitIntent from "./ExitIntent";
import { CompareSection, HowItWorksSection, MethodSection, PlansSection, WhySection, body, tile } from "./sections";
import { BookLink, CtaRow, Section, display, eyebrow, h2, muted, textLink } from "./ui";

export default function HomeView({ paidAudit = false }: { paidAudit?: boolean }) {
  const visible = visibleFaqs();
  const more = FAQS.slice(VISIBLE_FAQ_COUNT);

  return (
    <div className="home-pad" style={{ background: "var(--color-bg)" }}>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(faqStructuredData(visible)) }} />

      {/* Hero: question, one-line sub, step 1 of the free check */}
      <section id="hero" aria-labelledby="home-title" style={{ paddingTop: "clamp(6.5rem, 12vw, 8.5rem)", paddingBottom: "clamp(3rem, 7vw, 5.5rem)", background: "radial-gradient(ellipse 80% 60% at 85% 10%, var(--color-accent-soft) 0%, transparent 70%), var(--color-bg)" }}>
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 lg:grid-cols-[minmax(0,1.25fr)_minmax(0,1fr)] gap-10 lg:gap-14 items-center">
          <div>
            <p style={eyebrow}>AI visibility for Australian local businesses</p>
            <h1 id="home-title" style={{ fontFamily: display, fontSize: "clamp(2.5rem, 6vw, 4.4rem)", fontWeight: 900, lineHeight: 1.02, letterSpacing: "-0.045em", color: "var(--color-text)", margin: "0 0 1.1rem" }}>
              Does AI <span style={{ color: "var(--color-accent)" }}>recommend</span> your business?
            </h1>
            <p style={{ ...muted, fontSize: "1.15rem", marginBottom: "1.6rem" }}>
              Ask an AI assistant for a plumber, an accountant, a dentist or a salon, and it can name just a few businesses. Request a free check of how AI assistants answer for your business and area.
            </p>
            <HeroCheck />
            <p style={{ marginTop: "1rem", fontSize: "0.95rem", color: "var(--color-text-muted)" }}>
              Rather talk first? <BookLink />
            </p>
          </div>
          <div style={{ display: "grid", gap: "1rem", maxWidth: "28rem", width: "100%", justifySelf: "center" }}>
            <ChatAnswerMock sample="accountant" caption="An AI-style answer" />
            <div style={{ marginLeft: "clamp(0rem, 6vw, 3rem)" }}>
              <ScoreCard />
            </div>
            <p style={{ fontSize: "0.85rem", color: "var(--color-text-muted)", textAlign: "center", margin: 0 }}>An example only. It is not a result from your business.</p>
          </div>
        </div>
      </section>

      {/* Why this matters: sourced figures */}
      <Section id="why-this-matters" labelledBy="why-title" tint>
        <p style={eyebrow}>Why this matters</p>
        <h2 id="why-title" style={h2}>More people ask AI assistants who to call</h2>
        <p style={muted}>A few published figures on how AI assistants handle local businesses. Each one links to its source.</p>
        <ul className="grid grid-cols-1 md:grid-cols-3 gap-4" style={{ listStyle: "none", padding: 0, margin: "2rem 0 0" }}>
          {PUBLIC_STATS.map((s) => (
            <li key={s.figure} style={{ ...tile, display: "flex", flexDirection: "column", gap: "0.6rem" }}>
              <p style={{ fontFamily: display, fontSize: "clamp(2.4rem, 5vw, 3.2rem)", fontWeight: 900, letterSpacing: "-0.04em", lineHeight: 1, color: "var(--color-accent)", margin: 0 }}>{s.figure}</p>
              <p style={{ ...body, color: "var(--color-text)" }}>{s.text}</p>
              <p style={{ marginTop: "auto", paddingTop: "0.6rem", borderTop: "1px solid var(--color-hairline)", fontSize: "0.82rem", color: "var(--color-text-muted)", lineHeight: 1.45 }}>
                Source:{" "}
                <a href={s.url} target="_blank" rel="noopener noreferrer" style={textLink}>
                  {s.source}
                  <span className="sr-only"> (opens in a new tab)</span>
                </a>
                , {s.date}
              </p>
            </li>
          ))}
        </ul>
        <p style={{ fontSize: "0.85rem", color: "var(--color-text-muted)", marginTop: "1rem" }}>{PUBLIC_STATS_NOTE}</p>
        <CtaRow />
      </Section>

      {/* The shift: search results vs an AI answer */}
      <Section id="the-shift" labelledBy="shift-title">
        <div className="grid grid-cols-1 lg:grid-cols-[minmax(0,0.9fr)_minmax(0,1.1fr)] gap-10 items-center">
          <div>
            <p style={eyebrow}>The shift</p>
            <h2 id="shift-title" style={h2}>From a page of links to a short answer</h2>
            <p style={muted}>
              Search shows a page of links, and people compare them. An AI assistant can reply with one short answer that names only a few businesses. Clear, consistent public information can improve your chances of being one of them. Nobody can promise it.
            </p>
            <CtaRow />
          </div>
          <Tabs
            label="Search results compared with an AI answer"
            variant="slides"
            items={[
              { id: "shift-search", label: "Search results", content: <SearchResultsMock /> },
              { id: "shift-ai", label: "AI answer", content: <ChatAnswerMock sample="salon" caption="An AI-style answer" /> },
            ]}
          />
        </div>
      </Section>

      {/* How it works: tabbed panel and the four signal pillars */}
      <HowItWorksSection />

      {/* SEO vs AEO vs GEO */}
      <CompareSection />

      {/* Our method: five numbered steps */}
      <MethodSection paidAudit={paidAudit} />

      {/* Why GrowVera: six tiles */}
      <WhySection />

      {/* Pricing summary */}
      <PlansSection paidAudit={paidAudit} />

      {/* Your own numbers (the visitor's arithmetic, not a prediction) */}
      <Section id="whats-at-stake" labelledBy="stake-title" narrow>
        <p style={eyebrow}>Your own numbers</p>
        <h2 id="stake-title" style={h2}>What could more work be worth?</h2>
        <p style={muted}>Put in your own numbers. Nothing you type here is sent anywhere. The figure is illustrative, not a prediction.</p>
        <div style={{ marginTop: "1.5rem" }}>
          <StakeEstimator formId="check" />
        </div>
      </Section>

      {/* Sample findings view */}
      <Section id="sample-dashboard" labelledBy="sample-title" tint>
        <p style={eyebrow}>Sample findings</p>
        <h2 id="sample-title" style={h2}>What audit findings can look like</h2>
        <p style={{ ...muted, marginBottom: "2rem" }}>A made-up salon, laid out on one screen. Every name and number below is invented.</p>
        <DashboardSample />
        <CtaRow />
      </Section>

      {/* Closing band with the full free-check form */}
      <section id="free-check" aria-labelledby="close-title" style={{ paddingTop: "clamp(3.5rem, 8vw, 6rem)", paddingBottom: "clamp(3.5rem, 8vw, 6rem)" }}>
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-[minmax(0,1fr)_minmax(0,30rem)] gap-8 lg:gap-12 items-center" style={{ background: "var(--color-accent-deepest)", borderRadius: "2rem", padding: "clamp(1.25rem, 5vw, 3.5rem)" }}>
            <div>
              <p style={{ ...eyebrow, color: "var(--color-on-dark-80)" }}>Free AI visibility check</p>
              <h2 id="close-title" style={{ ...h2, color: "#fff" }}>Send a request. We follow up by email.</h2>
              <p style={{ fontSize: "1.05rem", color: "var(--color-on-dark-92)", lineHeight: 1.65, maxWidth: "32rem" }}>
                It is free and needs no logins. A request is not a finished report, and there is no promised turnaround.
              </p>
              <p style={{ marginTop: "1.25rem", fontSize: "0.98rem", color: "var(--color-on-dark-92)" }}>
                Rather talk first?{" "}
                <a href={SITE.bookingUrl} target="_blank" rel="noopener noreferrer" style={{ color: "#fff", fontWeight: 700, textUnderlineOffset: "3px" }}>
                  Book a call with {SITE.founderFirstName}
                  <span className="sr-only"> (opens in a new tab)</span>
                </a>
              </p>
            </div>
            <LeadForm id="check" paidAudit={paidAudit} />
          </div>
        </div>
      </section>

      {/* FAQ accordion */}
      <Section id="faq" labelledBy="faq-title" tint>
        <div className="grid grid-cols-1 lg:grid-cols-[18rem_1fr] gap-8">
          <div>
            <p style={eyebrow}>FAQ</p>
            <h2 id="faq-title" style={h2}>Straight answers</h2>
            <p style={{ ...muted, fontSize: "0.98rem" }}>
              Haven&apos;t found it? Email <a href={`mailto:${SITE.email}`} style={textLink}>{SITE.email}</a>
            </p>
          </div>
          <div style={{ display: "grid", gap: "0.6rem" }}>
            {visible.map((item, i) => (
              <details key={item.q} open={i === 0} className="gv-faq">
                <summary>{item.q}</summary>
                <p>{item.a}</p>
              </details>
            ))}
            <details className="gv-faq">
              <summary style={{ color: "var(--color-accent-deep)" }}>Show more questions</summary>
              <div style={{ display: "grid", gap: "0.4rem", paddingBottom: "0.6rem" }}>
                {more.map((item) => (
                  <details key={item.q} className="gv-faq gv-faq-inner">
                    <summary>{item.q}</summary>
                    <p>{item.a}</p>
                  </details>
                ))}
              </div>
            </details>
          </div>
        </div>
      </Section>

      <ExitIntent />
    </div>
  );
}
