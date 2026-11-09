import {
  CheckCircle,
  ArrowRight,
  ChatCircleText,
  ChartBar,
  Wrench,
  ShieldCheck,
  Robot,
  MagnifyingGlass,
  Receipt,
  ArrowsClockwise,
} from "@phosphor-icons/react/dist/ssr";
import Marquee from "@/components/Marquee";
import ScrollReveal from "@/components/ScrollReveal";
import HeroButtons from "@/components/HeroButtons";
import LeadForm from "@/components/LeadForm";
import { OFFERS, FAQS, SPRINT_GUARANTEE, formatAud } from "@/lib/tiers";

const marqueeItems = [
  "Plumbers", "Electricians", "Solar Installers", "Landscapers", "Builders",
  "Real Estate Agents", "Roofers", "Mechanics", "HVAC", "Cleaners", "Locksmiths", "Painters",
];

const steps = [
  { step: "01", name: "Ask", icon: ChatCircleText, title: "We ask AI what your customers ask", desc: "\"Who's the best plumber in Cronulla?\" \"Emergency electrician near Penrith, open now?\" We put those questions to ChatGPT, Grok, Perplexity and Gemini, with live web search on, and record every answer." },
  { step: "02", name: "Measure", icon: ChartBar, title: "We measure who gets recommended", desc: "Your share of AI answers, where you're listed, who's named instead, and which websites the AI pulled its answer from. That share is the number we work to improve." },
  { step: "03", name: "Fix", icon: Wrench, title: "We fix what's keeping you out", desc: "Answer-ready pages, structured data, AI-crawler access, the directories AI cites, and a steady flow of reviews. Every fix traces back to a measured gap." },
  { step: "04", name: "Prove", icon: ArrowsClockwise, title: "We re-measure on the same questions", desc: `At day ${SPRINT_GUARANTEE.days} we ask the exact same questions again. If your share hasn't at least doubled, you get your money back.` },
];

const offerIcons = { mini: MagnifyingGlass, audit: ChartBar, sprint: Wrench, retainer: ArrowsClockwise } as const;
const h2: React.CSSProperties = { fontFamily: "var(--font-cabinet), Outfit, sans-serif", fontSize: "clamp(2rem, 4vw, 3rem)", fontWeight: 800, color: "var(--color-text)", letterSpacing: "-0.03em", lineHeight: 1.1, marginBottom: "1.25rem" };
const eyebrow: React.CSSProperties = { fontSize: "11px", textTransform: "uppercase", letterSpacing: "0.2em", fontWeight: 600, color: "var(--color-accent)", marginBottom: "0.75rem" };

