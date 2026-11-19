import PlanLink from "@/components/PlanLink";
import { GST_LINE, PUBLIC_PLANS, planPriceLabel, planPriceNote } from "@/lib/plans";
import { LEGAL_IDENTITY, SITE } from "@/lib/site";
import { PLAN_AMOUNTS, formatAud, getOffer } from "@/lib/tiers";
import { freeCheckLine } from "@/lib/freeCheck";
import { CTA, CtaRow, List, Section, body, display, h2, h3, label, muted } from "./ui";

/**
 * Sections shared by the homepage and the 20 industry pages
 * (app/ai-visibility/for/[slug]). One copy of the method and the offer, so a
 * change to either lands on every page that shows it.
 */

const auditPlan = PUBLIC_PLANS.find((p) => p.id === "audit")!;
const freePlan = PUBLIC_PLANS.find((p) => p.id === "free")!;
const managedPlan = PUBLIC_PLANS.find((p) => p.id === "managed")!;
const auditPrice = formatAud(getOffer("audit")!.price);

/** Restraints. Not deliverables. */
export const WONT = [
  "No link swaps or paid links.",
  "No fake or incentivised reviews.",
  "No photos presented as jobs that were not done.",
  "No promise that an assistant will name you.",
] as const;

/**
 * How it works: the four steps in order, as a sticky index beside flat rows.
 * Step 2 (the audit) is the expanded one because it is what is bought.
 */
