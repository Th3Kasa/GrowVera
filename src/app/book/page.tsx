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
import { MIN_TERM_LINE, PAID_PLANS, bookPlanNames } from "@/lib/plans";
import { PUBLIC_STATS_NOTE, getStat } from "@/lib/publicStats";
import { SERVICE_NAMES } from "@/lib/services";
import { SITE, pageMetadata } from "@/lib/site";
import { freeCheckLive } from "@/lib/freeCheck";

const founder = SITE.founderFirstName;
/** Plan slug and id, plus service slug (?service=) → name, for the ?plan= note and the Cal.com booking notes (client side). */
const PLAN_NAMES: Record<string, string> = { ...bookPlanNames(), ...SERVICE_NAMES };

/**
 * Noindex, follow: a booking page is not a search landing page. No canonical, so
 * scripts/robots-guard.mjs (which checks canonical pages are indexable) skips it.
 */
const bookMetadata = pageMetadata({
  path: SITE.bookPath,
  title: "Book a Free Call for Solar & HVAC Installers",
  description: `Book a free call with ${founder}, founder of GrowVera, about getting your solar or HVAC business 10 booked quote visits in 60 days, with no fee until you hit 10.`,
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
];

const ON_THE_CALL = [
  "Your area, the jobs you want more of and how many quotes you can take on",
  "The ad budget you're comfortable with, paid straight to Meta",
  "My price once you've had 10 booked quote visits, agreed before anything starts",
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
 * Layout: the V2 mockup's split hero (offer on the left, booking card on the right)
 * with a plan price strip under it, then the V1 mockup's sections. All copy is the
 * page's existing real copy; the mockup text is not used.
 */
export default function BookPage() {
  const leadPrice = getStat("solarquotes-lead");
  return (
    <div style={{ background: "var(--color-bg)" }}>
      {/* Hero (V2): the offer and the founder on the left, the booking card on the right. */}
      <section aria-labelledby="book-title" style={{ paddingTop: "clamp(6rem, 10vw, 7.5rem)", paddingBottom: "var(--space-section)" }}>
        <div className="gv-container">
          <a href="/" className="gv-link" style={{ fontSize: "0.92rem" }}>← Back to GrowVera</a>
        </div>
        <div className="gv-container grid grid-cols-1 lg:grid-cols-12 gap-x-12 gap-y-10 items-start" style={{ marginTop: "var(--space-4)" }}>
          <div className="lg:col-span-5">
            <span className="gv-pill gv-pill--dot">Free call, no obligation</span>
            <h1 id="book-title" style={{ ...h1, marginTop: "1.25rem" }}>{`Talk to ${founder}`}</h1>
            <div style={{ marginTop: "1.5rem" }}>
              <FounderNote compact href="/about" />
            </div>
            <p style={{ ...lead, margin: "1.5rem 0 0" }}>
              A free, short video call with Basem, the founder of GrowVera, about one of the 3 places: 10 booked quote visits in 60 days, and you pay Basem nothing until you hit 10. We agree the price on the call, before any ads run. There is no obligation.
            </p>
            <p style={{ ...muted, margin: "0.75rem 0 0" }}>
              Quotes going quiet and no time to work out why? Bring it to the call. Times on the calendar are Sydney time.
            </p>
            <div className="lg:hidden" style={{ marginTop: "1.5rem" }}>
              <div style={{ display: "flex", flexWrap: "wrap", gap: "0.75rem" }}>
                <PickTimeLink targetId="book-call" className="gv-btn gv-btn--ghost">Book a short call with Basem</PickTimeLink>
                <a href={SITE.phoneHref} className="gv-btn gv-btn--ghost" style={{ minHeight: "44px" }}>Call {SITE.phone}</a>
              </div>
            </div>

            <h2 style={{ ...h3, fontFamily: "var(--font-display)", fontWeight: 700, margin: "2rem 0 0.75rem" }}>On the call</h2>
            <List items={ON_THE_CALL} />
            <Reveal className="gv-said" style={{ marginTop: "1.5rem" }}>
              <CastChip name="ping" size={56} />
              <span className="gv-bubble">Bring a recent quote request you&rsquo;d like to go through.</span>
            </Reveal>
          </div>

          <div id="book-call" className="lg:col-span-7" style={{ scrollMarginTop: "5.5rem" }}>
            <div className="gv-card gv-e1" style={{ padding: "clamp(1.25rem, 3vw, 2rem)" }}>
              <BookPlan names={PLAN_NAMES} />
              <CalendarEmbed url={SITE.bookingUrl} title={`Book a call with ${founder} (Cal.com)`} planNames={PLAN_NAMES} />
              <p style={{ ...body, marginTop: "var(--space-3)" }}>
                Not ready to talk? <a href="/audit#check" className="gv-link">Get my free Scorecard</a>. {freeCheckLive() ? "Basem sends it to you by email." : "Basem checks it by hand and emails it to you."}
              </p>
            </div>
            <p style={{ ...muted, fontSize: "0.88rem", marginTop: "0.75rem" }}>
              The calendar is run by Cal.com in the United States. It loads with this page, so Cal.com receives your IP address and browser details, and your name, email and booking time if you book. <a href="/privacy" className="gv-link">Read our Privacy Policy</a>.
            </p>
          </div>
        </div>
      </section>

      {/* Plan strip (V2): the three paid packages by name, from src/lib/plans.ts. No prices: each is set in the written scope. */}
      <div style={{ borderTop: "1px solid var(--color-border)", borderBottom: "1px solid var(--color-border)" }}>
        <div className="gv-container" style={{ display: "flex", flexWrap: "wrap", justifyContent: "center", alignItems: "center", gap: "0.5rem 1.25rem", padding: "1rem 0", fontSize: "0.95rem", color: "var(--color-text)" }}>
          {PAID_PLANS.map((plan, i) => (
            <span key={plan.id} style={{ display: "inline-flex", gap: "1.25rem", alignItems: "center" }}>
              {i > 0 ? <span aria-hidden="true" style={{ color: "var(--color-text-muted)" }}>·</span> : null}
              <span>
                <b style={{ fontWeight: 700 }}>{plan.name}</b>
              </span>
            </span>
          ))}
        </div>
      </div>

      {/* V1: who the call is for, with the stat source card and the "why" paragraph. */}
      <section aria-labelledby="book-why" style={{ background: "var(--color-bg-section)", paddingTop: "var(--space-section)", paddingBottom: "var(--space-section)" }}>
        <div className="gv-container grid grid-cols-1 lg:grid-cols-12 gap-x-10 gap-y-8">
          <div className="lg:col-span-7 gv-card gv-card--white" style={{ padding: "clamp(1.25rem, 3vw, 2rem)" }}>
            <h2 style={{ ...h2, fontSize: "var(--step-3)" }}>Built for</h2>
            <List items={BUILT_FOR} dense />
            <h2 style={{ ...h3, fontWeight: 700, marginTop: "1.5rem" }}>Not for</h2>
            <List items={NOT_FOR} dense />
          </div>
          <div className="lg:col-span-5 gv-card" style={{ padding: "clamp(1.25rem, 3vw, 2rem)" }}>
            <h2 id="book-why" style={{ ...h3, fontWeight: 700, margin: 0 }}>Why speed and follow-up matter</h2>
            <p style={{ ...muted, margin: "0.6rem 0 0" }}>A shared lead goes to more than one installer, so the homeowner compares the replies. A quick answer and a follow-up on the quote give you a fair chance in that comparison.</p>
            <div style={{ marginTop: "1.25rem" }}>
              <StatFigure stat={leadPrice} size="small" />
              <p style={{ ...body, fontSize: "0.9rem", marginTop: "var(--space-2)" }}>{PUBLIC_STATS_NOTE}</p>
            </div>
          </div>
        </div>
      </section>

      {/* The offer: the three paid packages. Prices are set in the written scope. */}
      <section aria-labelledby="book-offer" style={{ paddingTop: "var(--space-section)", paddingBottom: "var(--space-section)" }}>
        <div className="gv-container">
          <Eyebrow>Packages</Eyebrow>
          <h2 id="book-offer" style={{ ...h2, marginTop: "0.75rem" }}>Packages, if we decide to work together</h2>
          <p style={{ ...muted, maxWidth: "40rem", margin: "0.75rem 0 var(--space-4)" }}>
            Pick the package closest to your business and the booking note names it. All three are month to month, with no minimum term, and each is priced in your written scope.
          </p>
          <PlanCards onBookPage compact />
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

      {/* Compact footer in the site footer's style: brand, legal links, identity. */}
      <footer style={{ background: "var(--ink-900)", color: "#fff", paddingTop: "2.5rem", paddingBottom: "2rem" }}>
        <div className="gv-container">
          <div className="flex flex-col md:flex-row md:items-center md:justify-between" style={{ gap: "1.25rem", paddingBottom: "1.5rem", borderBottom: "1px solid rgba(255,255,255,0.12)" }}>
            <div>
              <Logo />
              <p style={{ margin: "0.5rem 0 0", fontSize: "0.88rem", color: "var(--color-on-dark-text-muted)" }}>For Australian Solar &amp; Battery and HVAC installers.</p>
            </div>
            <nav aria-label="Footer" className="flex flex-wrap" style={{ gap: "0.5rem 1.5rem", fontSize: "0.9rem" }}>
              <a href="/" className="footer-link">Homepage</a>
              <a href="/services" className="footer-link">Services</a>
              <a href="/privacy" className="footer-link">Privacy</a>
              <a href="/terms" className="footer-link">Terms</a>
              <a href={`mailto:${SITE.email}`} className="footer-link">{SITE.email}</a>
              <a href={SITE.phoneHref} className="footer-link">{SITE.phone}</a>
            </nav>
          </div>
          <p className="text-xs" style={{ color: "var(--color-on-dark-text-muted)", margin: "1.25rem 0 0" }}>
            &copy; {new Date().getFullYear()} {SITE.name}
          </p>
          <LegalIdentity />
        </div>
      </footer>
    </div>
  );
}
