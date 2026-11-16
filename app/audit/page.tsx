import { CheckCircle } from "@phosphor-icons/react/dist/ssr";
import LeadForm from "@/components/LeadForm";
import ScrollReveal from "@/components/ScrollReveal";
import HowWeHelp from "@/components/HowWeHelp";
import { formatEngineList } from "@/lib/answerEngines";
import { pageMetadata } from "@/lib/site";
import { ACL_LINE, GST_LINE, fullAuditSummary, managedFoundingLabel, perMonth } from "@/lib/plans";
import { PLAN_AMOUNTS, formatAud, getOffer, paidAuditEnabled } from "@/lib/tiers";

const paid = getOffer("audit")!;
const paidAudit = paidAuditEnabled();
const engines = formatEngineList();
const paidLine = paidAudit ? ` The ${paid.name} is ${formatAud(paid.price)}.` : "";
const priceLine = `Monitor is ${perMonth(PLAN_AMOUNTS.monitorMonthly)}. Build is ${perMonth(PLAN_AMOUNTS.buildMonthly)}. Managed is ${perMonth(PLAN_AMOUNTS.managedMonthly)}. ${managedFoundingLabel()}`;

export const metadata = pageMetadata({
  path: "/audit",
  title: "Free AI Visibility Check",
  description: `Request a free check of how ${engines} answer customer questions about your trade and suburb.${paidLine}`,
});

/** Intended contents of a finished check. Not a count or a promise that this form runs one. */
const intended = [
  "A finished check, if one is later prepared, is meant to cover 5 customer-style questions for one trade and suburb, on up to 3 engines, each question asked once",
  "It is meant to record whether you were named, and who was named instead",
  "It is meant to note whether the public site could be fetched, and whether a sitemap and structured data were observed",
  "It is meant to list fixes to look at first, with no fixed count",
];

/** Dedicated landing page for the free check (target for ads and outreach links). */
export default function AuditPage() {
  return (
    <div style={{ background: "var(--color-bg)" }}>
      <section style={{ background: "var(--color-bg-section)" }}>
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 lg:grid-cols-[1fr_minmax(0,30rem)] gap-10 lg:gap-x-14 lg:gap-y-0 items-center" style={{ paddingTop: "clamp(6.5rem, 12vw, 9rem)", paddingBottom: "clamp(3rem, 7vw, 6rem)" }}>
          <ScrollReveal className="lg:self-end">
            <p style={{ fontSize: "11px", textTransform: "uppercase", letterSpacing: "0.2em", fontWeight: 600, color: "var(--color-accent)", marginBottom: "0.75rem" }}>
              Free audit
            </p>
            <h1 style={{ fontFamily: "var(--font-cabinet)", fontWeight: 900, fontSize: "clamp(2.4rem, 5.2vw, 4rem)", letterSpacing: "-0.04em", color: "var(--color-text)", lineHeight: 1, marginBottom: "1.1rem" }}>
              Does AI <span style={{ color: "var(--color-accent)" }}>recommend</span> you?
            </h1>
            <p style={{ color: "var(--color-text-muted)", fontSize: "1.0625rem", lineHeight: 1.65, maxWidth: "30rem", marginBottom: "1.4rem" }}>
              Request a free check. Tell us your business name, trade, suburb and email (website if you have one), and answer a few quick questions. Sending the form records a request. It does not query an assistant by itself, it is not a finished report, and there is no promised turnaround.{paidLine}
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
          <h2 style={{ fontFamily: "var(--font-cabinet), Outfit, sans-serif", fontSize: "1.5rem", fontWeight: 800, color: "var(--color-text)", letterSpacing: "-0.03em", marginBottom: "0.75rem" }}>
            Prices
          </h2>
          <p style={{ fontSize: "1rem", color: "var(--color-text)", lineHeight: 1.7 }}>{fullAuditSummary()}</p>
          <p style={{ fontSize: "1rem", color: "var(--color-text)", lineHeight: 1.7, marginTop: "0.75rem" }}>{priceLine}</p>
          <p style={{ fontSize: "0.95rem", color: "var(--color-text-muted)", lineHeight: 1.6, marginTop: "0.75rem" }}>{GST_LINE}</p>
          <p style={{ marginTop: "0.85rem" }}>
            <a href="/pricing" style={{ color: "var(--color-accent)", fontWeight: 700 }}>See how the plans are measured</a>
          </p>
          <p style={{ fontSize: "1rem", color: "var(--color-text)", marginTop: "1.25rem" }}>{ACL_LINE}</p>
        </div>
      </section>
    </div>
  );
}
