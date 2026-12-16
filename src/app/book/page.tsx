import type { Metadata } from "next";
import BookPlan from "@/components/book/BookPlan";
import CalendarEmbed from "@/components/book/CalendarEmbed";
import PickTimeLink from "@/components/book/PickTimeLink";
import FounderNote from "@/components/FounderNote";
import CastChip from "@/components/motion/CastChip";
import Reveal from "@/components/motion/Reveal";
import Logo from "@/components/Logo";
import PlanCards from "@/components/PlanCards";
import LegalIdentity from "@/components/LegalIdentity";
import { Eyebrow, List, body, h1, h2, h3, lead, muted } from "@/components/home/ui";
import StatFigure from "@/components/StatFigure";
import NextSteps, { CALL_STEPS } from "@/components/trust/NextSteps";
import SourceLine from "@/components/trust/SourceLine";
import TrustStyles from "@/components/trust/TrustStyles";
import { MIN_TERM_LINE, bookPlanNames, getPlan } from "@/lib/plans";
import { PUBLIC_STATS_NOTE, getStat } from "@/lib/publicStats";
import { SITE, pageMetadata } from "@/lib/site";
import { freeCheckLive } from "@/lib/freeCheck";

const founder = SITE.founderFirstName;
const overhaul = getPlan("overhaul");
/** Plan slug and id → name, for the ?plan= note and the Cal.com booking notes (client side). */
const PLAN_NAMES: Record<string, string> = bookPlanNames();

/**
 * Noindex, follow: a booking page is not a search landing page. No canonical, so
 * scripts/robots-guard.mjs (which checks canonical pages are indexable) skips it.
 */
const bookMetadata = pageMetadata({
  path: SITE.bookPath,
  title: "Book a Free Call for Solar & HVAC Installers",
  description: `Book a free call with ${founder}, founder of GrowVera, about your Scorecard, where your solar or HVAC leads come from and how quotes are followed up.`,
});
export const metadata: Metadata = { ...bookMetadata, alternates: undefined, robots: { index: false, follow: true } };

const BUILT_FOR = [
  "Australian Solar & Battery and HVAC installers",
  "Installers who buy leads from quote sites or ads and want more of them followed through",
  "Anyone who would rather speak to a person before sending a form",
];

const NOT_FOR = [
  "Fake reviews, paid links or link swaps",
  "Buying or selling leads",
  "Businesses that are not Australian solar, battery or HVAC installers",
];

const ON_THE_CALL = [
  "Your Scorecard, if you have one, and what to fix first",
  "Where your enquiries come from, and how quotes are followed up today",
  `Whether ${overhaul.name} or a monthly plan would be worth it for your business`,
  "Your questions",
];

const FAQ = [
  { q: "Will I be pushed to buy something?", a: "No. The call is free and there is no obligation. Paid plans start only after a written scope you agree to." },
  { q: "Do I need to prepare anything?", a: "No logins and no passwords. Have your website address ready, and a rough idea of how many leads you buy a month and where from." },
  { q: "Will this lock me in?", a: `No. The call is free. ${MIN_TERM_LINE}` },
  { q: "I only want the free Scorecard. Do I need a call?", a: "No. Ask for the free Scorecard instead and Basem emails it to you. The call is optional." },
  { q: "Can you promise more installs?", a: "No. Nobody can honestly promise that. You see what a homeowner sees today, and what to fix first." },
];

/**
 * /book: the page every "Talk to Basem" link opens. Logo-only header and no
 * site footer (src/components/ChromeGate.tsx), one job: book the call.
 */
