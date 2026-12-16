import { ChatText, Check, DeviceMobile, Phone, Star } from "@phosphor-icons/react/dist/ssr";
import CastChip from "@/components/motion/CastChip";
import LoopVideo from "@/components/motion/LoopVideo";
import Reveal from "@/components/motion/Reveal";
import FounderNote from "@/components/FounderNote";
import ScorecardForm, { ScorecardRiskNote } from "@/components/ScorecardForm";
import StakeEstimator from "@/components/StakeEstimator";
import StatFigure from "@/components/StatFigure";
import ChatAnswerMock from "@/components/visuals/ChatAnswerMock";
import ScorecardPeek from "@/components/visuals/ScorecardPeek";
import ScorecardSample from "@/components/visuals/ScorecardSample";
import SearchResultsMock from "@/components/visuals/SearchResultsMock";
import { getStat } from "@/lib/publicStats";
import { SITE } from "@/lib/site";
import { freeCheckLive, scorecardTurnaroundLine } from "@/lib/freeCheck";
import { faqStructuredData } from "@/lib/tiers";
import { FLAT_PRICE_LINE } from "@/lib/plans";
import { BookLink, CTA, CastHead, Eyebrow, RunCheck, Section, body, h1, h2, lead, muted } from "./ui";
import { StepsPricingSection, type StepsPricingCopy } from "./sections";

/**
 * Homepage. Copy rules (owner, 10 and 13 Dec 2026): pain first, plain words, one ask per
 * screen, under 900 words in total. One primary action, "Get my free Scorecard"
 * (the form, #check), and one secondary, "Talk to Basem" (/book). The full plan
 * cards live on /pricing; here the plans are steps with their prices.
 * Angle: homeowners judge an installer before anyone replies (the website enquiry
 * path on a phone, Google reviews next to nearby rivals, the answer they get).
 * Order: the problem, what leaving it costs, the GrowVera fix, why GrowVera (the work after
 * the lead, 15 Dec 2026), then the ask.
 * Say-it-once lines on this page: "Basem sends/checks every Scorecard" (the sample
 * section bubble), "free, no logins" (the logins FAQ), the Scorecard's three checks
 * (the solution section; the sample is only captioned elsewhere).
 */

/** The six questions on the home page. Exactly these; FAQPage data is built from them. */
const HOME_FAQS: readonly { q: string; a: string }[] = [
  { q: "How long does the free Scorecard take?", a: freeCheckLive() ? "Not instant. It runs after you send the form, then arrives by email. There is no fixed time." : "Not instant. It is emailed to you, with no fixed number of days." },
  { q: "Does the Scorecard check how fast I reply to leads?", a: "Not by default. If you agree to it, we send one test enquiry and time how long the reply takes. Otherwise it is a topic for the call." },
  { q: "Do I need to give you website or Google logins?", a: "No. The Scorecard is free and works from public information: your website, your Google listing and what AI assistants say about your area." },
  { q: "Can you promise more installs or a #1 ranking?", a: "No. Nobody can honestly promise a position or more installs. The Scorecard shows what homeowners see today and what to fix first." },
  { q: "Who actually does the work?", a: "Basem, the founder. You deal with Basem from the Scorecard to the call." },
  { q: "Is there a long-term lock-in?", a: "Never Miss a Job has a 3-month minimum, then runs month to month. Pipeline is month to month from the start. You cancel by email, with no exit fee. The free Scorecard has no contract." },
];

/** What a homeowner checks before calling an installer back: the three parts of the Scorecard. */
const LOOKUPS = [
  { icon: DeviceMobile, title: "Your site, in their hand", text: "Is the number tap-to-call, and is the quote button easy to find on a phone?" },
  { icon: Star, title: "Your reviews, beside a rival's", text: "How your Google rating and review count read against the installers nearby." },
  { icon: ChatText, title: "The answer an assistant gives", text: "Whether AI assistants name you when a homeowner asks about your area." },
] as const;


const card = { padding: "clamp(1.25rem, 3vw, 1.75rem)" } as const;

