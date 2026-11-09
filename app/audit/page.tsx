import type { Metadata } from "next";
import { CheckCircle, MagnifyingGlass, ChartBar, ShieldCheck } from "@phosphor-icons/react/dist/ssr";
import LeadForm from "@/components/LeadForm";
import ScrollReveal from "@/components/ScrollReveal";
import { getOffer, formatAud, FOUNDING_FREE_AUDITS } from "@/lib/tiers";

export const metadata: Metadata = {
  title: "Free AI Visibility Check: does ChatGPT recommend you? | GrowVera",
  description:
    "We ask ChatGPT, Grok, Perplexity and Gemini the questions your customers ask, and email you who they recommend. Free in minutes, or a full audit with a fix plan for A$149.",
};

const mini = getOffer("mini")!;
const audit = getOffer("audit")!;

function Includes({ items }: { items: string[] }) {
  return (
    <ul style={{ listStyle: "none", padding: 0, margin: "0 0 1.5rem", display: "flex", flexDirection: "column", gap: "0.5rem" }}>
      {items.map((x) => (
        <li key={x} style={{ display: "flex", gap: "0.55rem", fontSize: "0.9rem", color: "var(--color-text-muted)", lineHeight: 1.5 }}>
          <CheckCircle size={16} weight="fill" style={{ color: "var(--color-accent)", flexShrink: 0, marginTop: "0.15rem" }} />
          {x}
        </li>
      ))}
    </ul>
  );
}

export default async function AuditPage({ searchParams }: { searchParams: Promise<{ checkout?: string }> }) {
  const { checkout } = await searchParams;
  const h2: React.CSSProperties = { fontFamily: "var(--font-cabinet)", fontSize: "clamp(1.6rem, 3.5vw, 2.3rem)", fontWeight: 800, color: "var(--color-text)", letterSpacing: "-0.03em", marginBottom: "0.6rem" };

  return (
    <div style={{ background: "var(--color-bg)" }}>
      <section style={{ background: "var(--color-bg-section)" }}>
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center" style={{ paddingTop: "clamp(6rem, 12vw, 9rem)", paddingBottom: "clamp(2.5rem, 5vw, 4rem)" }}>
          <ScrollReveal>
            <p style={{ fontSize: "11px", textTransform: "uppercase", letterSpacing: "0.2em", fontWeight: 600, color: "var(--color-accent)", marginBottom: "1rem" }}>
              Free AI Visibility Check · No call · Results by email
            </p>
            <h1 style={{ fontFamily: "var(--font-cabinet)", fontWeight: 800, fontSize: "clamp(2.2rem, 5vw, 4rem)", letterSpacing: "-0.035em", color: "var(--color-text)", lineHeight: 1.05, marginBottom: "1rem" }}>
              Does AI recommend you,<br />
              <span style={{ color: "var(--color-accent)" }}>or your competitors?</span>
            </h1>
            <p style={{ color: "var(--color-text-muted)", fontSize: "1.0625rem", lineHeight: 1.7, maxWidth: "520px", margin: "0 auto" }}>
              Tell us your business, trade and suburb. We ask the AI assistants what your customers ask and send you the answers, who got named, and your top fixes.
            </p>
          </ScrollReveal>
        </div>
      </section>

      {checkout === "unavailable" && (
        <p role="alert" className="max-w-3xl mx-auto px-4" style={{ marginTop: "1.5rem", color: "var(--color-danger-light)", textAlign: "center" }}>
          Checkout isn&apos;t available right now. Please try again shortly, or reply to your report email.
        </p>
      )}

      <section style={{ paddingTop: "clamp(2.5rem, 5vw, 4rem)", paddingBottom: "clamp(2.5rem, 5vw, 4rem)" }}>
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 lg:grid-cols-2 gap-8 items-start">
          <ScrollReveal>
            <div style={{ display: "inline-flex", alignItems: "center", gap: "0.5rem", marginBottom: "0.75rem" }}>
              <MagnifyingGlass size={18} weight="bold" style={{ color: "var(--color-accent)" }} />
              <p style={{ fontSize: "0.7rem", textTransform: "uppercase", letterSpacing: "0.14em", fontWeight: 700, color: "var(--color-accent)" }}>{mini.name} · Free</p>
            </div>
            <h2 style={h2}>See it in about 15 minutes.</h2>
            <Includes items={mini.includes} />
            <LeadForm mode="free" />
          </ScrollReveal>

          <ScrollReveal delay={0.08}>
            <div id="buy" style={{ scrollMarginTop: "6rem" }}>
              <div style={{ display: "inline-flex", alignItems: "center", gap: "0.5rem", marginBottom: "0.75rem" }}>
                <ChartBar size={18} weight="bold" style={{ color: "var(--color-accent)" }} />
                <p style={{ fontSize: "0.7rem", textTransform: "uppercase", letterSpacing: "0.14em", fontWeight: 700, color: "var(--color-accent)" }}>{audit.name} · {formatAud(audit.price)}</p>
              </div>
              <h2 style={h2}>Or get the whole picture today.</h2>
              <Includes items={audit.includes} />
              <LeadForm mode="buy" priceLabel={formatAud(audit.price)} />
              <p style={{ fontSize: "0.78rem", color: "var(--color-text-faint)", marginTop: "0.75rem", lineHeight: 1.5 }}>
                {audit.turnaround}. {audit.guarantee} Founding offer: our first {FOUNDING_FREE_AUDITS} full audits are free with a promo code we share publicly. Enter it at checkout if you have one.
              </p>
            </div>
          </ScrollReveal>
        </div>
      </section>

      <section style={{ paddingBottom: "clamp(4rem, 8vw, 7rem)" }}>
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            {[
              { icon: MagnifyingGlass, title: "Real answers, not estimates", body: "We put the questions to the assistants with live web search on, and show you exactly what they said." },
              { icon: ChartBar, title: "Measured against your competitors", body: "See who AI names instead of you, how many reviews they have, and which sites the AI trusted." },
              { icon: ShieldCheck, title: "No obligation, ever", body: "The report is yours to keep. We comply with the Australian Spam Act 2003, and one reply of STOP ends all contact." },
            ].map((p) => {
              const Icon = p.icon;
              return (
                <div key={p.title} className="flex items-start gap-3 px-5 py-4 rounded-2xl" style={{ background: "var(--color-bg-card)", border: "1px solid var(--color-border)" }}>
                  <div style={{ width: 32, height: 32, background: "var(--color-accent-soft)", borderRadius: "0.5rem", display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}>
                    <Icon size={15} weight="bold" style={{ color: "var(--color-accent)" }} />
                  </div>
                  <div>
                    <p className="text-sm font-semibold mb-0.5" style={{ color: "var(--color-text)" }}>{p.title}</p>
                    <p className="text-xs leading-relaxed" style={{ color: "var(--color-text-muted)" }}>{p.body}</p>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </section>
    </div>
  );
}
