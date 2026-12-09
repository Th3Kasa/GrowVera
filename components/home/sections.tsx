import PlanLink from "@/components/PlanLink";
import { GST_LINE, MIN_TERM_LINE, OVERHAUL_CREDIT_LINE, getPlan, planPriceLabel, planPriceLong, planPriceNote } from "@/lib/plans";
import { LEGAL_IDENTITY, SITE } from "@/lib/site";
import { freeCheckLine } from "@/lib/freeCheck";
import { CTA, CtaRow, List, Section, body, display, h2, h3, label, muted } from "./ui";

/**
 * Sections shared by the homepage and the industry pages
 * (app/ai-visibility/for/[slug]). One copy of the method and the offer, so a
 * change to either lands on every page that shows it.
 */

const freePlan = getPlan("free");
const overhaulPlan = getPlan("overhaul");
const capturePlan = getPlan("capture");
const pipelinePlan = getPlan("pipeline");

/** Restraints. Not deliverables. */
export const WONT = [
  "No fake or incentivised reviews.",
  "No link swaps or paid links.",
  "No photos presented as jobs that were not done.",
  "No promise of more enquiries, more installs or a place in any search or AI answer.",
] as const;

/** How it works: four steps, as a sticky index beside flat rows. Step 1 is expanded because it is free and first. */
export function HowItWorksSection({ ctaHref = "#check" }: { paidAudit?: boolean; ctaHref?: string }) {
  const steps = [
    {
      title: `The free ${freePlan.name}`,
      price: "A$0",
      text: `Send your business name and suburb. No logins. ${freeCheckLine()}`,
      items: freePlan.includes,
    },
    { title: `A call with ${SITE.founderFirstName}`, text: "Optional. We go through your Scorecard, and you tell us where your leads come from and how quotes are followed up today. The Scorecard can't see that part." },
    { title: `The ${overhaulPlan.name}, if you want it`, text: `${planPriceLong(overhaulPlan)}. One-off work on the problems your Scorecard found, with the work list agreed in writing before you pay. ${OVERHAUL_CREDIT_LINE}` },
    { title: "A monthly plan, only if it makes sense", text: `${capturePlan.name} is ${planPriceLong(capturePlan)} and ${pipelinePlan.name} is ${planPriceLong(pipelinePlan)}, each with a written scope. ${MIN_TERM_LINE}` },
  ];
  return (
    <Section id="how-it-works" labelledBy="how-title" width="wide">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-6">
        <div className="lg:col-span-4">
          <div className="lg:sticky" style={{ top: "6rem" }}>
            <h2 id="how-title" style={h2}>How it works, in four steps</h2>
            <p style={muted}>Start free. Every paid step starts with a call and a written scope. Nothing is sold from this website.</p>
            <ol aria-hidden="true" className="hidden lg:grid" style={{ listStyle: "none", padding: 0, margin: "var(--space-3) 0 0", gap: "0.4rem" }}>
              {steps.map((s, i) => (
                <li key={s.title} style={{ display: "flex", gap: "0.75rem", fontSize: "0.95rem", color: i === 0 ? "var(--color-text)" : "var(--color-text-muted)", fontWeight: i === 0 ? 700 : 500 }}>
                  <span style={{ fontVariantNumeric: "tabular-nums", width: "1.5rem" }}>{String(i + 1).padStart(2, "0")}</span>
                  {s.title}
                </li>
              ))}
            </ol>
            <CtaRow href={ctaHref} label={CTA.method} />
            <p style={{ ...body, marginTop: "var(--space-3)" }}>
              <a href="/how-we-check" className="gv-link">Read how the Scorecard works, with a worked example</a>
            </p>
          </div>
        </div>
        <ol className="lg:col-span-7 lg:col-start-6" style={{ listStyle: "none", padding: 0, margin: 0 }}>
          {steps.map((step, i) => (
            <li key={step.title} style={{ display: "grid", gridTemplateColumns: "2.75rem 1fr", gap: "0 1rem", padding: i === 0 ? "var(--space-4) 0" : "var(--space-3) 0", borderTop: "1px solid var(--color-border-strong)" }}>
              <span aria-hidden="true" style={{ fontFamily: display, fontWeight: 700, fontSize: "var(--step-3)", color: "var(--color-text-muted)", fontVariantNumeric: "tabular-nums", lineHeight: 1.3 }}>
                {String(i + 1).padStart(2, "0")}
              </span>
              <div>
                <h3 style={i === 0 ? { ...h3, fontSize: "var(--step-4)", fontWeight: 700 } : h3}>
                  <span className="sr-only">Step {i + 1}: </span>
                  {step.title}
                  {step.price ? <span style={{ display: "block", fontSize: "var(--step-3)", fontWeight: 600, color: "var(--color-accent-deep)", marginTop: "0.2rem" }}>{step.price}</span> : null}
                </h3>
                <p style={{ ...body, maxWidth: "36rem" }}>{step.text}</p>
                {step.items ? (
                  <div style={{ marginTop: "var(--space-2)" }}>
                    <List items={step.items} dense />
                  </div>
                ) : null}
              </div>
            </li>
          ))}
        </ol>
      </div>
    </Section>
  );
}

