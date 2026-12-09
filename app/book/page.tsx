import type { Metadata } from "next";
import CalendarEmbed from "@/components/book/CalendarEmbed";
import PickTimeLink from "@/components/book/PickTimeLink";
import PlanCards from "@/components/PlanCards";
import LegalIdentity from "@/components/LegalIdentity";
import { List, body, h1, h2, h3, lead, muted } from "@/components/home/ui";
import StatFigure from "@/components/StatFigure";
import { getPlan } from "@/lib/plans";
import { PUBLIC_STATS_NOTE, getStat } from "@/lib/publicStats";
import { SITE, pageMetadata } from "@/lib/site";

const founder = SITE.founderFirstName;
const overhaul = getPlan("overhaul");

export const metadata: Metadata = pageMetadata({
  path: SITE.bookPath,
  title: `Talk to ${founder}`,
  description: `Book a free call with ${founder}, GrowVera's founder, about your Scorecard, your lead sources and how quotes are followed up.`,
});

const BUILT_FOR = [
  "Australian Solar & Battery and HVAC installers, roughly 5 to 50 staff",
  "Installers who buy leads from quote sites or ads and want more of them followed through",
  "Anyone who would rather speak to a person before sending a form",
];

const NOT_FOR = [
  "Anyone who wants a promise of more installs. Nobody can honestly give one",
  "Fake reviews, paid links or link swaps",
  "Buying or selling leads",
];

const ON_THE_CALL = [
  "Your Scorecard, if you have one, and what to fix first",
  "Where your leads come from, and how quotes are followed up today",
  `Whether the ${overhaul.name} or a monthly plan would be worth it for your business`,
  "Your questions. The call is free and there is no obligation",
];

const FAQ = [
  { q: "Will I be pushed to buy something?", a: "No. The call is free and there is no obligation. Paid plans start only after a written scope you agree to." },
  { q: "Do I need to prepare anything?", a: "No logins. Have your website address and a rough idea of how many leads you buy a month and where from." },
  { q: "I only want the free Scorecard. Do I need a call?", a: "No. Send the free request instead and we follow up by email. The call is optional." },
  { q: "Can you promise more installs?", a: "No. Nobody can honestly promise that. We show you what a homeowner sees today and what to fix first." },
];

/**
 * /book: the page every "Talk to Basem" link opens. Logo-only header and no
 * site footer (components/ChromeGate.tsx), one job: book the call.
 */
export default function BookPage() {
  const firstQuote = getStat("first-quote");
  return (
    <div style={{ background: "var(--color-bg)" }}>
      {/* Hero, the calendar, and the one job of this page: book the call. */}
      <section aria-labelledby="book-title" style={{ paddingTop: "clamp(6rem, 10vw, 7.5rem)", paddingBottom: "var(--space-section)" }}>
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <a href="/" className="gv-link" style={{ fontSize: "0.92rem" }}>← Back to GrowVera</a>
        </div>
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 lg:grid-cols-12 gap-x-6 gap-y-10" style={{ marginTop: "var(--space-4)" }}>
          <div className="lg:col-span-5">
            <div aria-hidden="true" style={{ width: 64, height: 64, borderRadius: 999, background: "#0f5132", color: "#ffffff", display: "flex", alignItems: "center", justifyContent: "center", fontSize: "1.5rem", fontWeight: 700, marginBottom: "var(--space-3)" }}>
              B
            </div>
            <h1 id="book-title" style={h1}>{`Talk to ${founder}`}</h1>
            <p style={{ ...lead, marginBottom: "var(--space-4)" }}>
              A free, short video call about your Scorecard, your lead sources and how quotes are followed up.
            </p>
            <PickTimeLink targetId="book-call" className="gv-btn">Pick a time</PickTimeLink>

            <h2 style={{ ...h3, fontWeight: 700 }}>On the call</h2>
            <List items={ON_THE_CALL} />

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-6" style={{ marginTop: "var(--space-4)" }}>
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

          <div id="book-call" className="lg:col-span-6 lg:col-start-7" style={{ scrollMarginTop: "5.5rem" }}>
            <CalendarEmbed url={SITE.bookingUrl} title={`Book a call with ${founder} (Cal.com)`} />
            <p style={{ ...body, marginTop: "var(--space-3)" }}>
              Not ready to talk? <a href="/audit#check" className="gv-link">Get the free Scorecard instead</a>. Basem checks it by hand and emails it to you.
            </p>
          </div>
        </div>
      </section>

      {/* The Australian picture, compact. */}
      <section aria-labelledby="book-why" style={{ background: "var(--color-bg-section)", paddingTop: "var(--space-section)", paddingBottom: "var(--space-section)" }}>
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 lg:grid-cols-12 gap-x-6 gap-y-6 items-end">
          <div className="lg:col-span-5">
            <h2 id="book-why" style={h2}>Why speed and follow-up matter</h2>
            <p style={muted}>A shared lead goes to more than one installer. Who gets back first, and who follows up the quote, decides a lot of jobs.</p>
          </div>
          <div className="lg:col-span-6 lg:col-start-7">
            <StatFigure stat={firstQuote} size="small" />
            <p style={{ ...body, fontSize: "0.9rem", marginTop: "var(--space-2)" }}>{PUBLIC_STATS_NOTE}</p>
          </div>
        </div>
      </section>

      {/* The offer: the three paid plans, with their prices. */}
      <section aria-labelledby="book-offer" style={{ paddingTop: "var(--space-section)", paddingBottom: "var(--space-section)" }}>
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
          <h2 id="book-offer" style={h2}>Transparent pricing, if we decide to work together</h2>
          <p style={{ ...muted, maxWidth: "40rem", marginBottom: "var(--space-4)" }}>
            Written scope before you pay. Nothing is published for your business until you approve the exact wording in writing.
          </p>
          <PlanCards />
        </div>
      </section>

      {/* The four questions that stop people booking. */}
      <section aria-labelledby="book-faq" style={{ background: "var(--color-bg-section)", paddingTop: "var(--space-section)", paddingBottom: "var(--space-section)" }}>
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 lg:grid-cols-12 gap-x-6 gap-y-6">
          <div className="lg:col-span-5">
            <h2 id="book-faq" style={h2}>Before you book</h2>
            <p style={muted}>
              Something else? Email <a href={`mailto:${SITE.email}`} className="gv-link">{SITE.email}</a>
            </p>
          </div>
          <div className="lg:col-span-6 lg:col-start-7" style={{ borderTop: "1px solid var(--color-border-strong)" }}>
            {FAQ.map((item) => (
              <details key={item.q} className="gv-faq">
                <summary>{item.q}</summary>
                <p>{item.a}</p>
              </details>
            ))}
          </div>
        </div>
      </section>

      {/* Minimal footer: identity and legal links only. */}
      <footer style={{ background: "var(--ink-900)", color: "#fff", paddingTop: "var(--space-4)", paddingBottom: "var(--space-4)" }}>
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8" style={{ display: "grid", gap: "0.5rem" }}>
          <p className="text-xs" style={{ color: "var(--color-on-dark-text-muted)", margin: 0 }}>
            &copy; {new Date().getFullYear()} {SITE.name} · <a href="/privacy" className="footer-link">Privacy</a> · <a href="/terms" className="footer-link">Terms</a> · <a href="/" className="footer-link">Back to the homepage</a>
          </p>
          <LegalIdentity />
        </div>
      </footer>
    </div>
  );
}
