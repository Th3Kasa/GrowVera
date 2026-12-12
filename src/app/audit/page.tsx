import ScorecardForm from "@/components/ScorecardForm";
import ScrollReveal from "@/components/ScrollReveal";
import { pageMetadata } from "@/lib/site";
import { paidAuditEnabled } from "@/lib/tiers";
import { freeCheckLive } from "@/lib/freeCheck";
import { h1 } from "@/components/home/ui";

const paidAudit = paidAuditEnabled();

export const metadata = pageMetadata({
  path: "/audit",
  title: "Free Scorecard for Solar & HVAC Installers",
  description: "A free Scorecard for Solar & Battery and HVAC installers: your website enquiry path, Google reviews next to nearby installers and AI assistant answers.",
});

const NEXT_STEPS = [
  "Your Scorecard arrives by email.",
  "An optional call with Basem, if you want to talk it through.",
  "Paid work only starts after a written scope you agree to.",
] as const;

/** The free Scorecard page: what it checks, the form, and what happens next. */
export default function AuditPage() {
  return (
    <div style={{ background: "var(--color-bg)" }}>
      <section style={{ background: "var(--color-bg-section)" }}>
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 lg:grid-cols-[1fr_minmax(0,30rem)] gap-10 lg:gap-x-14 lg:gap-y-0 items-center" style={{ paddingTop: "clamp(6.5rem, 12vw, 9rem)", paddingBottom: "clamp(3rem, 7vw, 6rem)" }}>
          <ScrollReveal className="lg:self-end">
            <h1 style={{ ...h1, marginBottom: "1.1rem" }}>Get your free Scorecard</h1>
            <p style={{ color: "var(--color-text-muted)", fontSize: "1.0625rem", lineHeight: 1.65, maxWidth: "32rem", marginBottom: "1.5rem" }}>
              Homeowners look you up before they call back. The Scorecard checks your website on a phone, your Google reviews next to nearby installers and, as a bonus, AI assistant answers. {freeCheckLive() ? "Basem sends it to you by email." : "Basem checks every Scorecard by hand before it is emailed to you."}
            </p>
            <h2 style={{ fontFamily: "var(--font-display), system-ui, sans-serif", fontSize: "1.1rem", fontWeight: 700, color: "var(--color-text)", marginBottom: "0.6rem" }}>What happens next</h2>
            <ol style={{ margin: 0, paddingLeft: "1.25rem", display: "grid", gap: "0.45rem" }}>
              {NEXT_STEPS.map((line) => (
                <li key={line} style={{ color: "var(--color-text-muted)", fontSize: "0.98rem", lineHeight: 1.5 }}>
                  {line === NEXT_STEPS[1] ? <a href="/book" className="gv-link">{line}</a> : line}
                </li>
              ))}
            </ol>
          </ScrollReveal>
          <ScrollReveal delay={0.08} className="lg:col-start-2 lg:row-start-1">
            <ScorecardForm id="check" paidAudit={paidAudit} />
          </ScrollReveal>
        </div>
      </section>
      <section style={{ paddingTop: "clamp(1.5rem, 3vw, 2rem)", paddingBottom: "clamp(3rem, 7vw, 5rem)" }}>
        <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8">
          <p style={{ fontSize: "1rem", color: "var(--color-text)", lineHeight: 1.6 }}>
            Paid plans are listed with their prices on the pricing page.{" "}
            <a href="/pricing" style={{ color: "var(--color-accent)", fontWeight: 700 }}>See pricing</a>
          </p>
        </div>
      </section>
    </div>
  );
}
