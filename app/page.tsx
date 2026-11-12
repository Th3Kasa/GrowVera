import { ArrowRight, Storefront, ChatCircleText, EnvelopeSimple } from "@phosphor-icons/react/dist/ssr";
import ScrollReveal from "@/components/ScrollReveal";
import LeadForm from "@/components/LeadForm";
import HowWeHelp from "@/components/HowWeHelp";
import StakeEstimator from "@/components/StakeEstimator";
import { formatEngineList } from "@/lib/answerEngines";
import { pageMetadata, SITE } from "@/lib/site";
import { FAQS, formatAud, getOffer, paidAuditEnabled } from "@/lib/tiers";

export const metadata = pageMetadata({ path: "/", description: SITE.description });

const engines = formatEngineList();
const paidAudit = paidAuditEnabled();
const fullAuditPrice = formatAud(getOffer("audit")!.price);

const steps = [
  { icon: Storefront, title: "Tell us your business", desc: "Business name, trade, suburb and email, then a few quick questions. Website and mobile if you have them. No logins." },
  { icon: ChatCircleText, title: "We look at public answers", desc: `A finished check reads how ${engines} answer questions about your trade and suburb. Sending the form does not run that check by itself.` },
  { icon: EnvelopeSimple, title: "A request is not a report", desc: "Sending the form does not promise an emailed report, a turnaround time, or that an assistant will name your business." },
];

const h2: React.CSSProperties = { fontFamily: "var(--font-cabinet), Outfit, sans-serif", fontSize: "clamp(1.75rem, 3.5vw, 2.5rem)", fontWeight: 800, color: "var(--color-text)", letterSpacing: "-0.03em", lineHeight: 1.1, marginBottom: "1rem" };
const eyebrow: React.CSSProperties = { fontSize: "11px", textTransform: "uppercase", letterSpacing: "0.2em", fontWeight: 600, color: "var(--color-accent)", marginBottom: "0.75rem" };

