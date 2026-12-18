import CastChip from "@/components/motion/CastChip";
import Reveal from "@/components/motion/Reveal";
import FounderNote from "@/components/FounderNote";
import ScorecardForm, { ScorecardRiskNote } from "@/components/ScorecardForm";
import StakeEstimator from "@/components/StakeEstimator";
import StatFigure from "@/components/StatFigure";
import ScorecardPeek from "@/components/visuals/ScorecardPeek";
import { getStat } from "@/lib/publicStats";
import { scorecardTurnaroundLine } from "@/lib/freeCheck";
import { faqStructuredData } from "@/lib/tiers";
import { SITE } from "@/lib/site";
import { AUD_NOTE } from "@/lib/plans";
import { Check, X } from "@phosphor-icons/react/dist/ssr";
import ImageSlot from "@/components/services/ImageSlot";
import ServiceCard from "@/components/services/ServiceCard";
import { SERVICES, SERVICES_HUB } from "@/lib/services";
import { BookLink, CTA, Eyebrow, RunCheck, Section, SectionHead, body, h1, h2, h3, lead, muted } from "./ui";

/**
 * Homepage. The Founding Offer (owner, 16 Dec 2026): the story is Basem's own words, the
 * point is more booked quote visits = more jobs won. Primary action: "Apply for one of the
 * 3 places" (/book). Secondary: the free Scorecard form, kept lower down at #check.
 * Every payment line repeats the owner's terms exactly: no fee until 10 booked quote
 * visits, ad budget paid by the installer straight to Meta, price agreed at the first
 * meeting, nothing owed if we don't hit 10, an honest video in return.
 * Layout (redesign, Dec 2026): the V2 mockup's hero, step cards and green calculator band on
 * top, then the V1 mockup's sections. The mockups' own figures are not used: every figure
 * here is the owner's copy or the visitor's own arithmetic.
 */

/** The six questions on the home page. Exactly these; FAQPage data is built from them. */
const HOME_FAQS: readonly { q: string; a: string }[] = [
  { q: "Do I really pay nothing until you hit 10?", a: "Nothing to me. The ad budget is separate: you pay it straight to Meta from your own account, so you always see exactly what is spent." },
  { q: "What happens if you don't get me to 10?", a: "You owe me nothing for my work. That is the deal." },
  { q: "How much will you charge after 10?", a: "We agree my price in our first meeting, before any ads run, so there are no surprises. If I get you to 10, you become a paying client at that price." },
  { q: "What counts as a booked quote visit?", a: "A homeowner from your ads who books a time for you to quote at their place. Before we start, we write down exactly what counts, including what happens if someone doesn't turn up." },
  { q: "Are the leads shared with other installers?", a: "No. The ads run for your business, and every enquiry they bring in comes to you. I don't buy, sell or share leads." },
  { q: "Why do you want a video?", a: "I'm building my first case studies. If we hit 10, I ask for an honest video about how it went, in your own words. If I publish it, it will say you got my work free while we proved it." },
];

/** The deal, one line each. The owner's terms, word for word where possible. */
const DEAL: readonly { label: string; value: string; note?: string }[] = [
  { label: "My fee until we hit 10", value: "$0", note: AUD_NOTE },
  { label: "Ad budget", value: "Yours, paid straight to Meta" },
  { label: "After 10 booked quote visits", value: "The price we agreed at our first meeting" },
  { label: "If we don't hit 10", value: "You owe me nothing" },
  { label: "What I ask in return", value: "An honest video about how it went" },
];

const STEPS = [
  { title: "We meet and agree the price", text: "A free call. We talk about your area, the jobs you want more of and how many quotes you can take on, and agree what you'll pay me once I get you to 10. You pay nothing on the day." },
  { title: "I build and run your ads", text: "Facebook and Instagram ads for your business, approved by you before they go live. You set the budget and pay Meta directly." },
  { title: "I set up instant replies and booking", text: "As part of the work, I set up an instant reply to each enquiry, booking into your calendar, and a reminder so the customer turns up. You go and quote." },
  { title: "We count to 10", text: "You see each booked visit as it comes in. At 10, you become a paying client at the price we agreed. If we don't get there, you owe me nothing." },
] as const;

