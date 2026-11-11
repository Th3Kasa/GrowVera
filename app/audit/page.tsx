import { CheckCircle } from "@phosphor-icons/react/dist/ssr";
import LeadForm from "@/components/LeadForm";
import ScrollReveal from "@/components/ScrollReveal";
import { formatEngineList } from "@/lib/answerEngines";
import { pageMetadata } from "@/lib/site";
import { formatAud, getOffer, paidAuditEnabled } from "@/lib/tiers";

const paid = getOffer("audit")!;
const paidAudit = paidAuditEnabled();
const engines = formatEngineList();
const paidLine = paidAudit ? ` The ${paid.name} is ${formatAud(paid.price)}.` : "";

export const metadata = pageMetadata({
  path: "/audit",
  title: "Free AI Visibility Check",
  description: `Request a free check of how ${engines} answer customer questions about your trade and suburb.${paidLine}`,
});

/** Intended contents of a finished check. Not a count or a promise that this form runs one. */
const intended = [
  "A finished check is meant to cover customer-style questions for your trade and suburb",
  "Whether you were named in those answers, and who was named instead",
  "A snapshot of public business-profile and website information",
  "Fixes we would look at first, with no fixed count",
];

/** Dedicated landing page for the free check (target for ads and outreach links). */
export default function AuditPage() {
  return (
    <div style={{ background: "var(--color-bg)" }}>
      <section style={{ background: "var(--color-bg-section)" }}>
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 lg:grid-cols-[1fr_minmax(0,30rem)] gap-10 lg:gap-14 items-center" style={{ paddingTop: "clamp(6.5rem, 12vw, 9rem)", paddingBottom: "clamp(3rem, 7vw, 6rem)" }}>
          <ScrollReveal>
            <p style={{ fontSize: "11px", textTransform: "uppercase", letterSpacing: "0.2em", fontWeight: 600, color: "var(--color-accent)", marginBottom: "0.75rem" }}>
              Free audit
            </p>
            <h1 style={{ fontFamily: "var(--font-cabinet)", fontWeight: 900, fontSize: "clamp(2.4rem, 5.2vw, 4rem)", letterSpacing: "-0.04em", color: "var(--color-text)", lineHeight: 1, marginBottom: "1.1rem" }}>
              Does AI <span style={{ color: "var(--color-accent)" }}>recommend</span> you?
            </h1>
            <p style={{ color: "var(--color-text-muted)", fontSize: "1.0625rem", lineHeight: 1.65, maxWidth: "30rem", marginBottom: "1.4rem" }}>
              Request a free check of how {engines} answer questions about your trade and suburb. Tell us your trade, suburb, website and email. Sending the form records a request. It is not a finished report, and there is no promised turnaround.{paidLine}
            </p>
            <ul style={{ listStyle: "none", padding: 0, margin: 0, display: "flex", flexDirection: "column", gap: "0.5rem" }}>
              {intended.map((x) => (
                <li key={x} style={{ display: "flex", gap: "0.55rem", fontSize: "0.95rem", color: "var(--color-text-muted)", lineHeight: 1.5 }}>
                  <CheckCircle size={17} weight="fill" style={{ color: "var(--color-accent)", flexShrink: 0, marginTop: "0.15rem" }} />
                  {x}
                </li>
              ))}
            </ul>
          </ScrollReveal>
          <ScrollReveal delay={0.08}>
            <LeadForm id="check" paidAudit={paidAudit} />
          </ScrollReveal>
        </div>
      </section>
    </div>
  );
}
