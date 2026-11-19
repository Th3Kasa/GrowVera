import PlanLink from "@/components/PlanLink";
import { GST_LINE, PUBLIC_PLANS, planPriceLabel, planPriceNote } from "@/lib/plans";
import { LEGAL_IDENTITY, SITE } from "@/lib/site";
import { freeCheckLine } from "@/lib/freeCheck";
import { TOP3_LIMITS, TOP3_NAME, TOP3_NO_RESULT, TOP3_TEST } from "@/lib/topThree";
import { CTA, CtaRow, List, Section, body, display, h2, h3, label, muted } from "./ui";

/**
 * Sections shared by the homepage and the 20 industry pages
 * (app/ai-visibility/for/[slug]). One copy of the method and the offer, so a
 * change to either lands on every page that shows it.
 */

const freePlan = PUBLIC_PLANS.find((p) => p.id === "free")!;
const top3Plan = PUBLIC_PLANS.find((p) => p.id === "top3")!;

/** Restraints. Not deliverables. */
export const WONT = [
  "No link swaps or paid links.",
  "No fake or incentivised reviews.",
  "No photos presented as jobs that were not done.",
  "No promise that an assistant will put you in the top 3. You pay only once one does.",
] as const;

/**
 * How it works: the four steps in order, as a sticky index beside flat rows.
 * Step 4 (the result, then the invoice) is the one the offer turns on.
 */