/** The owner's story (16 Dec 2026), in his words. */
const STORY = [
  "I'm Basem. I've spent this year deep in AI, and now I want to use it to help local businesses get more work.",
  "I'm looking for 3 solar or HVAC businesses that want more jobs. My offer: I'll get you 10 booked quote visits in 60 days, and you don't pay me a cent until we hit 10.",
  "I run your Facebook and Instagram ads (you cover the ad budget, paid straight to Meta). As part of the work, I set up instant replies to your enquiries, booking into your calendar, and reminders so the customer turns up.",
  "We agree my price in our first meeting. If I get you to 10, you become a paying client at that price. If I don't, you owe me nothing.",
  "I'm doing it this way because I'm building my first case studies, so I'm putting my time on the line to prove it works. All I ask in return is an honest video about how it went.",
] as const;

const FIT = [
  "You install solar, batteries or ducted air in Australia.",
  "You have room in the week for more quote visits.",
  "You can set an ad budget and pay Meta from your own account.",
  "If we hit 10, you're happy to do an honest video.",
] as const;

const NOT_FIT = [
  "You want leads without spending anything on ads.",
  "You can't get out to the quotes that get booked.",
] as const;

/** The made-up example from the "Why it matters" copy, as three cards. Labelled as an example everywhere it shows. */
const EXAMPLE = [
  { figure: "1 in 4", label: "Quotes won, in the example" },
  { figure: "$10,000", label: "Average job, in the example" },
  { figure: "2 or 3", label: "Extra jobs from 10 extra quote visits" },
] as const;

const card = { padding: "clamp(1.25rem, 3vw, 1.75rem)" } as const;
const APPLY = "Apply for one of the 3 places";

