import ScorecardForm from "@/components/ScorecardForm";
import ScrollReveal from "@/components/ScrollReveal";
import { pageMetadata, SITE_URL } from "@/lib/site";
import { paidAuditEnabled } from "@/lib/tiers";
import { freeCheckBandLine, freeCheckMethod, scorecardTurnaroundLine } from "@/lib/freeCheck";
import ScorecardSample from "@/components/visuals/ScorecardSample";
import { h1 } from "@/components/home/ui";
import Breadcrumbs from "@/components/Breadcrumbs";

const paidAudit = paidAuditEnabled();

export const metadata = pageMetadata({
  path: "/audit",
  title: "Free Website Check for Solar & HVAC Installers",
  description: "Request a free website check for solar, battery and HVAC installers: your enquiry path, Google reviews next to nearby installers and AI assistant answers.",
});

/** Visible breadcrumb trail; the BreadcrumbList JSON-LD below uses the same names. */
const CRUMBS = [{ name: "Home", href: "/" }, { name: "Free Scorecard" }] as const;

const BREADCRUMB_LD = {
  "@context": "https://schema.org",
  "@type": "BreadcrumbList",
  itemListElement: [
    { "@type": "ListItem", position: 1, name: CRUMBS[0].name, item: `${SITE_URL}/` },
    { "@type": "ListItem", position: 2, name: CRUMBS[1].name, item: `${SITE_URL}/audit` },
  ],
};

/** What follows the Scorecard. The "who checks it" line is freeCheckBandLine(), shown once above. */
const NEXT_STEPS: readonly string[] = [
  "Book a short call with Basem, if you want to talk it through.",
  "Paid work only starts after a written scope you agree to.",
];

/** The sceptic's sentence as the heading, a short true answer under it (teardown section 2, formula 8). */
const OBJECTIONS = [
  { q: "Do you need my passwords?", a: "No. The Scorecard reads your public pages and what AI assistants say. The form asks for no password." },
  { q: "Will this lock me in?", a: "No. The Scorecard is free and ends there. Paid work starts only after a written scope you agree to." },
  { q: "What if my website is fine?", a: "Then the Scorecard says so. It is free, so a clean result costs you nothing." },
] as const;