export function HowItWorksSection({ paidAudit = false, ctaHref = "#check" }: { paidAudit?: boolean; ctaHref?: string }) {
  const steps = [
    { title: "Request a free check", text: `Send your business name, trade and suburb. No logins. ${freeCheckLine()}` },
    {
      title: `The ${auditPlan.name}`,
      price: `${auditPrice} one-off`,
      text: `10 customer-style questions about your services and suburb, each asked by hand in 3 AI assistants, 3 times each: 90 recorded answers.${paidAudit ? "" : ` It is not sold from this website: talk to ${SITE.founderFirstName} to arrange it.`}`,
      items: auditPlan.includes,
    },
    { title: "Your results call", text: "The findings are presented on a short video call: whether you were named, who was named instead, what the answers get wrong, and what to fix first." },
    { title: "Managed, only if it makes sense", text: `Done-for-you work, by application after your results call. Scope and price are agreed in writing first. If you paid for the audit and join within ${PLAN_AMOUNTS.auditCreditDays} days, the ${auditPrice} comes off your first Managed month.` },
  ];
  return (
    <Section id="how-it-works" labelledBy="how-title" width="wide">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-6">
        <div className="lg:col-span-4">
          <div className="lg:sticky" style={{ top: "6rem" }}>
            <h2 id="how-title" style={h2}>How it works, in four steps</h2>
            <p style={muted}>Start free. Pay only if you want the audit. Nothing else is sold here.</p>
            <ol aria-hidden="true" className="hidden lg:grid" style={{ listStyle: "none", padding: 0, margin: "var(--space-3) 0 0", gap: "0.4rem" }}>
              {steps.map((s, i) => (
                <li key={s.title} style={{ display: "flex", gap: "0.75rem", fontSize: "0.95rem", color: i === 1 ? "var(--color-text)" : "var(--color-text-muted)", fontWeight: i === 1 ? 700 : 500 }}>
                  <span style={{ fontVariantNumeric: "tabular-nums", width: "1.5rem" }}>{String(i + 1).padStart(2, "0")}</span>
                  {s.title}
                </li>
              ))}
            </ol>
            <CtaRow href={ctaHref} label={CTA.method} />
            <p style={{ ...body, marginTop: "var(--space-3)" }}>
              <a href="/how-we-check" className="gv-link">Read how we check, with a worked example</a>
            </p>
          </div>
        </div>
        <ol className="lg:col-span-7 lg:col-start-6" style={{ listStyle: "none", padding: 0, margin: 0 }}>
          {steps.map((step, i) => (
            <li key={step.title} style={{ display: "grid", gridTemplateColumns: "2.75rem 1fr", gap: "0 1rem", padding: i === 1 ? "var(--space-4) 0" : "var(--space-3) 0", borderTop: "1px solid var(--color-border-strong)" }}>
              <span aria-hidden="true" style={{ fontFamily: display, fontWeight: 700, fontSize: "var(--step-3)", color: "var(--color-text-muted)", fontVariantNumeric: "tabular-nums", lineHeight: 1.3 }}>
                {String(i + 1).padStart(2, "0")}
              </span>
              <div>
                <h3 style={i === 1 ? { ...h3, fontSize: "var(--step-4)", fontWeight: 700 } : h3}>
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
function riskItems(healthText?: string) {
  return [
    { title: "Nothing published without your written OK", text: "We publish nothing on your website, listings or profiles until you approve the exact wording in writing.", link: { href: "/terms", label: "Read the Terms" } },
    { title: "No lock-in, no exit fee", text: "The audit is a one-off price with no subscription. A plan agreed in writing has no lock-in and no exit fee." },
    { title: `${auditPrice} credited if you continue`, text: `If you paid for the audit and join Managed within ${PLAN_AMOUNTS.auditCreditDays} days, the ${auditPrice} comes off your first Managed month.` },
    healthText
      ? { title: "Your advertising rules, checked first", text: healthText }
      : { title: `You deal with ${SITE.founderFirstName}`, text: `${LEGAL_IDENTITY.tradingName}, ABN ${LEGAL_IDENTITY.abn}, is a sole trader. You talk to ${SITE.founderFirstName}, the founder.` },
  ];
}

/**
 * The offer stack: the audit as the featured card with its deliverables, the
 * free request and Managed beside it, then the four risk-reversal facts.
 */
export function OfferSection({ paidAudit = false, healthText }: { paidAudit?: boolean; healthText?: string }) {
  return (
    <Section id="plans" labelledBy="plans-title" tint width="wide">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-12" style={{ marginBottom: "var(--space-3)" }}>
          <h2 id="plans-title" style={h2}>What it costs, and what you get</h2>
          <p style={muted}>{paidAudit ? "The free path is a request. Managed is not sold from this website." : "The free path is a request. The audit and Managed are arranged with a person, not sold from this website."}</p>
        </div>

        <article className="gv-e2 lg:col-span-7" style={{ padding: "clamp(1.5rem, 3vw, 2.25rem)", display: "flex", flexDirection: "column" }}>
          <h3 style={{ ...h3, fontSize: "var(--step-4)", fontWeight: 700 }}>{auditPlan.name}</h3>
          <p style={{ display: "flex", alignItems: "baseline", gap: "0.5rem", margin: "0.4rem 0 var(--space-2)" }}>
            <span style={{ fontFamily: display, fontSize: "var(--step-6)", fontWeight: 800, letterSpacing: "-0.025em", lineHeight: 1, color: "var(--color-text)" }}>{planPriceLabel(auditPlan)}</span>
            <span style={{ ...label, fontSize: "var(--step-2)" }}>{planPriceNote(auditPlan)} · no GST added</span>
          </p>
          <p style={{ ...body, color: "var(--color-text)", marginBottom: "var(--space-3)" }}>{auditPlan.summary}</p>
          <List items={[...auditPlan.includes, "Results presented on a short video call"]} />
          <div style={{ marginTop: "auto", paddingTop: "var(--space-4)" }}>
            <PlanLink plan={auditPlan} paidAudit={paidAudit} className="gv-btn" />
          </div>
        </article>

        <div className="lg:col-span-5" style={{ display: "grid", gap: "var(--space-2)", alignContent: "start" }}>
          {[freePlan, managedPlan].map((plan) => (
            <article key={plan.id} className="gv-e1" style={{ padding: "clamp(1.25rem, 3vw, 1.6rem)" }}>
              <div style={{ display: "flex", flexWrap: "wrap", alignItems: "baseline", justifyContent: "space-between", gap: "0.25rem 1rem" }}>
                <h3 style={h3}>{plan.name}</h3>
                <p style={{ fontFamily: display, fontWeight: 700, fontSize: "var(--step-3)", margin: 0 }}>
                  {planPriceLabel(plan)} <span style={{ ...label, fontFamily: "inherit" }}>{planPriceNote(plan)}</span>
                </p>
              </div>
              <p style={{ ...body, margin: "0.4rem 0 var(--space-2)" }}>{plan.summary}</p>
              <PlanLink plan={plan} paidAudit={paidAudit} className="gv-btn gv-btn--ghost gv-btn--sm" />
            </article>
          ))}
          <p style={{ ...body, fontSize: "0.92rem" }}>{GST_LINE}</p>
          <p style={{ ...body, fontSize: "0.92rem" }}>
            <a href="/pricing" className="gv-link">Compare the three in detail</a>
          </p>
        </div>

        <div className="lg:col-span-12" style={{ marginTop: "var(--space-4)" }}>
          <h3 style={{ ...h3, fontSize: "var(--step-4)", fontWeight: 700, marginBottom: "var(--space-2)" }}>What you are not risking</h3>
          <ul className="grid grid-cols-1 md:grid-cols-2" style={{ listStyle: "none", padding: 0, margin: 0, columnGap: "var(--space-4)" }}>
            {riskItems(healthText).map((item) => (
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