export default function HomePage() {
  return (
    <div style={{ background: "var(--color-bg)" }}>

      {/* HERO */}
      <section className="relative min-h-[100dvh] flex items-center overflow-hidden">
        <div aria-hidden="true" style={{ position: "absolute", top: "-20%", right: "-10%", width: "60vw", height: "60vw", maxWidth: 760, maxHeight: 760, background: "radial-gradient(circle, var(--color-accent-tint) 0%, transparent 60%)", pointerEvents: "none" }} />
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 w-full py-32 pt-40">
          <div className="max-w-4xl">
            <ScrollReveal delay={0}>
              <p style={{ ...eyebrow, fontSize: "11px", marginBottom: "1.5rem" }}>AI search visibility for Australian local businesses</p>
            </ScrollReveal>
            <ScrollReveal delay={0.08}>
              <h1 style={{ fontFamily: "var(--font-cabinet), Outfit, sans-serif", fontSize: "clamp(2.6rem, 6vw, 5.5rem)", fontWeight: 900, lineHeight: 0.96, letterSpacing: "-0.04em", marginBottom: "2rem", color: "var(--color-text)" }}>
                <span style={{ display: "block" }}>When customers ask AI</span>
                <span style={{ display: "block" }}>for a tradie in your suburb,</span>
                <span style={{ display: "block", color: "var(--color-accent)" }}>are you the answer?</span>
              </h1>
            </ScrollReveal>
            <ScrollReveal delay={0.14}>
              <p style={{ fontSize: "1.15rem", color: "var(--color-text-muted)", lineHeight: 1.7, maxWidth: "40rem", marginBottom: "2rem" }}>
                More people now ask ChatGPT, Grok or Perplexity who to call instead of scrolling Google. The assistant names two or three businesses and that&apos;s the shortlist. We find out whether you&apos;re on it, then get you on it.
              </p>
            </ScrollReveal>
            <ScrollReveal delay={0.18}>
              <div style={{ height: "1px", background: "var(--color-border)", marginBottom: "1.5rem" }} />
              <div className="grid grid-cols-3 gap-8 mb-8" style={{ maxWidth: "36rem" }}>
                {[
                  ["4", "AI assistants checked,\nwith live web search"],
                  ["15 min", "for your free check\nto land in your inbox"],
                  [`${SPRINT_GUARANTEE.multiplier}×`, `or your money back\non the Fix Sprint`],
                ].map(([big, small]) => (
                  <div key={big}>
                    <p style={{ fontFamily: "var(--font-cabinet), Outfit, sans-serif", fontSize: "2.4rem", fontWeight: 900, color: "var(--color-text)", lineHeight: 1, marginBottom: "0.25rem" }}>{big}</p>
                    <p style={{ fontSize: "0.75rem", color: "var(--color-text-faint)", lineHeight: 1.4, whiteSpace: "pre-line" }}>{small}</p>
                  </div>
                ))}
              </div>
            </ScrollReveal>
            <ScrollReveal delay={0.24}>
              <HeroButtons />
            </ScrollReveal>
          </div>
        </div>
      </section>

      {/* MARQUEE */}
      <section className="overflow-hidden" style={{ background: "var(--color-bg-section)", paddingTop: "3rem", paddingBottom: "3rem", borderTop: "1px solid var(--color-hairline)" }}>
        <p style={{ textAlign: "center", fontSize: "0.7rem", letterSpacing: "0.18em", textTransform: "uppercase", color: "var(--color-text-faint)", marginBottom: "1.25rem", fontWeight: 600 }}>
          Built for local businesses customers find by asking
        </p>
        <Marquee items={marqueeItems} className="text-[color:var(--color-text-muted)]" />
      </section>

      {/* THE SHIFT */}
      <section style={{ paddingTop: "clamp(3rem, 7vw, 8rem)", paddingBottom: "clamp(3rem, 7vw, 8rem)" }}>
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
          <ScrollReveal>
            <p style={eyebrow}>The real problem</p>
            <h2 style={{ ...h2, maxWidth: "36rem" }}>Ten blue links became<br />three names.</h2>
            <p style={{ fontSize: "0.975rem", color: "var(--color-text-muted)", lineHeight: 1.7, maxWidth: "38rem", marginBottom: "2.5rem" }}>
              On Google you could be result number seven and still get the call. An AI assistant doesn&apos;t give ten options. It gives a short answer with a few names. If yours isn&apos;t one of them, that customer never sees you, and you never know they were looking.
            </p>
          </ScrollReveal>
          <ScrollReveal delay={0.06}>
            <div style={{ background: "var(--color-bg-card)", border: "1px solid var(--color-border)", borderRadius: "1.25rem", padding: "clamp(1.5rem, 4vw, 2.25rem)", maxWidth: "42rem" }}>
              <p style={{ fontSize: "0.75rem", textTransform: "uppercase", letterSpacing: "0.14em", color: "var(--color-text-faint)", fontWeight: 700, marginBottom: "0.75rem" }}>What a customer sees</p>
              <p style={{ fontWeight: 700, color: "var(--color-text)", marginBottom: "0.75rem" }}>&ldquo;Who&apos;s a good plumber in Cronulla?&rdquo;</p>
              <p style={{ fontSize: "0.92rem", color: "var(--color-text-muted)", lineHeight: 1.7 }}>
                Here are a few well-reviewed options: <b>[Competitor A]</b>, known for fast emergency call-outs; <b>[Competitor B]</b>, a family business with strong reviews; <b>[Competitor C]</b>&hellip;
              </p>
              <p style={{ fontSize: "0.8rem", color: "var(--color-accent)", fontWeight: 700, marginTop: "1rem" }}>Your free check shows you the real answer for your trade and suburb.</p>
            </div>
          </ScrollReveal>
        </div>
      </section>

      {/* HOW IT WORKS */}
      <section id="how-it-works" style={{ background: "var(--color-bg-section)", paddingTop: "clamp(3rem, 7vw, 8rem)", paddingBottom: "clamp(3rem, 7vw, 8rem)" }}>
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <ScrollReveal>
            <p style={eyebrow}>How it works</p>
            <h2 style={{ ...h2, maxWidth: "34rem" }}>Ask. Measure. Fix. Prove.</h2>
            <p style={{ fontSize: "0.975rem", color: "var(--color-text-muted)", lineHeight: 1.7, maxWidth: "36rem", marginBottom: "4rem" }}>
              It&apos;s called AEO, Answer Engine Optimisation: the work that gets AI assistants to name you. We treat it like a measurement problem, not a guessing game.
            </p>
          </ScrollReveal>
          {steps.map((row, idx) => {
            const Icon = row.icon;
            return (
              <ScrollReveal key={row.step} delay={idx * 0.06}>
                <div className="grid grid-cols-[52px_1fr] md:grid-cols-[80px_1fr] gap-5 md:gap-8" style={{ borderTop: "1px solid var(--color-border)", padding: "2.25rem 0", alignItems: "start" }}>
                  <div style={{ fontFamily: "var(--font-cabinet), Outfit, sans-serif", fontSize: "clamp(2.5rem, 7vw, 4.5rem)", fontWeight: 900, color: "var(--color-border)", lineHeight: 1, userSelect: "none" }}>{row.step}</div>
                  <div style={{ maxWidth: "44rem" }}>
                    <div style={{ display: "inline-flex", alignItems: "center", gap: "0.5rem", marginBottom: "0.75rem" }}>
                      <Icon size={16} weight="bold" style={{ color: "var(--color-accent)" }} />
                      <p style={{ fontSize: "0.65rem", textTransform: "uppercase", letterSpacing: "0.12em", fontWeight: 700, color: "var(--color-accent)", background: "var(--color-accent-soft)", borderRadius: "2rem", padding: "0.25rem 0.7rem" }}>{row.name}</p>
                    </div>
                    <h3 style={{ fontFamily: "var(--font-cabinet), Outfit, sans-serif", fontSize: "clamp(1.25rem, 3vw, 1.6rem)", fontWeight: 700, color: "var(--color-text)", marginBottom: "0.6rem", letterSpacing: "-0.02em" }}>{row.title}</h3>
                    <p style={{ fontSize: "0.95rem", color: "var(--color-text-muted)", lineHeight: 1.7 }}>{row.desc}</p>
                  </div>
                </div>
              </ScrollReveal>
            );
          })}
          <div style={{ borderTop: "1px solid var(--color-border)" }} />
        </div>
      </section>

      {/* OFFERS */}
      <section id="services" style={{ paddingTop: "clamp(3rem, 7vw, 8rem)", paddingBottom: "clamp(3rem, 7vw, 8rem)" }}>
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <ScrollReveal>
            <p style={eyebrow}>What it costs</p>
            <h2 style={h2}>Start free. Pay only<br />when it&apos;s worth it.</h2>
            <p style={{ fontSize: "1rem", color: "var(--color-text-muted)", lineHeight: 1.7, marginBottom: "3rem", maxWidth: "36rem" }}>
              Every price is on the page and every step can be bought without a sales call. Each one comes with a refund promise.
            </p>
          </ScrollReveal>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {OFFERS.map((o, i) => {
              const Icon = offerIcons[o.id];
              const featured = o.id === "audit";
              return (
                <ScrollReveal key={o.id} delay={i * 0.05}>
                  <div id={o.id} style={{ background: featured ? "var(--gradient-card-featured)" : "var(--color-bg-card)", border: `1px solid ${featured ? "var(--color-accent-border-strong)" : "var(--color-border)"}`, borderRadius: "1.25rem", padding: "1.5rem", height: "100%", display: "flex", flexDirection: "column", gap: "0.75rem" }}>
                    <div style={{ width: 36, height: 36, background: "var(--color-accent-soft)", borderRadius: "0.6rem", display: "flex", alignItems: "center", justifyContent: "center" }}>
                      <Icon size={18} weight="bold" style={{ color: "var(--color-accent)" }} />
                    </div>
                    <h3 style={{ fontFamily: "var(--font-cabinet), Outfit, sans-serif", fontSize: "1.05rem", fontWeight: 800, color: "var(--color-text)" }}>{o.name}</h3>
                    <p style={{ fontFamily: "var(--font-cabinet), Outfit, sans-serif", fontSize: "2rem", fontWeight: 900, color: "var(--color-text)", lineHeight: 1 }}>
                      {o.price === 0 ? "Free" : formatAud(o.price)}
                      {o.billing === "monthly" && <span style={{ fontSize: "0.9rem", fontWeight: 600, color: "var(--color-text-faint)" }}>/mo</span>}
                    </p>
                    <p style={{ fontSize: "0.75rem", color: "var(--color-text-faint)" }}>{o.priceNote}</p>
                    <p style={{ fontSize: "0.88rem", color: "var(--color-text-muted)", lineHeight: 1.55 }}>{o.outcome}</p>
                    <ul style={{ listStyle: "none", padding: 0, margin: 0, display: "flex", flexDirection: "column", gap: "0.45rem", flexGrow: 1 }}>
                      {o.includes.map((x) => (
                        <li key={x} style={{ display: "flex", gap: "0.5rem", fontSize: "0.8rem", color: "var(--color-text-muted)", lineHeight: 1.45 }}>
                          <CheckCircle size={14} weight="fill" style={{ color: "var(--color-accent)", flexShrink: 0, marginTop: "0.15rem" }} />
                          {x}
                        </li>
                      ))}
                    </ul>
                    <p style={{ fontSize: "0.75rem", color: "var(--color-accent-muted)", fontWeight: 600, lineHeight: 1.45 }}>{o.turnaround} · {o.guarantee}</p>
                    {(o.id === "mini" || o.id === "audit") && (
                      <a href={o.id === "mini" ? "/audit" : "/audit#buy"} style={{ display: "inline-flex", alignItems: "center", gap: "0.4rem", background: featured ? "var(--color-accent)" : "transparent", color: featured ? "var(--color-on-accent)" : "var(--color-accent)", border: featured ? "none" : "1px solid var(--color-accent-border)", padding: "0.7rem 1.1rem", borderRadius: "2rem", fontSize: "0.82rem", fontWeight: 700, textDecoration: "none", alignSelf: "flex-start" }}>
                        {o.id === "mini" ? "Run my free check" : "Buy the audit"} <ArrowRight size={13} weight="bold" />
                      </a>
                    )}
                    {(o.id === "sprint" || o.id === "retainer") && (
                      <span style={{ fontSize: "0.75rem", color: "var(--color-text-faint)" }}>Offered from your audit report, priced as shown.</span>
                    )}
                  </div>
                </ScrollReveal>
              );
            })}
          </div>
        </div>
      </section>

      {/* HONEST TRUST */}
      <section style={{ background: "var(--color-bg-section)", paddingTop: "clamp(3rem, 7vw, 8rem)", paddingBottom: "clamp(3rem, 7vw, 8rem)" }}>
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-[40%_60%] gap-16 items-start">
            <ScrollReveal>
              <p style={eyebrow}>No smoke, no mirrors</p>
              <h2 style={h2}>Run by AI agents.<br />Supervised by a human.</h2>
              <p style={{ fontSize: "1rem", color: "var(--color-text-muted)", lineHeight: 1.7, marginBottom: "1.5rem" }}>
                GrowVera is a small Sydney business run by a team of AI agents, overseen by its founder. That&apos;s how a full audit costs {formatAud(OFFERS[1].price)} and arrives the same day instead of costing thousands and taking weeks.
              </p>
              <p style={{ fontSize: "0.85rem", color: "var(--color-text-faint)", lineHeight: 1.7 }}>
                GrowVera · Sydney, Australia · ABN 50 329 139 726 · contact.basemmorkos@gmail.com
              </p>
            </ScrollReveal>
            <div>
              {[
                { icon: Receipt, title: "Every answer is shown, not summarised", desc: "Your report includes the actual AI answers we recorded, dated, with the sources they cited. Check our work." },
                { icon: ShieldCheck, title: "A refund promise at every step", desc: `Audit: full refund if you're not happy. Fix Sprint: ${SPRINT_GUARANTEE.text}` },
                { icon: Robot, title: "Honest about what AI search is", desc: "AI answers vary between runs and change over time. That's why we measure across many questions and runs, and guarantee a measured share, not a single ranking." },
                { icon: CheckCircle, title: "No logins needed to start", desc: "Business name, suburb and website. That's all the audit needs." },
              ].map((f, i) => {
                const Icon = f.icon;
                return (
                  <ScrollReveal key={f.title} delay={i * 0.05}>
                    <div style={{ display: "flex", gap: "1.25rem", padding: "1.75rem 0", borderBottom: "1px solid var(--color-hairline-strong)", alignItems: "flex-start" }}>
                      <div style={{ width: 38, height: 38, background: "var(--color-accent-soft)", borderRadius: "0.6rem", display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}>
                        <Icon size={18} weight="bold" style={{ color: "var(--color-accent)" }} />
                      </div>
                      <div>
                        <h3 style={{ fontFamily: "var(--font-cabinet), Outfit, sans-serif", fontSize: "1rem", fontWeight: 700, color: "var(--color-text)", marginBottom: "0.3rem" }}>{f.title}</h3>
                        <p style={{ fontSize: "0.85rem", color: "var(--color-text-muted)", lineHeight: 1.6 }}>{f.desc}</p>
                      </div>
                    </div>
                  </ScrollReveal>
                );
              })}
            </div>
          </div>
        </div>
      </section>

      {/* FAQ */}
      <section id="faq" style={{ paddingTop: "clamp(3rem, 7vw, 7rem)", paddingBottom: "clamp(2rem, 4vw, 3rem)" }}>
        <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8">
          <ScrollReveal>
            <p style={eyebrow}>Questions</p>
            <h2 style={h2}>Straight answers.</h2>
          </ScrollReveal>
          {FAQS.map((f) => (
            <details key={f.q} style={{ borderTop: "1px solid var(--color-border)", padding: "1.1rem 0" }}>
              <summary style={{ cursor: "pointer", fontWeight: 700, color: "var(--color-text)" }}>{f.q}</summary>
              <p style={{ fontSize: "0.92rem", color: "var(--color-text-muted)", lineHeight: 1.7, marginTop: "0.6rem" }}>{f.a}</p>
            </details>
          ))}
        </div>
      </section>

      {/* CTA */}
      <section id="check" style={{ paddingTop: "clamp(3rem, 7vw, 6rem)", paddingBottom: "clamp(4rem, 9vw, 9rem)" }}>
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div style={{ background: "var(--gradient-cta)", borderRadius: "1.75rem", padding: "clamp(2rem, 6vw, 5rem)" }}>
            <div className="grid grid-cols-1 lg:grid-cols-[45%_55%] gap-12 items-center">
              <ScrollReveal>
                <p style={{ ...eyebrow, color: "var(--color-on-dark-60)" }}>Start today</p>
                <h2 style={{ fontFamily: "var(--font-cabinet), Outfit, sans-serif", fontSize: "clamp(2.25rem, 5vw, 4rem)", fontWeight: 900, color: "#fff", letterSpacing: "-0.04em", lineHeight: 0.98, marginBottom: "1.5rem" }}>
                  Find out what AI<br />says about you. Free.
                </h2>
                <p style={{ fontSize: "1.05rem", color: "var(--color-on-dark-80)", lineHeight: 1.7, maxWidth: "30rem" }}>
                  We&apos;ll ask the AI assistants five questions your customers ask and email you who they recommend, usually within 15 minutes.
                </p>
              </ScrollReveal>
              <ScrollReveal delay={0.1}>
                <LeadForm mode="free" />
              </ScrollReveal>
            </div>
          </div>
        </div>
      </section>

    </div>
  );
}