/** Risk reversal: only what the Terms and lib/plans.ts already commit to. */
function riskItems() {
  return [
    { title: "Nothing published without your written OK", text: "We publish nothing on your website, listings or profiles until you approve the exact wording in writing.", link: { href: "/terms", label: "Read the Terms" } },
    { title: "A written scope before you pay", text: "Every paid plan starts with a call and a written scope that says what we will do. You see it before any payment." },
    { title: `Overhaul credited if you continue`, text: OVERHAUL_CREDIT_LINE },
    { title: `You deal with ${SITE.founderFirstName}`, text: `${LEGAL_IDENTITY.tradingName}, ABN ${LEGAL_IDENTITY.abn}, is a sole trader. You talk to ${SITE.founderFirstName}, the founder.` },
  ];
}

/** The offer: Capture & Rank featured, the Overhaul and Full Pipeline beside it, then the risk-reversal facts. */
export function OfferSection(_props: { paidAudit?: boolean; healthText?: string } = {}) {
  return (
    <Section id="plans" labelledBy="plans-title" tint width="wide">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-12" style={{ marginBottom: "var(--space-3)" }}>
          <h2 id="plans-title" style={h2}>What it costs</h2>
          <p style={muted}>The Scorecard is free. Paid plans are arranged with a person after a call, with a written scope, and are not sold from this website.</p>
        </div>

        <article className="gv-e2 lg:col-span-7" style={{ padding: "clamp(1.5rem, 3vw, 2.25rem)", display: "flex", flexDirection: "column" }}>
          <h3 style={{ ...h3, fontSize: "var(--step-4)", fontWeight: 700 }}>{capturePlan.name}</h3>
          <p style={{ display: "flex", flexWrap: "wrap", alignItems: "baseline", gap: "0.5rem", margin: "0.4rem 0 var(--space-2)" }}>
            <span style={{ fontFamily: display, fontSize: "var(--step-6)", fontWeight: 800, letterSpacing: "-0.025em", lineHeight: 1, color: "var(--color-text)" }}>{planPriceLabel(capturePlan)}</span>
            <span style={{ ...label, fontSize: "var(--step-2)" }}>{planPriceNote(capturePlan)} · no GST added</span>
          </p>
          <p style={{ ...body, color: "var(--color-text)", marginBottom: "var(--space-3)" }}>{capturePlan.summary}</p>
          <List items={[...capturePlan.includes, MIN_TERM_LINE]} />
          <div style={{ marginTop: "auto", paddingTop: "var(--space-4)" }}>
            <PlanLink plan={capturePlan} className="gv-btn" />
          </div>
        </article>

        <div className="lg:col-span-5" style={{ display: "grid", gap: "var(--space-2)", alignContent: "start" }}>
          {[overhaulPlan, pipelinePlan].map((plan) => (
            <article key={plan.id} className="gv-e1" style={{ padding: "clamp(1.25rem, 3vw, 1.6rem)" }}>
              <div style={{ display: "flex", flexWrap: "wrap", alignItems: "baseline", justifyContent: "space-between", gap: "0.25rem 1rem" }}>
                <h3 style={h3}>{plan.name}</h3>
                <p style={{ fontFamily: display, fontWeight: 700, fontSize: "var(--step-3)", margin: 0 }}>
                  {planPriceLabel(plan)} <span style={{ ...label, fontFamily: "inherit" }}>{planPriceNote(plan)}</span>
                </p>
              </div>
              <p style={{ ...body, margin: "0.4rem 0 var(--space-2)" }}>{plan.summary}</p>
              <PlanLink plan={plan} className="gv-btn gv-btn--ghost gv-btn--sm" />
            </article>
          ))}
          <p style={{ ...body, fontSize: "0.92rem" }}>{GST_LINE}</p>
          <p style={{ ...body, fontSize: "0.92rem" }}>
            <a href="/pricing" className="gv-link">Compare all four in detail</a>
          </p>
        </div>

        <div className="lg:col-span-12" style={{ marginTop: "var(--space-4)" }}>
          <h3 style={{ ...h3, fontSize: "var(--step-4)", fontWeight: 700, marginBottom: "var(--space-2)" }}>What you are not risking</h3>
          <ul className="grid grid-cols-1 md:grid-cols-2" style={{ listStyle: "none", padding: 0, margin: 0, columnGap: "var(--space-4)" }}>
            {riskItems().map((item) => (
              <li key={item.title} style={{ padding: "var(--space-2) 0", borderTop: "1px solid var(--color-border-strong)" }}>
                <p style={{ fontWeight: 700, color: "var(--color-text)", margin: "0 0 0.25rem" }}>{item.title}</p>
                <p style={body}>{item.text}</p>
                {item.link ? (
                  <p style={{ marginTop: "0.4rem" }}>
                    <a href={item.link.href} className="gv-link" style={{ fontSize: "0.92rem" }}>{item.link.label}</a>
                  </p>
                ) : null}
              </li>
            ))}
          </ul>
          <p style={{ ...body, marginTop: "var(--space-3)" }}>
            <strong style={{ color: "var(--color-text)" }}>What we won&apos;t do: </strong>
            {WONT.join(" ")}
          </p>
        </div>
      </div>
    </Section>
  );
}