export default function HomePage() {
  return (
    <div style={{ background: "var(--color-bg)" }}>
      {/* HERO: headline + form above the fold */}
      <section className="relative overflow-hidden">
        <div aria-hidden="true" style={{ position: "absolute", top: "-20%", right: "-10%", width: "60vw", height: "60vw", maxWidth: 760, maxHeight: 760, background: "radial-gradient(circle, var(--color-accent-tint) 0%, transparent 60%)", pointerEvents: "none" }} />
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 w-full grid grid-cols-1 lg:grid-cols-[1fr_minmax(0,30rem)] gap-10 lg:gap-x-14 lg:gap-y-0 items-center" style={{ paddingTop: "clamp(6.5rem, 12vw, 9rem)", paddingBottom: "clamp(3rem, 7vw, 6rem)" }}>
          <ScrollReveal className="lg:self-end">
            <p style={eyebrow}>Free audit</p>
            <h1 style={{ fontFamily: "var(--font-cabinet), Outfit, sans-serif", fontSize: "clamp(2.6rem, 5.2vw, 4rem)", fontWeight: 900, lineHeight: 1, letterSpacing: "-0.04em", marginBottom: "1.25rem", color: "var(--color-text)" }}>
              Does AI <span style={{ color: "var(--color-accent)" }}>recommend</span> you?
            </h1>
            <p style={{ fontSize: "1.125rem", color: "var(--color-text-muted)", lineHeight: 1.6, maxWidth: "30rem" }}>
              See how {engines} answer questions customers ask about a trade and suburb. Use the form to request a free check. A request is not a finished report, and there is no promised turnaround.{paidAudit ? ` The full audit is ${fullAuditPrice}.` : null}
            </p>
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

      {/* WHAT'S AT STAKE: the visitor's own numbers, an illustrative estimate (lib/stakes.ts) */}
      <section id="whats-at-stake" style={{ background: "var(--color-bg-section)", paddingTop: "clamp(3rem, 7vw, 6rem)", paddingBottom: "clamp(3rem, 7vw, 6rem)", scrollMarginTop: "4rem" }}>
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
          <ScrollReveal>
            <p style={eyebrow}>What&apos;s at stake</p>
            <h2 style={h2}>AI answers often name a short list.</h2>
            <p style={{ fontSize: "1rem", color: "var(--color-text-muted)", lineHeight: 1.7, maxWidth: "40rem" }}>
              If an assistant names three other businesses, that customer starts with them. Put in your own numbers to see what the jobs that start with an AI question could be worth to you. A finished check records who the assistants actually name for your trade and suburb. This page does not run that check.
            </p>
          </ScrollReveal>
          <div className="grid grid-cols-1 lg:grid-cols-[minmax(0,1.6fr)_minmax(0,1fr)] gap-6 lg:gap-8 items-start" style={{ marginTop: "1.75rem" }}>
            <ScrollReveal>
              <StakeEstimator formId="check" />
            </ScrollReveal>
            <ScrollReveal delay={0.06}>
              <div style={{ background: "var(--color-bg-card)", border: "1px solid var(--color-border)", borderRadius: "1.25rem", padding: "clamp(1.25rem, 3vw, 1.75rem)" }}>
                <p style={{ fontSize: "0.7rem", textTransform: "uppercase", letterSpacing: "0.14em", color: "var(--color-text-faint)", fontWeight: 700, marginBottom: "0.6rem" }}>Example of a customer question</p>
                <p style={{ fontWeight: 700, color: "var(--color-text)", marginBottom: "0.6rem" }}>&ldquo;Who&apos;s a good plumber in Cronulla?&rdquo;</p>
                <p style={{ fontSize: "0.92rem", color: "var(--color-text-muted)", lineHeight: 1.7 }}>
                  Here are a few well-reviewed options: <b>[Competitor A]</b>, known for fast call-outs; <b>[Competitor B]</b>, a family business with strong reviews; <b>[Competitor C]</b>&hellip;
                </p>
                <p style={{ fontSize: "0.8rem", color: "var(--color-accent)", fontWeight: 700, marginTop: "0.9rem" }}>An example only. It is not a result from your business.</p>
              </div>
            </ScrollReveal>
          </div>
        </div>
      </section>

      {/* HOW IT WORKS + WHAT YOU GET */}
      <section id="how-it-works" style={{ paddingTop: "clamp(3rem, 7vw, 6rem)", paddingBottom: "clamp(3rem, 7vw, 6rem)", scrollMarginTop: "4rem" }}>
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
          <ScrollReveal>
            <p style={eyebrow}>How it works</p>
            <h2 style={h2}>Three steps.</h2>
          </ScrollReveal>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4" style={{ marginTop: "1.5rem" }}>
            {steps.map((s, i) => {
              const Icon = s.icon;
              return (
                <ScrollReveal key={s.title} delay={i * 0.05}>
                  <div style={{ background: "var(--color-bg-card)", border: "1px solid var(--color-border)", borderRadius: "1rem", padding: "1.4rem", height: "100%" }}>
                    <div style={{ display: "flex", alignItems: "center", gap: "0.6rem", marginBottom: "0.6rem" }}>
                      <div style={{ width: 34, height: 34, background: "var(--color-accent-soft)", borderRadius: "0.6rem", display: "flex", alignItems: "center", justifyContent: "center" }}>
                        <Icon size={17} weight="bold" style={{ color: "var(--color-accent)" }} />
                      </div>
                      <span style={{ fontFamily: "var(--font-cabinet), Outfit, sans-serif", fontWeight: 900, color: "var(--color-text-faint)" }}>0{i + 1}</span>
                    </div>
                    <h3 style={{ fontFamily: "var(--font-cabinet), Outfit, sans-serif", fontSize: "1.1rem", fontWeight: 700, color: "var(--color-text)", marginBottom: "0.35rem" }}>{s.title}</h3>
                    <p style={{ fontSize: "0.9rem", color: "var(--color-text-muted)", lineHeight: 1.6 }}>{s.desc}</p>
                  </div>
                </ScrollReveal>
              );
            })}
          </div>
          <p style={{ fontSize: "0.95rem", color: "var(--color-text-muted)", marginTop: "1.25rem" }}>
            Want the detail first?{" "}
            <a href="/how-we-check" style={{ color: "var(--color-accent)", fontWeight: 700, textUnderlineOffset: "3px" }}>
              See how we check, with a worked example
            </a>
            .
          </p>
        </div>
      </section>

      {/* FAQ */}
      <section id="faq" style={{ background: "var(--color-bg-section)", paddingTop: "clamp(3rem, 7vw, 6rem)", paddingBottom: "clamp(3rem, 7vw, 6rem)", scrollMarginTop: "4rem" }}>
        <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8">
          <ScrollReveal>
            <p style={eyebrow}>Questions</p>
            <h2 style={h2}>Straight answers.</h2>
          </ScrollReveal>
          {FAQS.map((f) => (
            <details key={f.q} style={{ borderTop: "1px solid var(--color-border)", padding: "1rem 0" }}>
              <summary style={{ cursor: "pointer", fontWeight: 700, color: "var(--color-text)" }}>{f.q}</summary>
              <p style={{ fontSize: "0.92rem", color: "var(--color-text-muted)", lineHeight: 1.7, marginTop: "0.6rem" }}>{f.a}</p>
            </details>
          ))}
        </div>
      </section>

      {/* CTA */}
      <section style={{ paddingTop: "clamp(3rem, 7vw, 5rem)", paddingBottom: "clamp(4rem, 9vw, 7rem)" }}>
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
          <div style={{ background: "var(--gradient-cta)", borderRadius: "1.5rem", padding: "clamp(2rem, 5vw, 3.5rem)", display: "flex", flexWrap: "wrap", gap: "1.5rem", alignItems: "center", justifyContent: "space-between" }}>
            <h2 style={{ fontFamily: "var(--font-cabinet), Outfit, sans-serif", fontSize: "clamp(1.75rem, 4vw, 2.75rem)", fontWeight: 900, color: "#fff", letterSpacing: "-0.03em", lineHeight: 1.05 }}>
              Send a request.<br />It is not a finished report.
            </h2>
            <div style={{ display: "flex", flexWrap: "wrap", gap: "0.75rem" }}>
              <a href="#check" className="inline-flex items-center gap-2 rounded-full text-sm font-bold" style={{ background: "#fff", color: "var(--color-accent-deepest)", padding: "1rem 2rem", textDecoration: "none" }}>
                Get my free audit <ArrowRight size={15} weight="bold" />
              </a>
              {paidAudit && (
                <a href="#full-audit" className="inline-flex items-center gap-2 rounded-full text-sm font-bold" style={{ background: "transparent", color: "#fff", border: "1px solid rgba(255,255,255,0.85)", padding: "1rem 2rem", textDecoration: "none" }}>
                  Full Audit · {fullAuditPrice}
                </a>
              )}
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
