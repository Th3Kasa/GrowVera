import { FREE_CHECK_METHOD, FREE_CHECK_METHOD_LIVE, freeCheckLive } from "@/lib/freeCheck";
import LeadForm from "@/components/LeadForm";
import ScrollReveal from "@/components/ScrollReveal";
import HowWeHelp from "@/components/HowWeHelp";
import { pageMetadata } from "@/lib/site";
import { ACL_LINE, GST_LINE, ladderSummary } from "@/lib/plans";
import { paidAuditEnabled } from "@/lib/tiers";

const paidAudit = paidAuditEnabled();

export const metadata = pageMetadata({
  path: "/audit",
  title: "Free Enquiry & Visibility Scorecard",
  description: freeCheckLive()
    ? "A free Scorecard for solar, battery and air-con installers: your website's enquiry path, your Google reviews next to nearby installers, and AI answers."
    : "Request a free Scorecard for your solar, battery or air-con business. The form stores a request and we follow up by email.",
});

/** Intended contents of a finished Scorecard. Not a count or a promise that this form runs one. */
const intendedOff = FREE_CHECK_METHOD;
const intendedOn = FREE_CHECK_METHOD_LIVE;

/** Dedicated landing page for the free check (target for ads and outreach links). */
export default function AuditPage() {
  const live = freeCheckLive();
  const intended = live ? intendedOn : intendedOff;
  return (
    <div style={{ background: "var(--color-bg)" }}>
      <section style={{ background: "var(--color-bg-section)" }}>
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 lg:grid-cols-[1fr_minmax(0,30rem)] gap-10 lg:gap-x-14 lg:gap-y-0 items-center" style={{ paddingTop: "clamp(6.5rem, 12vw, 9rem)", paddingBottom: "clamp(3rem, 7vw, 6rem)" }}>
          <ScrollReveal className="lg:self-end">
            <p style={{ fontSize: "0.75rem", textTransform: "uppercase", letterSpacing: "0.14em", fontWeight: 700, color: "var(--color-accent-deep)", marginBottom: "0.75rem" }}>
              Free Scorecard
            </p>
            <h1 style={{ fontFamily: "var(--font-display)", fontWeight: 900, fontSize: "clamp(2.4rem, 5.2vw, 4rem)", letterSpacing: "-0.04em", color: "var(--color-text)", lineHeight: 1, marginBottom: "1.1rem" }}>
              What does a homeowner see <span style={{ color: "var(--color-accent)" }}>when they look you up</span>?
            </h1>
            <p style={{ color: "var(--color-text-muted)", fontSize: "1.0625rem", lineHeight: 1.65, maxWidth: "32rem", marginBottom: "1rem" }}>
              Request a free Scorecard. Tell us your business name, trade, suburb and email (website if you have one), and answer a few quick questions. {live
                ? "Sending the form starts your Scorecard, and we email you a link to it. There is no promised turnaround."
                : "Sending the form records a request. It is not a finished report, and there is no promised turnaround."}
            </p>
            <ul style={{ listStyle: "disc", paddingLeft: "1.15rem", margin: 0, display: "grid", gap: "0.45rem" }}>
              {intended.map((line) => (
                <li key={line} style={{ color: "var(--color-text-muted)", fontSize: "0.95rem", lineHeight: 1.5 }}>{line}</li>
              ))}
            </ul>
          </ScrollReveal>
          {/* Form second on mobile, right-hand column on desktop; the services block follows it on mobile. */}
          <ScrollReveal delay={0.08} className="lg:col-start-2 lg:row-start-1 lg:row-span-2">
            <LeadForm id="check" paidAudit={paidAudit} />
          </ScrollReveal>
          <ScrollReveal className="lg:col-start-1 lg:row-start-2 self-start">
            <HowWeHelp />
          </ScrollReveal>
        </div>
      </section>
      <section style={{ paddingTop: "clamp(1rem, 3vw, 2rem)", paddingBottom: "clamp(3rem, 7vw, 5rem)" }}>
        <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8">
          <h2 style={{ fontFamily: "var(--font-display), system-ui, sans-serif", fontSize: "1.5rem", fontWeight: 800, color: "var(--color-text)", letterSpacing: "-0.03em", marginBottom: "0.75rem" }}>
            Prices
          </h2>
          <p style={{ fontSize: "1rem", color: "var(--color-text)", lineHeight: 1.7 }}>{ladderSummary()}</p>
          <p style={{ fontSize: "0.95rem", color: "var(--color-text-muted)", lineHeight: 1.6, marginTop: "0.75rem" }}>{GST_LINE}</p>
          <p style={{ marginTop: "0.85rem" }}>
            <a href="/pricing" style={{ color: "var(--color-accent)", fontWeight: 700 }}>Compare plans</a>
          </p>
          <p style={{ fontSize: "1rem", color: "var(--color-text)", marginTop: "1.25rem" }}>{ACL_LINE}</p>
        </div>
      </section>
    </div>
  );
}
