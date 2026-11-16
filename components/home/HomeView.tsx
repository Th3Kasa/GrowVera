import LeadForm from "@/components/LeadForm";
import StakeEstimator from "@/components/StakeEstimator";
import TrustRow from "@/components/TrustRow";
import { CaseStudies, ClientLogos, Counters, FounderBio, FounderPhoto, LeadMagnet, Reviews, Testimonials, VideoSlot } from "@/components/proof/slots";
import { GST_LINE, PUBLIC_PLANS, planPriceLabel } from "@/lib/plans";
import PlanLink from "@/components/PlanLink";
import { SAMPLE_CHECK, formatSampleDate } from "@/lib/sampleCheck";
import { SITE } from "@/lib/site";
import { faqStructuredData, visibleFaqs, FAQS, VISIBLE_FAQ_COUNT } from "@/lib/tiers";
import { EvidenceCard, RunCheck, display, eyebrow, h2, muted, textLink } from "./ui";

const freePlan = PUBLIC_PLANS.find((plan) => plan.id === "free")!;
const REQUEST_LINE = "The form stores a request. It does not query an assistant by itself.";

const wont = [
  "No link swaps or paid links.",
  "No fake or incentivised reviews.",
  "No photos presented as jobs that were not done.",
  "No promise that an assistant will name you.",
  "No lock-in and no exit fee on a plan agreed in writing.",
  "No check, audit or monthly report is produced by the form.",
];

const exampleStamp = `example · ${formatSampleDate(SAMPLE_CHECK.updated)} · fictional`;
const firstRow = SAMPLE_CHECK.rows[0];