/** Hero ticks: four deliverables, each labelled free or paid so nothing paid reads as free (WS3 review, 16 Dec). Each is a line in src/lib/plans.ts or the Scorecard. */
const HERO_TICKS = [
  { tag: "Free Scorecard", text: "your enquiry path tested on a phone" },
  { tag: "Free Scorecard", text: "your Google reviews beside nearby installers" },
  { tag: "Paid plan", text: "missed-call text-back on a tool in your name" },
  { tag: "Paid plan", text: "a quote follow-up script for day 2, 7 and 14" },
] as const;

/** Why GrowVera, one line each. Every line is true today (src/lib/plans.ts, /terms). */
const WHY_LINES = [
  FLAT_PRICE_LINE,
  "Your website, Google profile, review links and tools stay yours.",
  "We do not guarantee more installs. Each month you see where enquiries stall and what we fixed.",
] as const;

const HOME_STEPS: StepsPricingCopy = {
  eyebrow: "From Scorecard to monthly plan",
  heading: "You pay nothing until you have agreed a written scope.",
  lead: "Each step is optional, and you can stop after the Scorecard.",
  stepText: {
    call: "Optional. Basem walks you through what to fix first.",
    fix: "A fixed list of changes, written down and agreed before any payment.",
  },
};

export default function HomeView({ paidAudit = false }: { paidAudit?: boolean }) {
  const leadPrice = getStat("solarquotes-lead");
  const turnaround = scorecardTurnaroundLine();
  const founderLine = "Basem checks every Scorecard before it is emailed to you.";

  return (
    <div style={{ background: "var(--color-bg)" }}>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(faqStructuredData(HOME_FAQS)) }} />

      {/* 1. Hero. Left: the pain, then a preview of the Scorecard. Right: the one ask, with the cast standing on it. */}
      <section id="hero" aria-labelledby="home-title" style={{ position: "relative", zIndex: 1, paddingTop: "clamp(5.5rem, 11vw, 8.5rem)", paddingBottom: "var(--space-section)" }}>
        <div className="gv-container grid grid-cols-1 lg:grid-cols-12 gap-x-12 gap-y-6 items-start">
          <div className="lg:col-span-6">
            <p className="gv-eyebrow" style={{ color: "var(--color-text)" }}>For Solar &amp; Battery and HVAC installers</p>
            <h1 id="home-title" style={h1}>
              Solar &amp; HVAC installers: see where your enquiries <span className="gv-mark">go cold</span>
            </h1>
            {/* Hero copy column uses 4 sizes only: H1, body (lead and ticks), eyebrow, small print. */}
            <p style={{ ...body, margin: "1.1rem 0 0", maxWidth: "34rem", color: "var(--color-text)" }}>
              A shared lead goes to other installers too. GrowVera sets up the follow-up in your own phone, website and software.
            </p>
            {/* Two actions on every screen size: the Scorecard (amber) and a call (outlined). */}
            <div className="flex flex-wrap items-center gap-3" style={{ marginTop: "1.5rem" }}>
              {/* Desktop hides this one: the form's own button sits beside it, so amber stays at 2 per screen. */}
              <span className="lg:hidden"><RunCheck href="#check">{CTA.hero}</RunCheck></span>
              <a href={SITE.phoneHref} className="gv-btn gv-btn--ghost" aria-label={`Call GrowVera on ${SITE.phone}`}>
                <Phone size={16} weight="bold" aria-hidden="true" /> {SITE.phone}
              </a>
            </div>
            <ScorecardRiskNote />
            {/* Four deliverables, each one a real line in src/lib/plans.ts or the Scorecard. No results. */}
            <ul aria-label="What GrowVera does" style={{ listStyle: "none", margin: "1.25rem 0 0", padding: 0, display: "grid", gap: "0.55rem" }}>
              {HERO_TICKS.map(({ tag, text }) => (
                <li key={text} style={{ ...body, display: "flex", gap: "0.6rem", alignItems: "flex-start", color: "var(--color-text)" }}>
                  <span aria-hidden="true" style={{ flex: "0 0 auto", marginTop: "0.2rem", width: "1.25rem", height: "1.25rem", borderRadius: "999px", background: "var(--ink-900)", color: "#fff", display: "grid", placeItems: "center" }}>
                    <Check size={12} weight="bold" />
                  </span>
                  <span><strong style={{ fontWeight: 700 }}>{tag}:</strong> {text}</span>
                </li>
              ))}
            </ul>
            {/* Desktop only: on a phone the form comes straight after the lead. The full sample is further down. */}
            <div className="hidden lg:block" style={{ marginTop: "calc(var(--space-4) + 0.6rem)" }}>
              <ScorecardPeek />
            </div>
          </div>
          <div className="lg:col-span-6">
            {turnaround ? <p style={{ ...muted, margin: "0 0 0.75rem", textAlign: "right" }}>{turnaround}</p> : null}
            {/* The capture card sits in a dark brand frame so it reads as the one place to act. */}
            <div style={{ borderRadius: "calc(var(--radius-1) + 6px)", padding: "6px", background: "var(--accent-brand)", boxShadow: "var(--shadow-e2)", position: "relative", zIndex: 0 }}>
              <ScorecardForm id="check" paidAudit={paidAudit} />
            </div>
            <div style={{ marginTop: "1rem" }}>
              <FounderNote compact>{founderLine}</FounderNote>
            </div>
          </div>
        </div>
      </section>

      {/* 2. The pain, in one published figure. */}
      <Section id="why" labelledBy="why-title" tint>
        <CastHead loop="ping" id="why-title" eyebrow="Why leads go quiet" title="What one shared lead costs an installer" intro="Homeowners send installer enquiries from a phone. A buried phone number or a quote button they cannot find can send them to the next name on the list." />
        <Reveal className="gv-e1" style={{ ...card, maxWidth: "40rem" }}>
          <StatFigure stat={leadPrice} size="small" />
        </Reveal>
      </Section>

      {/* 3. The pain in the visitor's own numbers; the next step sits under the result. */}
      <Section id="calculator" labelledBy="calculator-title">
        <CastHead loop="volt" side="left" id="calculator-title" eyebrow="What leaving it costs" title="What do cold leads cost, on your numbers?" intro="Change any number. Nothing you type is sent anywhere." />
        <StakeEstimator cta={{ href: "#check", label: CTA.hero }} />
      </Section>

      {/* 4. The solution: the three things homeowners check, beside a sample AI answer. */}
      <Section id="how-homeowners-check" labelledBy="solution-title" style={{ borderTop: "1px solid var(--color-border)" }}>
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-x-10 gap-y-8 items-center">
          <div className="lg:col-span-6">
            <Eyebrow>What homeowners check</Eyebrow>
            <h2 id="solution-title" style={h2}>What does a homeowner see when they look you up?</h2>
            <p style={{ ...body, margin: "1rem 0 1.5rem", maxWidth: "34rem" }}>
              GrowVera is a Sydney-based service for Australian solar, battery and ducted air conditioning installers. It shows what a homeowner sees when they look you up.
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
            <p style={{ ...muted, margin: "1.25rem 0 0" }}>
              Read the <a href="/solar-and-battery" className="gv-link">Solar & Battery installers</a> page or the <a href="/hvac" className="gv-link">HVAC installers</a> page.
            </p>
            <LoopVideo name="starla" ratio="1 / 1" className="gv-loop-soft" style={{ width: "11rem", marginTop: "1.25rem" }} />
          </div>
          <div className="lg:col-span-6" style={{ display: "grid", gap: "1.5rem" }}>
            {/* Mobile only: on desktop the hero Scorecard preview already shows the reviews comparison. */}
            <div className="lg:hidden">
              <SearchResultsMock />
            </div>
            <Reveal>
              <ChatAnswerMock />
            </Reveal>
          </div>
        </div>
      </Section>

      {/* 4b. Why GrowVera: the work after the lead (docs/research/2026-12-growvera-differentiation-strategy.md). */}
      <Section id="why-growvera" labelledBy="why-growvera-title" width="narrow" style={{ borderTop: "1px solid var(--color-border)" }}>
        <Eyebrow>Why GrowVera</Eyebrow>
        <h2 id="why-growvera-title" style={h2}>Most installer marketing stops at the lead. Your work starts there.</h2>
        <p style={{ ...body, margin: "1rem 0 0" }}>
          You sell solar, batteries or ducted air, and many customers want two of them. We work on the gap between their enquiry and your deposit: the reply, the quote, the follow-up and the review.
        </p>
        <ul style={{ ...body, margin: "1rem 0 0", paddingLeft: "1.2rem", display: "grid", gap: "0.4rem" }}>
          {WHY_LINES.map((line) => (
            <li key={line}>{line}</li>
          ))}
        </ul>
      </Section>

      {/* 5. The outcome: the Scorecard itself. */}
      <Section id="scorecard" labelledBy="scorecard-title" tint>
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-x-10 gap-y-8 items-start">
          <div className="lg:col-span-4 lg:sticky" style={{ top: "6rem" }}>
            <Eyebrow>Sample</Eyebrow>
            <h2 id="scorecard-title" style={h2}>What your free Scorecard looks like</h2>
            <p style={{ ...body, margin: "1rem 0 1.5rem" }}>One page in plain words, with the first fixes to make.</p>
            <Reveal className="gv-said" style={{ margin: "0 0 1.5rem" }}>
              <CastChip name="ping" size={56} />
              <span className="gv-bubble">{freeCheckLive() ? "Basem sends you every Scorecard." : "Basem checks every Scorecard by hand."}</span>
            </Reveal>
            <RunCheck href="#check">{CTA.hero}</RunCheck>
            <ScorecardRiskNote />
          </div>
          <Reveal className="lg:col-span-8">
            <ScorecardSample />
          </Reveal>
        </div>
      </Section>

      {/* 6. How it works and what it costs (shared with the industry pages). */}
      <StepsPricingSection copy={HOME_STEPS} />

      {/* 7. FAQ: exactly the six questions above. "Who actually does the work?" covers the founder. */}
      <Section id="faq" labelledBy="faq-title">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-x-10 gap-y-6">
          <div className="lg:col-span-4">
            <div className="lg:sticky" style={{ top: "6rem" }}>
              <h2 id="faq-title" style={h2}>Questions installers ask before requesting a Scorecard</h2>
              <p style={{ ...muted, margin: "0.75rem 0 1.1rem" }}>Ask Basem anything else on a call.</p>
              <BookLink label={CTA.talkShort} />
              <LoopVideo name="breeze" ratio="1 / 1" className="gv-loop-soft hidden lg:block" style={{ width: "13rem", marginTop: "1.5rem" }} />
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

      {/* 8. Founder teaser: who the visitor deals with, linking to /about. */}
      <Section id="founder" labelledBy="founder-title" tint>
        <div style={{ maxWidth: "44rem" }}>
          <Eyebrow>Who you&apos;ll deal with</Eyebrow>
          <h2 id="founder-title" style={h2}>Built by someone who answered questions for 450 clients.</h2>
          <p style={{ ...body, margin: "0 0 1rem" }}>
            Before GrowVera, Basem looked after 450 clients at a Sydney financial advice practice and answered 60 to 80 of their questions a week. Homeowners size up an installer on the same thing: how clearly, and how quickly, someone answers.
          </p>
          <p style={{ ...body, margin: "0 0 1.25rem" }}>
            GrowVera shows you what a homeowner sees about your business before anyone has replied.
          </p>
          <FounderNote compact />
          <p style={{ margin: "1.25rem 0 0" }}>
            <a href="/about" className="gv-link gv-link-arrow">Read Basem&apos;s story</a>
          </p>
        </div>
      </Section>

      {/* 9. Final band: one button back to the form. No gap to the footer. */}
      <section id="final-cta" aria-labelledby="close-title" className="gv-on-dark gv-section" style={{ background: "var(--color-accent)", marginBottom: 0 }}>
        <div className="gv-container" style={{ display: "grid", justifyItems: "center", textAlign: "center" }}>
          <div aria-hidden="true" style={{ display: "flex", gap: "0.6rem", marginBottom: "1.5rem" }}>
            {(["sunny", "volt", "breeze", "ping", "starla"] as const).map((name, i) => (
              <CastChip key={name} name={name} size={52} phase={i / 5} ring />
            ))}
          </div>
          <h2 id="close-title" style={{ ...h2, color: "#fff", maxWidth: "22ch" }}>Find out what a homeowner finds before they call you back.</h2>
          <p style={{ fontSize: "var(--step-2)", color: "rgba(255,255,255,0.92)", lineHeight: 1.65, maxWidth: "32rem", margin: "1rem 0 1.75rem" }}>
            Ask for your free Scorecard. No obligation.
          </p>
          <RunCheck href="#check" variant="light">{CTA.hero}</RunCheck>
          <ScorecardRiskNote align="center" light />
        </div>
      </section>
    </div>
  );
}