export default function BookPage() {
  const leadPrice = getStat("solarquotes-lead");
  return (
    <div style={{ background: "var(--color-bg)" }}>
      <TrustStyles />
      {/* Hero, the calendar, and the one job of this page: book the call. */}
      <section aria-labelledby="book-title" style={{ paddingTop: "clamp(6rem, 10vw, 7.5rem)", paddingBottom: "var(--space-section)" }}>
        <div className="gv-container">
          <a href="/" className="gv-link" style={{ fontSize: "0.92rem" }}>← Back to GrowVera</a>
        </div>
        <div className="gv-container grid grid-cols-1 lg:grid-cols-12 gap-x-10 gap-y-10" style={{ marginTop: "var(--space-4)" }}>
          <div className="lg:col-span-5">
            <FounderNote compact href="/about" />
            <h1 id="book-title" style={{ ...h1, marginTop: "1.5rem" }}>{`Talk to ${founder}`}</h1>
            <p style={{ ...lead, margin: "1rem 0 0" }}>
              A free, short video call with Basem, the founder of GrowVera, for Australian solar, battery and HVAC installers. Basem goes through your Scorecard if you have one, where your enquiries come from and how quotes are followed up. There is no obligation. Paid work starts only after a written scope you agree to.
            </p>
            <p style={{ ...muted, margin: "0.75rem 0 0" }}>
              Quotes going quiet and no time to work out why? Bring it to the call. Times on the calendar are Sydney time.
            </p>
            <div className="lg:hidden" style={{ marginTop: "1.5rem" }}>
              <PickTimeLink targetId="book-call" className="gv-btn">Book a short call with Basem</PickTimeLink>
            </div>
            <NextSteps steps={CALL_STEPS} />

            <h2 style={{ ...h3, fontFamily: "var(--font-display)", fontWeight: 700, margin: "2rem 0 0.75rem" }}>On the call</h2>
            <List items={ON_THE_CALL} />
            <Reveal className="gv-said" style={{ marginTop: "1.5rem" }}>
              <CastChip name="ping" size={56} />
              <span className="gv-bubble">Bring a recent quote request you&rsquo;d like to go through.</span>
            </Reveal>

          </div>

          <div id="book-call" className="lg:col-span-7" style={{ scrollMarginTop: "5.5rem" }}>
            <BookPlan names={PLAN_NAMES} />
            <CalendarEmbed url={SITE.bookingUrl} title={`Book a call with ${founder} (Cal.com)`} planNames={PLAN_NAMES} />
            <p style={{ ...muted, marginTop: "0.75rem" }}>
              Bookings run through Cal.com in the United States, which receives your name, email and booking time. <a href="/privacy" className="gv-link">Read our Privacy Policy</a>.
            </p>
            <p style={{ ...body, marginTop: "var(--space-3)" }}>
              Not ready to talk? <a href="/audit#check" className="gv-link">Get my free Scorecard</a>. {freeCheckLive() ? "Basem sends it to you by email." : "Basem checks it by hand and emails it to you."}
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-6" style={{ marginTop: "var(--space-5)" }}>
              <div style={{ borderTop: "2px solid var(--color-text)", paddingTop: "var(--space-2)" }}>
                <h2 style={{ ...h3, fontWeight: 700 }}>Built for</h2>
                <List items={BUILT_FOR} dense />
              </div>
              <div style={{ borderTop: "1px solid var(--color-border-strong)", paddingTop: "var(--space-2)" }}>
                <h2 style={{ ...h3, fontWeight: 700 }}>Not for</h2>
                <List items={NOT_FOR} dense />
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* The Australian picture, compact. */}
      <section aria-labelledby="book-why" style={{ background: "var(--color-bg-section)", paddingTop: "var(--space-section)", paddingBottom: "var(--space-section)" }}>
        <div className="gv-container grid grid-cols-1 lg:grid-cols-12 gap-x-10 gap-y-6 items-end">
          <div className="lg:col-span-5">
            <h2 id="book-why" style={h2}>Why speed and follow-up matter</h2>
            <p style={muted}>A shared lead goes to more than one installer, so the homeowner compares the replies. A quick answer and a follow-up on the quote give you a fair chance in that comparison.</p>
          </div>
          <div className="lg:col-span-7">
            <StatFigure stat={leadPrice} size="small" />
            <SourceLine>{PUBLIC_STATS_NOTE} Figures as published, checked 15 December 2026.</SourceLine>
          </div>
        </div>
      </section>

      {/* The offer: the three paid plans, with their prices. */}
      <section aria-labelledby="book-offer" style={{ paddingTop: "var(--space-section)", paddingBottom: "var(--space-section)" }}>
        <div className="gv-container">
          <Eyebrow>Pricing</Eyebrow>
          <h2 id="book-offer" style={{ ...h2, marginTop: "0.75rem" }}>Plans and prices, if we decide to work together</h2>
          <p style={{ ...muted, maxWidth: "40rem", margin: "0.75rem 0 var(--space-4)" }}>
            Pick the plan closest to your business and the booking note names it. Monthly plans run three months, then month to month. Amounts are in Australian dollars, no GST added.
          </p>
          <PlanCards onBookPage compact />
          <SourceLine>Source: GrowVera pricing page, checked 15 December 2026.</SourceLine>
        </div>
      </section>

      {/* The four questions that stop people booking. */}
      <section aria-labelledby="book-faq" style={{ background: "var(--color-bg-section)", paddingTop: "var(--space-section)", paddingBottom: "var(--space-section)" }}>
        <div className="gv-container grid grid-cols-1 lg:grid-cols-12 gap-x-10 gap-y-6">
          <div className="lg:col-span-5">
            <h2 id="book-faq" style={h2}>Before you book</h2>
            <p style={muted}>
              Something else? Email <a href={`mailto:${SITE.email}`} className="gv-link">{SITE.email}</a> or call <a href={SITE.phoneHref} className="gv-link">{SITE.phone}</a>
            </p>
          </div>
          <div className="lg:col-span-7" style={{ borderTop: "1px solid var(--color-border-strong)" }}>
            {FAQ.map((item) => (
              <div key={item.q} style={{ padding: "1.1rem 0", borderBottom: "1px solid var(--color-border-strong)" }}>
                <h3 style={{ ...h3, fontFamily: "var(--font-display)", fontWeight: 700, margin: 0 }}>{item.q}</h3>
                <p style={{ margin: "0.4rem 0 0" }}>{item.a}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Final call to action, with the founder beside it. */}
      <section aria-labelledby="book-final" style={{ paddingTop: "var(--space-section)", paddingBottom: "var(--space-section)" }}>
        <div className="gv-container">
          <div style={{ maxWidth: "48rem" }}>
          <h2 id="book-final" style={h2}>Ready to talk it through?</h2>
          <FounderNote />
          <div style={{ marginTop: "var(--space-3)" }}>
            <PickTimeLink targetId="book-call" className="gv-btn">Book a short call with Basem</PickTimeLink>
          </div>
          </div>
        </div>
      </section>

      {/* Compact footer in the site footer's style: brand, legal links, identity. */}
      <footer style={{ background: "var(--ink-900)", color: "#fff", paddingTop: "2.5rem", paddingBottom: "2rem" }}>
        <div className="gv-container">
          <div className="flex flex-col md:flex-row md:items-center md:justify-between" style={{ gap: "1.25rem", paddingBottom: "1.5rem", borderBottom: "1px solid rgba(255,255,255,0.12)" }}>
            <div>
              <Logo />
              <p style={{ margin: "0.5rem 0 0", fontSize: "1.0625rem", color: "var(--color-on-dark-text-muted)" }}>For Australian Solar &amp; Battery and HVAC installers.</p>
            </div>
            <nav aria-label="Footer" className="flex flex-wrap" style={{ gap: "0.5rem 1.5rem", fontSize: "0.9rem" }}>
              <a href="/" className="footer-link">Homepage</a>
              <a href="/pricing" className="footer-link">Pricing</a>
              <a href="/privacy" className="footer-link">Privacy</a>
              <a href="/terms" className="footer-link">Terms</a>
              <a href={`mailto:${SITE.email}`} className="footer-link">{SITE.email}</a>
              <a href={SITE.phoneHref} className="footer-link">{SITE.phone}</a>
            </nav>
          </div>
          <small style={{ display: "block", fontSize: "0.95rem", color: "var(--color-on-dark-text-muted)", margin: "1.25rem 0 0" }}>
            &copy; {new Date().getFullYear()} {SITE.name}
          </small>
          <LegalIdentity />
        </div>
      </footer>
    </div>
  );
}
