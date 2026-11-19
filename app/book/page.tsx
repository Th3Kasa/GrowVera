import type { Metadata } from "next";
import CalendarEmbed from "@/components/book/CalendarEmbed";
import LegalIdentity from "@/components/LegalIdentity";
import { List, body, display, h1, h2, h3, lead, muted } from "@/components/home/ui";
import { PUBLIC_PLANS, planPriceLabel, planPriceNote } from "@/lib/plans";
import { PUBLIC_STATS, PUBLIC_STATS_NOTE, PUBLIC_STATS_SOURCE } from "@/lib/publicStats";
import { SITE, pageMetadata } from "@/lib/site";
import { PLAN_AMOUNTS, formatAud, getOffer } from "@/lib/tiers";

const founder = SITE.founderFirstName;
const auditPrice = formatAud(getOffer("audit")!.price);

export const metadata: Metadata = pageMetadata({
  path: SITE.bookPath,
  title: `Talk to ${founder}`,
  description: `Book a free call with ${founder}, GrowVera's founder, about whether AI assistants name your business and what the ${auditPrice} audit would check.`,
});

const BUILT_FOR = [
  "Australian local service businesses: trades, clinics, salons and professional firms with a service area",
  "Owners who want to know what AI assistants say about them today, and what to fix first",
  "Anyone who would rather speak to a person before sending a form",
];

const NOT_FOR = [
  "Anyone who wants a promise of being named by an AI assistant. Nobody can honestly give one",
  "Paid links, link swaps or fake reviews",
  "Articles, posts or photos written for you",
];

const ON_THE_CALL = [
  "Your business, your trade and the suburbs you serve",
  "The questions your customers would ask an AI assistant",
  `What the ${auditPrice} audit would check for you, and whether it is worth it for your business`,
  "Your questions. The call is free and there is no obligation",
];

const FAQ = [
  { q: "Will I be pushed to buy something?", a: `No. The call is free and there is no obligation. The only thing for sale is the ${auditPrice} one-off audit, and Managed work only after an audit, by application.` },
  { q: "Do I need to prepare anything?", a: "No logins. Have your website address, if you have one, and the suburbs you serve." },
  { q: "I only want the free check. Do I need a call?", a: "No. Send the free request instead and we follow up by email. The call is optional." },
  { q: "Can you promise AI assistants will name my business?", a: "No. Nobody can honestly promise that: answers change from one run to the next. The audit shows where you stand today and what to fix first." },
];

/**
 * /book: the page every "Talk to Basem" link opens. Logo-only header and no
 * site footer (components/ChromeGate.tsx), one job: book the call.
 */
export default function BookPage() {
  const [lead58] = PUBLIC_STATS;
  return (
    <div style={{ background: "var(--color-bg)" }}>
      {/* Outcome, qualification and the calendar, above the fold on desktop. */}
      <section aria-labelledby="book-title" style={{ paddingTop: "clamp(6rem, 10vw, 7.5rem)", paddingBottom: "var(--space-section)" }}>
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 lg:grid-cols-12 gap-x-6 gap-y-10">
          <div className="lg:col-span-5">
            <h1 id="book-title" style={h1}>
              Talk to {founder} about whether AI assistants <span className="gv-mark">name your business</span>
            </h1>
            <p style={{ ...lead, marginBottom: "var(--space-4)" }}>
              A free, short video call with {SITE.name}&apos;s founder about your business, your suburb and what the audit would check.
            </p>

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

          <div id="book-call" className="lg:col-span-6 lg:col-start-7">
            <CalendarEmbed url={SITE.bookingUrl} title={`Book a call with ${founder} (Cal.com)`} />
            <p style={{ ...body, marginTop: "var(--space-3)" }}>
              Not ready to talk? <a href="/#check" className="gv-link">Send the free request instead</a>. We follow up by email.
            </p>
          </div>
        </div>
      </section>

      {/* The Australian picture, compact. */}
      <section aria-labelledby="book-why" style={{ background: "var(--color-bg-section)", paddingTop: "var(--space-section)", paddingBottom: "var(--space-section)" }}>
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 lg:grid-cols-12 gap-x-6 gap-y-6 items-end">
          <div className="lg:col-span-5">
            <h2 id="book-why" style={h2}>Why it is worth a look</h2>
            <p style={muted}>An AI assistant can answer a question with a short list of businesses. If yours is not on it, you would not know without asking.</p>
          </div>
          <div className="lg:col-span-6 lg:col-start-7">
            <p style={{ fontFamily: display, fontSize: "var(--step-6)", fontWeight: 800, letterSpacing: "-0.025em", lineHeight: 1, margin: "0 0 0.4rem" }}>{lead58.figure}</p>
            <p style={{ ...body, color: "var(--color-text)" }}>{lead58.text}</p>
            <p style={{ ...body, fontSize: "0.9rem", marginTop: "var(--space-2)" }}>
              Source:{" "}
              <a href={PUBLIC_STATS_SOURCE.url} target="_blank" rel="noopener noreferrer" className="gv-link" style={{ fontWeight: 600 }}>
                Roy Morgan<span className="sr-only"> (opens in a new tab)</span>
              </a>
              , {PUBLIC_STATS_SOURCE.date}. {PUBLIC_STATS_NOTE}
            </p>
          </div>
        </div>
      </section>

      {/* The offer and what is not at risk. */}
      <section aria-labelledby="book-offer" style={{ paddingTop: "var(--space-section)", paddingBottom: "var(--space-section)" }}>
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 lg:grid-cols-12 gap-x-6 gap-y-8">
          <div className="lg:col-span-5">
            <h2 id="book-offer" style={h2}>What you could buy, if anything</h2>
            <p style={muted}>No GST is added. Nothing is published for your business without your written approval of the exact wording.</p>
          </div>
          <ul className="lg:col-span-6 lg:col-start-7" style={{ listStyle: "none", padding: 0, margin: 0 }}>
            {PUBLIC_PLANS.map((plan) => (
              <li key={plan.id} style={{ display: "grid", gridTemplateColumns: "minmax(0,1fr) auto", gap: "0.25rem 1rem", padding: "var(--space-2) 0", borderTop: plan.id === "audit" ? "2px solid var(--color-text)" : "1px solid var(--color-border-strong)" }}>
                <p style={{ fontWeight: 700, margin: 0 }}>{plan.name}</p>
                <p style={{ fontFamily: display, fontWeight: 700, margin: 0, textAlign: "right" }}>
                  {planPriceLabel(plan)} <span style={{ fontFamily: "inherit", fontWeight: 500, fontSize: "0.9rem", color: "var(--color-text-muted)" }}>{planPriceNote(plan)}</span>
                </p>
                <p style={{ ...body, gridColumn: "1 / -1" }}>{plan.summary}</p>
              </li>
            ))}
            <li style={{ padding: "var(--space-2) 0", borderTop: "1px solid var(--color-border-strong)" }}>
              <p style={body}>
                No lock-in and no exit fee. If you pay for the audit and join Managed within {PLAN_AMOUNTS.auditCreditDays} days, the {auditPrice} comes off your first Managed month.
              </p>
            </li>
          </ul>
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
            <p style={{ marginTop: "var(--space-3)" }}>
              <a href="#book-call" className="gv-btn">Pick a time</a>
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