export default function HomeView({ paidAudit = false }: { paidAudit?: boolean }) {
  const visible = visibleFaqs();
  const more = FAQS.slice(VISIBLE_FAQ_COUNT);
  return (
    <div className="home-pad" style={{ background: "var(--color-bg)" }}>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(faqStructuredData(visible)) }} />

      <section id="hero" aria-labelledby="home-title" style={{ paddingTop: "clamp(6.5rem, 12vw, 9rem)", paddingBottom: "clamp(2.5rem, 6vw, 4.5rem)" }}>
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
          <p style={{ marginBottom: "1.25rem" }}>
            <a href="/how-we-check" style={{ display: "inline-flex", alignItems: "center", border: "1px solid var(--color-accent-border)", background: "var(--color-accent-card)", color: "var(--color-accent-deepest)", borderRadius: 999, padding: "0.4rem 0.85rem", fontSize: "0.85rem", fontWeight: 700, textDecoration: "none" }}>
              See a worked example of the check format
            </a>
          </p>
          <div className="grid grid-cols-1 lg:grid-cols-[1fr_minmax(0,30rem)] gap-10 lg:gap-x-14 items-start">
            <div>
              <h1 id="home-title" style={{ fontFamily: display, fontSize: "clamp(2.6rem, 5.2vw, 4rem)", fontWeight: 900, lineHeight: 1, letterSpacing: "-0.04em", marginBottom: "1.1rem", color: "var(--color-text)" }}>
                Does AI <span style={{ color: "var(--color-accent)" }}>recommend</span> you?
              </h1>
              <p style={{ ...muted, fontSize: "1.125rem", marginBottom: "1.1rem" }}>
                Asking an assistant who to call can return a few names. This form stores a request for your service and suburb. It does not query an assistant by itself.
              </p>
              <div style={{ display: "flex", flexWrap: "wrap", gap: "1rem", alignItems: "center" }}>
                <RunCheck />
                <a href={SITE.bookingUrl} target="_blank" rel="noopener noreferrer" style={textLink}>
                  Book a call with {SITE.founderFirstName}
                  <span className="sr-only"> (opens in a new tab)</span>
                </a>
              </div>
              <p style={{ fontSize: "0.92rem", color: "var(--color-text)", lineHeight: 1.55, marginTop: "0.9rem" }}>
                Free. No logins. A request is not a finished report, and there is no promised turnaround.
              </p>
              <TrustRow />
            </div>
            <div className="lg:row-span-2">
              <LeadForm id="check" paidAudit={paidAudit} />
            </div>
            <EvidenceCard kicker="Example only — not a result" question="Who's a good plumber in Cronulla?" stamp="illustration · not a recorded answer">
              Here are a few well-reviewed options: <b>[Competitor A]</b>, known for fast call-outs; <b>[Competitor B]</b>, a family business with strong reviews; <b>[Competitor C]</b>…
              An example only. It is not a result from your business.
            </EvidenceCard>
          </div>
        </div>
      </section>

      <VideoSlot />

      <section aria-labelledby="method-links" style={{ background: "var(--color-bg-section)", paddingTop: "clamp(2.5rem, 6vw, 4rem)", paddingBottom: "clamp(2.5rem, 6vw, 4rem)" }}>
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
          <h2 id="method-links" style={h2}>The method is written down</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4" style={{ marginTop: "1rem" }}>
            <a href="/how-we-check" style={{ display: "block", background: "var(--color-bg-card)", border: "1px solid var(--color-border)", borderRadius: "1rem", padding: "1.2rem", textDecoration: "none" }}>
              <p style={{ fontWeight: 800, color: "var(--color-text)", marginBottom: "0.35rem" }}>Read the method</p>
              <p style={{ color: "var(--color-text-muted)", fontSize: "0.92rem", lineHeight: 1.55 }}>What a finished free check is defined to contain, and a made-up example.</p>
            </a>
            <a href="/how-we-check#hwc-example" style={{ display: "block", background: "var(--color-bg-card)", border: "1px solid var(--color-border)", borderRadius: "1rem", padding: "1.2rem", textDecoration: "none" }}>
              <p style={{ fontWeight: 800, color: "var(--color-text)", marginBottom: "0.35rem" }}>See a worked example</p>
              <p style={{ color: "var(--color-text-muted)", fontSize: "0.92rem", lineHeight: 1.55 }}>Fictional Plumbing Co, Sampleton. It is not a result for any business.</p>
            </a>
          </div>
          <ClientLogos />
          <Counters />
        </div>
      </section>

      <section id="how-it-works" aria-labelledby="how-title" style={{ paddingTop: "clamp(3rem, 7vw, 6rem)", paddingBottom: "clamp(3rem, 7vw, 6rem)", scrollMarginTop: "5.5rem" }}>
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
          <p style={eyebrow}>How it works</p>
          <h2 id="how-title" style={h2}>Three steps.</h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4" style={{ marginTop: "1.25rem" }}>
            <article style={{ background: "var(--color-bg-card)", border: "1px solid var(--color-border)", borderRadius: "1rem", padding: "1.2rem" }}>
              <p style={{ fontFamily: display, fontWeight: 900, color: "var(--color-text-faint)" }}>01</p>
              <h3 style={{ fontFamily: display, fontSize: "1.15rem", fontWeight: 800, margin: "0.35rem 0" }}>We take a request</h3>
              <p style={muted}>{REQUEST_LINE} No logins.</p>
            </article>
            <article style={{ background: "var(--color-bg-card)", border: "1px solid var(--color-border)", borderRadius: "1rem", padding: "1.2rem" }}>
              <p style={{ fontFamily: display, fontWeight: 900, color: "var(--color-text-faint)" }}>02</p>
              <h3 style={{ fontFamily: display, fontSize: "1.15rem", fontWeight: 800, margin: "0.35rem 0" }}>If a check is later prepared</h3>
              <p style={muted}>{freePlan.includes[0]}</p>
              <div style={{ marginTop: "0.8rem" }}>
                <EvidenceCard kicker="Example — fictional business" question={firstRow.question} stamp={exampleStamp}>
                  Assistant 1 named {firstRow.named[0].join(", ")}. Assistant 2 named {firstRow.named[1].join(", ")}.
                </EvidenceCard>
              </div>
            </article>
            <article style={{ background: "var(--color-bg-card)", border: "1px solid var(--color-border)", borderRadius: "1rem", padding: "1.2rem" }}>
              <p style={{ fontFamily: display, fontWeight: 900, color: "var(--color-text-faint)" }}>03</p>
              <h3 style={{ fontFamily: display, fontSize: "1.15rem", fontWeight: 800, margin: "0.35rem 0" }}>What it is meant to record</h3>
              <ul style={{ margin: 0, paddingLeft: "1.1rem", display: "grid", gap: "0.4rem" }}>
                {freePlan.includes.slice(1).map((item) => (
                  <li key={item} style={{ fontSize: "0.92rem", color: "var(--color-text-muted)", lineHeight: 1.55 }}>{item}</li>
                ))}
              </ul>
            </article>
          </div>
          <p style={{ marginTop: "1.25rem" }}>
            <RunCheck />
          </p>
          <p style={{ ...muted, marginTop: "0.9rem" }}>
            <a href="/how-we-check" style={textLink}>Read the method, with a worked example</a>
          </p>
        </div>
      </section>

      <section aria-labelledby="mid-cta" style={{ background: "var(--color-bg-subtle)", paddingTop: "clamp(1.5rem, 4vw, 2.5rem)", paddingBottom: "clamp(1.5rem, 4vw, 2.5rem)" }}>
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8" style={{ display: "flex", flexWrap: "wrap", gap: "1rem", alignItems: "center", justifyContent: "space-between" }}>
          <h2 id="mid-cta" style={{ ...h2, marginBottom: 0, fontSize: "clamp(1.25rem, 2.5vw, 1.7rem)" }}>Business name, service and suburb. No logins.</h2>
          <RunCheck />
        </div>
      </section>

      <section aria-labelledby="sample-title" style={{ paddingTop: "clamp(3rem, 7vw, 6rem)", paddingBottom: "clamp(3rem, 7vw, 6rem)" }}>
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
          <p style={eyebrow}>Worked example</p>
          <h2 id="sample-title" style={h2}>One fictional plumber. No other example is published.</h2>
          <p style={muted}>Every card is an example. None of them is a result for a real business.</p>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4" style={{ marginTop: "1.25rem" }}>
            <article style={{ background: "var(--color-bg-card)", border: "1px solid var(--color-border)", borderRadius: "1rem", padding: "1.1rem" }}>
              <h3 style={{ fontFamily: display, fontSize: "1.05rem", fontWeight: 800 }}>Plumber</h3>
              <p style={{ fontSize: "0.78rem", fontWeight: 700, color: "var(--color-accent-deep)", margin: "0.35rem 0 0.6rem" }}>Example — fictional business</p>
              <p style={{ fontSize: "0.92rem", color: "var(--color-text)", lineHeight: 1.55 }}>{SAMPLE_CHECK.business}, {SAMPLE_CHECK.suburb}. {firstRow.question}</p>
              <p style={{ fontSize: "0.85rem", color: "var(--color-text-muted)", marginTop: "0.45rem" }}>{exampleStamp}</p>
            </article>
            <article style={{ background: "var(--color-bg-card)", border: "1px solid var(--color-border)", borderRadius: "1rem", padding: "1.1rem" }}>
              <h3 style={{ fontFamily: display, fontSize: "1.05rem", fontWeight: 800 }}>Electrician</h3>
              <p style={{ fontSize: "0.92rem", color: "var(--color-text-muted)", lineHeight: 1.55, marginTop: "0.6rem" }}>No separate worked example is published for this trade. The published example is the fictional plumber.</p>
            </article>
            <article style={{ background: "var(--color-bg-card)", border: "1px solid var(--color-border)", borderRadius: "1rem", padding: "1.1rem" }}>
              <h3 style={{ fontFamily: display, fontSize: "1.05rem", fontWeight: 800 }}>Air-conditioning</h3>
              <p style={{ fontSize: "0.92rem", color: "var(--color-text-muted)", lineHeight: 1.55, marginTop: "0.6rem" }}>No separate worked example is published for this trade. The published example is the fictional plumber.</p>
            </article>
          </div>
          <p style={{ marginTop: "1.1rem" }}><a href="/how-we-check" style={textLink}>See the worked example</a></p>
          <CaseStudies />
        </div>
      </section>

      <section aria-labelledby="outline-title" style={{ background: "var(--color-bg-section)", paddingTop: "clamp(3rem, 7vw, 6rem)", paddingBottom: "clamp(3rem, 7vw, 6rem)" }}>
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
          <p style={eyebrow}>If a check is later prepared</p>
          <h2 id="outline-title" style={h2}>What a finished check is meant to cover</h2>
          <p style={muted}>These lines are the defined measurement. They are not a statement that a check has been produced.</p>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4" style={{ marginTop: "1.25rem" }}>
            {freePlan.includes.map((item) => (
              <article key={item} style={{ background: "var(--color-bg-card)", border: "1px solid var(--color-border)", borderRadius: "1rem", padding: "1.15rem" }}>
                <p style={{ fontSize: "0.92rem", color: "var(--color-text)", lineHeight: 1.55 }}>{item}</p>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section id="what-we-wont-do" aria-labelledby="wont-title" style={{ paddingTop: "clamp(3rem, 7vw, 6rem)", paddingBottom: "clamp(3rem, 7vw, 6rem)", scrollMarginTop: "5.5rem" }}>
        <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8">
          <p style={eyebrow}>Limits</p>
          <h2 id="wont-title" style={h2}>What we will not do</h2>
          <ul style={{ listStyle: "disc", paddingLeft: "1.2rem", margin: 0, display: "grid", gap: "0.45rem" }}>
            {wont.map((line) => (
              <li key={line} style={{ color: "var(--color-text)", lineHeight: 1.55 }}>{line}</li>
            ))}
          </ul>
        </div>
      </section>

      <section aria-labelledby="free-band" style={{ background: "var(--color-accent-card)", paddingTop: "clamp(2.5rem, 6vw, 4rem)", paddingBottom: "clamp(2.5rem, 6vw, 4rem)" }}>
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
          <h2 id="free-band" style={h2}>Which names would a finished check record?</h2>
          <p style={muted}>AI assistants are not named here. {REQUEST_LINE}</p>
          <p style={{ marginTop: "1rem" }}><RunCheck /></p>
        </div>
      </section>

      <section id="whats-at-stake" style={{ paddingTop: "clamp(3rem, 7vw, 6rem)", paddingBottom: "clamp(3rem, 7vw, 6rem)", scrollMarginTop: "5.5rem" }}>
        <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8">
          <p style={eyebrow}>Your own numbers</p>
          <h2 style={h2}>What could more work be worth?</h2>
          <p style={muted}>Put in your own numbers. Nothing you type here is sent anywhere. The figure is illustrative, not a prediction.</p>
          <div style={{ marginTop: "1.25rem" }}>
            <StakeEstimator formId="check" />
          </div>
        </div>
      </section>

      <section id="plans" style={{ background: "var(--color-bg-section)", paddingTop: "clamp(3rem, 7vw, 6rem)", paddingBottom: "clamp(3rem, 7vw, 6rem)", scrollMarginTop: "5.5rem" }}>
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
          <p style={eyebrow}>Plans</p>
          <h2 style={h2}>Prices</h2>
          <p style={muted}>The free path is a request. The monthly prices are not sold from this website.</p>
          <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4" style={{ marginTop: "1.25rem" }}>
            {PUBLIC_PLANS.map((plan) => (
              <article key={plan.id} style={{ background: "var(--color-bg-card)", border: "1px solid var(--color-border)", borderRadius: "1rem", padding: "1.15rem", display: "flex", flexDirection: "column" }}>
                <h3 style={{ fontSize: "0.78rem", fontWeight: 700, letterSpacing: "0.08em", textTransform: "uppercase", color: "var(--color-accent-deep)" }}>{plan.name}</h3>
                <p style={{ fontFamily: display, fontSize: "1.55rem", fontWeight: 800, margin: "0.35rem 0" }}>{planPriceLabel(plan)}</p>
                {plan.priceNote ? <p style={{ fontSize: "0.85rem", color: "var(--color-text)", lineHeight: 1.45, marginBottom: "0.4rem" }}>{plan.priceNote}</p> : null}
                <p style={{ fontSize: "0.9rem", color: "var(--color-text-muted)", lineHeight: 1.5 }}>{plan.summary}</p>
                <div style={{ marginTop: "auto", paddingTop: "0.9rem" }}>
                  <PlanLink plan={plan} style={{ color: "var(--color-accent-deep)", fontWeight: 700 }} />
                </div>
              </article>
            ))}
          </div>
          <p style={{ ...muted, marginTop: "1rem" }}>{GST_LINE}</p>
          <p style={{ marginTop: "0.6rem" }}><a href="/pricing" style={textLink}>Compare plans</a></p>
        </div>
      </section>

      <section aria-labelledby="founder-title" style={{ paddingTop: "clamp(3rem, 7vw, 6rem)", paddingBottom: "clamp(3rem, 7vw, 6rem)" }}>
        <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8">
          <p style={eyebrow}>Founder</p>
          <h2 id="founder-title" style={h2}>{SITE.founderFirstName}</h2>
          <FounderPhoto />
          <FounderBio />
          <p style={muted}>GrowVera is supervised by its founder.</p>
          <p style={{ marginTop: "1rem" }}>
            <a href={SITE.bookingUrl} target="_blank" rel="noopener noreferrer" style={textLink}>
              Book a call with {SITE.founderFirstName}
              <span className="sr-only"> (opens in a new tab)</span>
            </a>
          </p>
          <Testimonials />
          <Reviews />
        </div>
      </section>

      <LeadMagnet />

      <section id="faq" aria-labelledby="faq-title" style={{ background: "var(--color-bg-section)", paddingTop: "clamp(3rem, 7vw, 6rem)", paddingBottom: "clamp(3rem, 7vw, 6rem)", scrollMarginTop: "5.5rem" }}>
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 lg:grid-cols-[16rem_1fr] gap-8">
          <div>
            <p style={eyebrow}>Questions</p>
            <h2 id="faq-title" style={h2}>Straight answers.</h2>
            <p style={muted}>Haven&apos;t found it? Email <a href={`mailto:${SITE.email}`} style={textLink}>{SITE.email}</a></p>
          </div>
          <div>
            {visible.map((item) => (
              <details key={item.q} open style={{ borderTop: "1px solid var(--color-border)", padding: "0.85rem 0" }}>
                <summary style={{ cursor: "pointer", fontWeight: 700, color: "var(--color-text)" }}>{item.q}</summary>
                <p style={{ fontSize: "0.92rem", color: "var(--color-text-muted)", lineHeight: 1.65, marginTop: "0.55rem" }}>{item.a}</p>
              </details>
            ))}
            <details style={{ borderTop: "1px solid var(--color-border)", padding: "0.85rem 0" }}>
              <summary style={{ cursor: "pointer", fontWeight: 700, color: "var(--color-accent-deep)" }}>Show more</summary>
              {more.map((item) => (
                <details key={item.q} style={{ padding: "0.75rem 0 0" }}>
                  <summary style={{ cursor: "pointer", fontWeight: 700 }}>{item.q}</summary>
                  <p style={{ fontSize: "0.92rem", color: "var(--color-text-muted)", lineHeight: 1.65, marginTop: "0.45rem" }}>{item.a}</p>
                </details>
              ))}
            </details>
          </div>
        </div>
      </section>

      <section aria-labelledby="close-title" style={{ paddingTop: "clamp(2rem, 5vw, 3.5rem)", paddingBottom: "clamp(4rem, 9vw, 6rem)" }}>
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
          <div style={{ background: "var(--gradient-cta)", borderRadius: "1.5rem", padding: "clamp(2rem, 5vw, 3.5rem)", display: "flex", flexWrap: "wrap", gap: "1.25rem", alignItems: "center", justifyContent: "space-between" }}>
            <h2 id="close-title" style={{ fontFamily: display, fontSize: "clamp(1.75rem, 4vw, 2.6rem)", fontWeight: 900, color: "#fff", letterSpacing: "-0.03em", lineHeight: 1.05 }}>
              Send a request.<br />It is not a finished report.
            </h2>
            <a href="#check" style={{ display: "inline-flex", alignItems: "center", gap: "0.4rem", background: "#fff", color: "var(--color-accent-deepest)", fontWeight: 800, textDecoration: "none", borderRadius: 999, padding: "1rem 1.5rem" }}>
              Run my free check
            </a>
          </div>
        </div>
      </section>
    </div>
  );
}