export default function HomeView({ paidAudit = false }: { paidAudit?: boolean }) {
  const leadPrice = getStat("solarquotes-lead");
  const turnaround = scorecardTurnaroundLine();

  return (
    <div style={{ background: "var(--color-bg)" }}>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(faqStructuredData(HOME_FAQS)) }} />

      {/* 1. Hero (V2). Left: the offer and the ask. Right: the deal, line by line, and Basem. */}
      <section id="hero" aria-labelledby="home-title" style={{ position: "relative", zIndex: 1, paddingTop: "clamp(5.5rem, 11vw, 8.5rem)", paddingBottom: "clamp(3rem, 6vw, 4.5rem)" }}>
        <div className="gv-container grid grid-cols-1 lg:grid-cols-12 gap-x-12 gap-y-10 items-center">
          <div className="lg:col-span-7">
            <p className="gv-kicker">For solar, battery and HVAC businesses</p>
            <h1 id="home-title" style={h1}>
              <span className="gv-mark">10 booked quote visits in 60 days.</span> You pay me nothing until we hit 10.
            </h1>
            <p style={{ ...lead, margin: "1rem 0 0", fontWeight: 600, color: "var(--color-text)" }}>More quote visits means more chances to win a job. More jobs means more money in the business.</p>
            <p style={{ ...lead, margin: "1.1rem 0 0" }}>
              I run your Facebook and Instagram ads and set up instant replies and booking into your calendar. You cover the ad budget, paid straight to Meta. My fee starts only once you&apos;ve had 10 booked quote visits.
            </p>
            <div style={{ display: "flex", flexWrap: "wrap", alignItems: "center", gap: "0.75rem", marginTop: "1.75rem" }}>
              <RunCheck href={SITE.bookPath}>{APPLY}</RunCheck>
              <a href="#check" className="gv-btn gv-btn--outline">{CTA.hero}</a>
            </div>
            <p style={{ ...muted, margin: "0.9rem 0 0" }}>3 places, for solar, battery and HVAC businesses in Australia.</p>
          </div>
          <div className="lg:col-span-5">
            <div className="gv-card" style={{ overflow: "hidden" }}>
              <div style={card}>
                <h2 style={{ ...h3, fontSize: "var(--step-4)", fontWeight: 700, margin: 0 }}>The deal</h2>
                {/* Every row has the same shape: a small label, then the answer. Easy to scan on any width. */}
                <dl style={{ margin: "0.9rem 0 0" }}>
                  {DEAL.map((row) => (
                    <div key={row.label} style={{ borderTop: "1px solid var(--color-border)", padding: "0.75rem 0" }}>
                      <dt style={{ fontSize: "0.88rem", color: "var(--color-text-muted)", lineHeight: 1.4 }}>{row.label}</dt>
                      <dd
                        style={
                          row.value === "$0"
                            ? { margin: "0.15rem 0 0", fontFamily: "var(--font-display)", fontWeight: 800, fontSize: "var(--step-5)", lineHeight: 1.05, color: "var(--accent-700)" }
                            : { margin: "0.15rem 0 0", fontWeight: 700, fontSize: "var(--step-2)", lineHeight: 1.35, color: "var(--color-text)" }
                        }
                      >
                        {row.value}
                      </dd>
                    </div>
                  ))}
                </dl>
                {DEAL.filter((row) => row.note).map((row) => (
                  <p key={row.label} style={{ ...muted, fontSize: "0.82rem", margin: "0.25rem 0 0" }}>{row.note}</p>
                ))}
              </div>
              <div style={{ ...card, paddingBlock: "1.1rem", borderTop: "1px solid var(--color-border)", background: "var(--paper-100)" }}>
                <FounderNote compact>Basem builds and runs every campaign himself.</FounderNote>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 2. How it works (V2): four numbered cards joined by a line. */}
      <Section id="how-it-works" labelledBy="how-title" style={{ paddingTop: 0 }}>
        <SectionHead id="how-title" eyebrow="How it works" title="Four steps from first call to 10 booked visits." intro="You approve the ads. You set the budget. You do the quoting. I do the rest." />
        <Reveal as="ol" className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6" style={{ listStyle: "none", padding: 0, margin: 0 }}>
          {STEPS.map((step, i) => (
            <li key={step.title} className="gv-card" style={{ ...card, position: "relative" }}>
              {i < STEPS.length - 1 ? (
                <span aria-hidden="true" className="hidden lg:block" style={{ position: "absolute", top: "2.6rem", right: "-1.55rem", width: "1.55rem", height: "2px", background: "var(--color-border-strong)" }} />
              ) : null}
              <span aria-hidden="true" className="gv-num">{String(i + 1).padStart(2, "0")}</span>
              <h3 style={{ ...h3, margin: "0.9rem 0 0" }}>
                <span className="sr-only">Step {i + 1}: </span>
                {step.title}
              </h3>
              <p style={{ ...body, fontSize: "0.95rem", marginTop: "0.45rem", color: "var(--color-text-muted)" }}>{step.text}</p>
            </li>
          ))}
        </Reveal>
        <div style={{ marginTop: "2rem" }}>
          <RunCheck href={SITE.bookPath}>{APPLY}</RunCheck>
        </div>
      </Section>

      {/* 2b. The six services (replaces the old packages section). Cards come from src/lib/services.ts, same as the hub. */}
      <Section id="services" labelledBy="services-title" tint>
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-x-10 gap-y-8 items-center" style={{ marginBottom: "var(--space-4)" }}>
          <div className="lg:col-span-7">
            <SectionHead id="services-title" eyebrow="Services" title="Six services that turn enquiries into booked jobs." intro="Start with one, or run them together. Each is agreed with Basem in writing before any work starts, and you keep your own accounts." />
          </div>
          <div className="lg:col-span-5">
            <ImageSlot src="/images/site/home-hero.webp" alt="A solar installer walking towards a brick house with solar panels on the roof, with a white ute parked in the driveway and nobody on the roof" />
          </div>
        </div>
        <ul className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5" style={{ listStyle: "none", margin: 0, padding: 0 }} data-service-grid>
          {SERVICES.map((service) => (
            <li key={service.slug}>
              <ServiceCard service={service} />
            </li>
          ))}
        </ul>
        <div style={{ marginTop: "2rem" }}>
          <a href={SERVICES_HUB.path} className="gv-link">See all services</a>
        </div>
      </Section>

      {/* 3. The money on the visitor's own numbers (V2 band). scripts/lead-form-check.mjs tests it at #calculator. */}
      <section id="calculator" aria-labelledby="calculator-title" className="gv-band gv-on-dark gv-section">
        <div className="gv-container">
          <SectionHead id="calculator-title" light eyebrow="Your numbers" title="What are your leads worth, on your numbers?" intro="Change any number. Nothing you type is sent anywhere." />
          <StakeEstimator onBand cta={{ href: "#check", label: CTA.hero }} />
        </div>
      </section>

      {/* 4. Why it matters (V1): the made-up example as three cards, and own ads vs bought leads. */}
      <Section id="why" labelledBy="why-title" tint>
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-x-10 gap-y-8 items-start">
          <div className="lg:col-span-7">
            <Eyebrow>Why it matters</Eyebrow>
            <h2 id="why-title" style={h2}>You can&apos;t win a job you never get to quote.</h2>
            <p style={{ ...body, margin: "1rem 0 0", maxWidth: "38rem" }}>
              Every booked visit is a homeowner who wants a price from you, at their place, at a time they picked. Put more of those in the calendar and more of them turn into signed jobs.
            </p>
            <p style={{ ...body, margin: "1rem 0 0", maxWidth: "38rem" }}>
              Here&apos;s a made-up example. Say you win 1 in 4 quotes and your average job is $10,000. Ten extra quote visits could mean two or three extra jobs. Put in your own numbers. It&apos;s an example, not a promise.
            </p>
            <ul aria-label="The example, in figures" className="grid grid-cols-1 sm:grid-cols-3 gap-4" style={{ listStyle: "none", padding: 0, margin: "1.75rem 0 0" }}>
              {EXAMPLE.map((item) => (
                <li key={item.label} className="gv-card gv-card--white" style={{ padding: "1.1rem 1.25rem" }}>
                  <span style={{ display: "block", fontFamily: "var(--font-display)", fontWeight: 800, fontSize: "var(--step-5)", lineHeight: 1.05, color: "var(--color-text)" }}>{item.figure}</span>
                  <span style={{ display: "block", marginTop: "0.35rem", fontSize: "0.88rem", color: "var(--color-text-muted)", lineHeight: 1.45 }}>{item.label}</span>
                </li>
              ))}
            </ul>
          </div>
          <div className="lg:col-span-5">
            <Reveal className="gv-e1" style={{ ...card }}>
              <h3 style={{ ...h3, margin: "0 0 0.5rem" }}>Your ads, your leads</h3>
              <p style={{ ...body, margin: "0 0 1rem" }}>Bought leads often go to more than one installer. Enquiries from your own ads come only to you.</p>
              <StatFigure stat={leadPrice} size="small" />
            </Reveal>
          </div>
        </div>
      </Section>

      {/* 5. The story in Basem's words, beside who it suits (V1). */}
      <Section id="founder" labelledBy="founder-title">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-x-12 gap-y-10 items-start">
          <div className="lg:col-span-7">
            <Eyebrow>Why I&apos;m doing it this way</Eyebrow>
            <h2 id="founder-title" style={h2}>I&apos;m putting my time on the line to prove it works.</h2>
            <div style={{ display: "grid", gap: "1rem", marginTop: "var(--space-3)" }}>
              {STORY.map((p) => (
                <p key={p.slice(0, 24)} style={body}>{p}</p>
              ))}
            </div>
            <div style={{ marginTop: "1.5rem" }}>
              <FounderNote compact />
            </div>
            <p style={{ margin: "1.25rem 0 0" }}>
              <a href="/about" className="gv-link gv-link-arrow">More about Basem</a>
            </p>
          </div>
          <div id="fit" className="lg:col-span-5 gv-card gv-card--white" style={card} aria-labelledby="fit-title" role="region">
            <h2 id="fit-title" style={{ ...h3, fontSize: "var(--step-4)", fontWeight: 700 }}>Is this for you?</h2>
            <p style={{ ...muted, margin: "0 0 1.25rem" }}>3 places. Here&apos;s who they suit.</p>
            <h3 style={{ ...h3, fontSize: "var(--step-2)", fontWeight: 700 }}>A good fit if</h3>
            <ul style={{ listStyle: "none", padding: 0, margin: "0.4rem 0 0", display: "grid", gap: "0.55rem" }}>
              {FIT.map((line) => (
                <li key={line} style={{ display: "flex", gap: "0.6rem", alignItems: "flex-start", ...body, fontSize: "0.98rem" }}>
                  <Check size={18} weight="bold" aria-hidden="true" style={{ flexShrink: 0, marginTop: "0.2rem", color: "var(--accent-700)" }} />
                  <span>{line}</span>
                </li>
              ))}
            </ul>
            <h3 style={{ ...h3, fontSize: "var(--step-2)", fontWeight: 700, marginTop: "1.4rem" }}>Not a fit if</h3>
            <ul style={{ listStyle: "none", padding: 0, margin: "0.4rem 0 0", display: "grid", gap: "0.55rem" }}>
              {NOT_FIT.map((line) => (
                <li key={line} style={{ display: "flex", gap: "0.6rem", alignItems: "flex-start", ...body, fontSize: "0.98rem" }}>
                  <X size={18} weight="bold" aria-hidden="true" style={{ flexShrink: 0, marginTop: "0.2rem", color: "var(--ink-700)" }} />
                  <span>{line}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </Section>

      {/* 6. FAQ (exactly the six questions above) beside the free Scorecard form at #check (V1). */}
      <Section id="faq" labelledBy="faq-title" tint>
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-x-12 gap-y-10 items-start">
          <div className="lg:col-span-6">
            <h2 id="faq-title" style={h2}>Questions before you apply</h2>
            <p style={{ ...muted, margin: "0.75rem 0 1.25rem" }}>
              Ask Basem anything else on the call. <BookLink label={CTA.talkShort} />
            </p>
            <div style={{ borderTop: "1px solid var(--color-border-strong)" }}>
              {HOME_FAQS.map((item, i) => (
                <details key={item.q} open={i === 0} className="gv-faq">
                  <summary>{item.q}</summary>
                  <p>{item.a}</p>
                </details>
              ))}
            </div>
            {/* The one sample on the home page: what a Scorecard looks like. Captioned by the component. */}
            <div className="hidden lg:block" style={{ marginTop: "2rem" }}>
              <ScorecardPeek />
            </div>
          </div>
          <div id="scorecard" className="lg:col-span-6" role="region" aria-labelledby="scorecard-title">
            <Eyebrow>Not ready to apply?</Eyebrow>
            <h2 id="scorecard-title" style={{ ...h2, fontSize: "var(--step-5)" }}>Start with a free Scorecard.</h2>
            <p style={{ ...body, margin: "0.75rem 0 0" }}>
              See what a homeowner sees when they look you up: your website on a phone, your Google reviews beside nearby installers, and whether AI assistants name you. Free, no logins.{" "}
              <a href="/how-we-check" className="gv-link">See how the Scorecard is checked</a>
            </p>
            {turnaround ? <p style={{ ...muted, margin: "1rem 0 0.75rem" }}>{turnaround}</p> : <div style={{ height: "1rem" }} />}
            <ScorecardForm id="check" paidAudit={paidAudit} />
            <ScorecardRiskNote />
          </div>
        </div>
      </Section>

      {/* 7. Final band: back to the one ask. No gap to the footer. */}
      <section id="final-cta" aria-labelledby="close-title" className="gv-band gv-on-dark gv-section" style={{ marginBottom: 0 }}>
        <div className="gv-container" style={{ display: "grid", justifyItems: "center", textAlign: "center" }}>
          <div aria-hidden="true" style={{ display: "flex", gap: "0.6rem", marginBottom: "1.5rem" }}>
            {(["sunny", "volt", "breeze", "ping", "starla"] as const).map((name, i) => (
              <CastChip key={name} name={name} size={52} phase={i / 5} ring />
            ))}
          </div>
          <h2 id="close-title" style={{ ...h2, color: "#fff", maxWidth: "24ch" }}>3 places. 10 booked quote visits. Nothing to pay me until we get there.</h2>
          <p style={{ fontSize: "var(--step-2)", color: "rgba(255,255,255,0.92)", lineHeight: 1.65, maxWidth: "32rem", margin: "1rem 0 1.75rem" }}>
            Book a free call with Basem. We&apos;ll see if it&apos;s a fit and agree the price before anything starts.
          </p>
          <RunCheck href={SITE.bookPath}>Apply for a place</RunCheck>
        </div>
      </section>
    </div>
  );
}