export function HowItWorksSection({ ctaHref = "#check" }: { paidAudit?: boolean; ctaHref?: string }) {
  const steps: { title: string; text: string; price?: string; items?: readonly string[] }[] = [
    { title: "Request a free check", text: `See where you stand today. Send your business name, trade and suburb. No logins. ${freeCheckLine()}` },
    {
      title: "Agree the target in writing",
      price: "Nothing to pay yet",
      text: `Before any work starts, we agree with you in writing which customer-style questions count, which AI assistants count, the price and the period. ${SITE.founderFirstName} sets the price for your business.`,
    },
    {
      title: "We do the work",
      text: "We work on the public information AI assistants draw on for your business: your website, listings and profiles.",
      items: ["Nothing is published for your business until you approve the exact wording in writing", "No paid links, link swaps or fake reviews"],
    },
    { title: "Top 3, then the invoice", text: `When a dated screenshot shows you in the first 3 businesses named, we send it to you with the invoice. ${TOP3_NO_RESULT}` },
  ];
  return (
    <Section id="how-it-works" labelledBy="how-title" width="wide">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-6">
        <div className="lg:col-span-4">
          <div className="lg:sticky" style={{ top: "6rem" }}>
            <h2 id="how-title" style={h2}>How it works, in four steps</h2>
            <p style={muted}>Start free. Pay only once you&apos;re in the top 3. Nothing is sold from this website.</p>
            <ol aria-hidden="true" className="hidden lg:grid" style={{ listStyle: "none", padding: 0, margin: "var(--space-3) 0 0", gap: "0.4rem" }}>
              {steps.map((s, i) => (
                <li key={s.title} style={{ display: "flex", gap: "0.75rem", fontSize: "0.95rem", color: i === 3 ? "var(--color-text)" : "var(--color-text-muted)", fontWeight: i === 3 ? 700 : 500 }}>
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
            <li key={step.title} style={{ display: "grid", gridTemplateColumns: "2.75rem 1fr", gap: "0 1rem", padding: i === 3 ? "var(--space-4) 0" : "var(--space-3) 0", borderTop: "1px solid var(--color-border-strong)" }}>
              <span aria-hidden="true" style={{ fontFamily: display, fontWeight: 700, fontSize: "var(--step-3)", color: "var(--color-text-muted)", fontVariantNumeric: "tabular-nums", lineHeight: 1.3 }}>
                {String(i + 1).padStart(2, "0")}
              </span>
              <div>
                <h3 style={i === 3 ? { ...h3, fontSize: "var(--step-4)", fontWeight: 700 } : h3}>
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

/** Risk reversal: only what the Terms and lib/topThree.ts already commit to. */
function riskItems(healthText?: string) {
  return [
    { title: "Nothing to pay until you're in the top 3", text: `You pay the agreed price once a dated screenshot shows you there. ${TOP3_NO_RESULT}`, link: { href: "/terms", label: "Read the Terms" } },
    { title: "Nothing published without your written OK", text: "We publish nothing on your website, listings or profiles until you approve the exact wording in writing." },
    { title: "No lock-in, no exit fee", text: "Top 3 Work is agreed in writing, with no lock-in and no exit fee." },
    healthText
      ? { title: "Your advertising rules, checked first", text: healthText }
      : { title: `You deal with ${SITE.founderFirstName}`, text: `${LEGAL_IDENTITY.tradingName}, ABN ${LEGAL_IDENTITY.abn}, is a sole trader. You talk to ${SITE.founderFirstName}, the founder.` },
  ];
}

/**
 * The offer stack: Top 3 Work as the featured card with how it is arranged and
 * what counts, the free check beside it, then the four risk-reversal facts.
 */
export function OfferSection({ healthText }: { paidAudit?: boolean; healthText?: string }) {
  return (
    <Section id="plans" labelledBy="plans-title" tint width="wide">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-12" style={{ marginBottom: "var(--space-3)" }}>
          <h2 id="plans-title" style={h2}>What it costs, and when you pay</h2>
          <p style={muted}>Nothing upfront. Nothing is sold from this website: {TOP3_NAME} is agreed with a person, in writing.</p>
        </div>

        <article className="gv-e2 lg:col-span-7" style={{ padding: "clamp(1.5rem, 3vw, 2.25rem)", display: "flex", flexDirection: "column" }}>
          <h3 style={{ ...h3, fontSize: "var(--step-4)", fontWeight: 700 }}>{top3Plan.name}</h3>
          <p style={{ display: "flex", alignItems: "baseline", flexWrap: "wrap", gap: "0.5rem", margin: "0.4rem 0 var(--space-2)" }}>
            <span style={{ fontFamily: display, fontSize: "var(--step-6)", fontWeight: 800, letterSpacing: "-0.025em", lineHeight: 1, color: "var(--color-text)" }}>{planPriceLabel(top3Plan)}</span>
            <span style={{ ...label, fontSize: "var(--step-2)" }}>{planPriceNote(top3Plan)}</span>
          </p>
          <p style={{ ...body, color: "var(--color-text)", marginBottom: "var(--space-3)" }}>{top3Plan.summary}</p>
          <List items={top3Plan.how} />
          <p style={{ ...body, fontSize: "0.92rem", marginTop: "var(--space-3)" }}>
            <strong style={{ color: "var(--color-text)" }}>What counts: </strong>
            {TOP3_TEST} {TOP3_LIMITS}
          </p>
          <div style={{ marginTop: "auto", paddingTop: "var(--space-4)" }}>
            <PlanLink plan={top3Plan} className="gv-btn" />
          </div>
        </article>

        <div className="lg:col-span-5" style={{ display: "grid", gap: "var(--space-2)", alignContent: "start" }}>
          <article className="gv-e1" style={{ padding: "clamp(1.25rem, 3vw, 1.6rem)" }}>
            <div style={{ display: "flex", flexWrap: "wrap", alignItems: "baseline", justifyContent: "space-between", gap: "0.25rem 1rem" }}>
              <h3 style={h3}>{freePlan.name}</h3>
              <p style={{ fontFamily: display, fontWeight: 700, fontSize: "var(--step-3)", margin: 0 }}>
                {planPriceLabel(freePlan)} <span style={{ ...label, fontFamily: "inherit" }}>{planPriceNote(freePlan)}</span>
              </p>
            </div>
            <p style={{ ...body, margin: "0.4rem 0 var(--space-2)" }}>{freePlan.summary}</p>
            <PlanLink plan={freePlan} className="gv-btn gv-btn--ghost gv-btn--sm" />
          </article>
          <p style={{ ...body, fontSize: "0.92rem" }}>{GST_LINE}</p>
          <p style={{ ...body, fontSize: "0.92rem" }}>
            <a href="/pricing" className="gv-link">See pricing in detail</a>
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