/** The free Scorecard page: what it checks, the form, and what happens next. */
export default function AuditPage() {
  const turnaround = scorecardTurnaroundLine();
  return (
    <div style={{ background: "var(--color-bg)" }}>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(BREADCRUMB_LD) }} />
      <section style={{ background: "var(--color-bg-section)" }}>
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 lg:grid-cols-[1fr_minmax(0,30rem)] gap-6 lg:gap-x-14 lg:gap-y-6 items-start" style={{ paddingTop: "clamp(5.5rem, 12vw, 9rem)", paddingBottom: "clamp(2rem, 7vw, 6rem)" }}>
          <ScrollReveal className="lg:col-start-1 lg:row-start-1">
            <Breadcrumbs items={CRUMBS} />
            <h1 style={{ ...h1, marginBottom: "0.8rem" }}>Get your free Scorecard</h1>
            <p style={{ color: "var(--color-text-muted)", fontSize: "1.0625rem", lineHeight: 1.55, maxWidth: "32rem", margin: 0 }}>
              See what a homeowner sees when they look up your solar, battery or HVAC business. It needs no logins.
            </p>
          </ScrollReveal>
          <ScrollReveal delay={0.08} className="lg:col-start-2 lg:row-start-1 lg:row-span-2">
            <ScorecardForm id="check" paidAudit={paidAudit} compact />
            <p style={{ color: "var(--color-text-muted)", fontSize: "0.875rem", lineHeight: 1.5, marginTop: "0.9rem" }}>
              We use your details only to prepare your Scorecard and reply to you. See our <a href="/privacy" className="gv-link">Privacy Policy</a>.
            </p>
          </ScrollReveal>
          <ScrollReveal className="lg:col-start-1 lg:row-start-2">
            <div data-send="">
              <h2 style={{ fontFamily: "var(--font-display), system-ui, sans-serif", fontSize: "1.1rem", fontWeight: 700, color: "var(--color-text)", marginBottom: "0.4rem" }}>What do I need to send?</h2>
              <p style={{ color: "var(--color-text-muted)", fontSize: "0.95rem", lineHeight: 1.5, marginBottom: "1.1rem" }}>
                Your business name, trade (Solar & Battery or HVAC), suburb, name and email. Your website address is an optional question after you send the form.
              </p>
            </div>
            <div data-comes-back="">
              <h2 style={{ fontFamily: "var(--font-display), system-ui, sans-serif", fontSize: "1.1rem", fontWeight: 700, color: "var(--color-text)", marginBottom: "0.4rem" }}>What comes back?</h2>
              <p style={{ color: "var(--color-text-muted)", fontSize: "0.95rem", lineHeight: 1.5, marginBottom: "0.5rem" }}>
                {freeCheckBandLine()} It covers:
              </p>
              <ol style={{ margin: 0, paddingLeft: "1.25rem", display: "grid", gap: "0.3rem" }}>
                {freeCheckMethod().map((item) => (
                  <li key={item} style={{ color: "var(--color-text-muted)", fontSize: "0.9rem", lineHeight: 1.4 }}>{item}</li>
                ))}
              </ol>
              {turnaround ? <p style={{ color: "var(--color-text-muted)", fontSize: "0.95rem", lineHeight: 1.5, marginTop: "0.6rem" }}>{turnaround}</p> : null}
            </div>
          </ScrollReveal>
        </div>
      </section>
      <section style={{ paddingTop: "clamp(1.5rem, 5vw, 4rem)" }}>
        <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8">
          <h2 style={{ fontFamily: "var(--font-display), system-ui, sans-serif", fontSize: "1.25rem", fontWeight: 700, color: "var(--color-text)", margin: 0 }}>What does the free website check look like?</h2>
        </div>
        <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8" style={{ marginTop: "1rem" }}>
          <ScorecardSample />
        </div>
      </section>
      <section aria-label="What happens after the Scorecard" style={{ paddingTop: "clamp(1.5rem, 3vw, 2rem)" }}>
        <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8">
          <ul style={{ margin: 0, paddingLeft: "1.25rem", display: "grid", gap: "0.45rem" }}>
            {NEXT_STEPS.map((line, i) => (
              <li key={line} style={{ color: "var(--color-text-muted)", fontSize: "0.98rem", lineHeight: 1.5 }}>
                {i === 0 ? <a href="/book" className="gv-link">{line}</a> : line}
              </li>
            ))}
          </ul>
          <p style={{ color: "var(--color-text-muted)", fontSize: "0.98rem", lineHeight: 1.55, marginTop: "1rem" }}>
            One page, in the order above. <a href="/how-we-check" className="gv-link">See how the Scorecard is checked</a>.
          </p>
          <p style={{ color: "var(--color-text-muted)", fontSize: "0.98rem", lineHeight: 1.55, marginTop: "1rem" }}>
            A homeowner with a quote request open on three installers checks each one on their phone. Few tell you why they went quiet. The Scorecard shows you.
          </p>
        </div>
      </section>
      <section aria-label="Questions before you send the form" style={{ paddingTop: "clamp(2rem, 4vw, 3rem)", paddingBottom: "clamp(1.5rem, 3vw, 2rem)" }}>
        <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8" style={{ display: "grid", gap: "1.5rem" }}>
          {OBJECTIONS.map((o) => (
            <div key={o.q}>
              <h2 style={{ fontFamily: "var(--font-display), system-ui, sans-serif", fontSize: "1.25rem", fontWeight: 700, color: "var(--color-text)", marginBottom: "0.4rem" }}>{o.q}</h2>
              <p style={{ color: "var(--color-text-muted)", fontSize: "1rem", lineHeight: 1.6, margin: 0 }}>{o.a}</p>
            </div>
          ))}
        </div>
      </section>
      <section style={{ paddingTop: "clamp(1.5rem, 3vw, 2rem)", paddingBottom: "clamp(3rem, 7vw, 5rem)" }}>
        <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8">
          <p style={{ fontSize: "1rem", color: "var(--color-text)", lineHeight: 1.6, marginBottom: "1rem" }}>
            Pick your trade: <a href="/solar-and-battery" className="gv-link">Solar & Battery installers</a> or <a href="/hvac" className="gv-link">HVAC installers</a>.
          </p>
          <p style={{ fontSize: "1rem", color: "var(--color-text)", lineHeight: 1.6 }}>
            You can see every paid plan and its price on the pricing page.{" "}
            <a href="/pricing" style={{ color: "var(--color-accent)", fontWeight: 700 }}>See pricing</a>
          </p>
        </div>
      </section>
    </div>
  );
}
