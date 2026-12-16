import type { CSSProperties } from "react";
import PlanCards, { RECOMMENDED_PLAN_ID } from "@/components/PlanCards";
import Breadcrumbs from "@/components/Breadcrumbs";
import { ArrowRight, Check, Minus } from "@phosphor-icons/react/dist/ssr";
import { PartnerBlock } from "@/components/proof/slots";
import Reveal from "@/components/motion/Reveal";
import {
  AD_SPEND_LINE,
  CONSENT_LINE,
  CUSTOM_BAND,
  FLAT_PRICE_LINE,
  FROM_LINE,
  NOT_FOR,
  GST_LINE,
  PAID_PLANS,
  PLAN_MATRIX,
  PRICING_DESCRIPTION,
  PRICING_FAQS,
  PRICING_PATH,
  PRICING_TITLE,
  getPlan,
  planCta,
  planPriceLabel,
  pricingStructuredData,
  MIN_TERM_LINE,
  NO_OUTCOME_LINE,
  TRIAL_LINE,
  TRIAL_NOT_PROMISE_LINE,
} from "@/lib/plans";
import { pageMetadata, SITE } from "@/lib/site";
import { Eyebrow, h1, h2, lead } from "@/components/home/ui";
import LoopVideo from "@/components/motion/LoopVideo";

export const metadata = pageMetadata({
  path: PRICING_PATH,
  title: PRICING_TITLE,
  description: PRICING_DESCRIPTION,
});

const free = getPlan("free");
const PLANS = [free, ...PAID_PLANS];
/** Column the table highlights: the plan the cards mark as recommended (Booked Plus). */
const HIGHLIGHT_COL = RECOMMENDED_PLAN_ID === null ? -1 : PLANS.findIndex((p) => p.id === RECOMMENDED_PLAN_ID);
/** The owner's offer sentence, as on the home page. Keep it word for word. */
const OFFER_LINE = "My offer: I'll get you 10 booked quote visits in 60 days, and you don't pay me a cent until we hit 10.";

const cell: CSSProperties = {
  padding: "0.75rem 0.9rem",
  borderBottom: "1px solid var(--color-border)",
  fontSize: "0.9rem",
  lineHeight: 1.45,
  textAlign: "center",
  verticalAlign: "middle",
  color: "var(--color-text)",
};

/** Words for the stacked (below 768px) view of the same rows. */
const VALUE_WORDS: Record<string, string> = { tick: "Included", dash: "Not included" };

function MatrixValue({ value }: { value: string }) {
  if (value === "tick")
    return (
      <>
        <Check size={18} weight="bold" aria-hidden="true" style={{ color: "var(--color-accent)", display: "inline-block", verticalAlign: "middle" }} />
        <span className="sr-only">Included</span>
      </>
    );
  if (value === "dash")
    return (
      <>
        <Minus size={16} aria-hidden="true" style={{ color: "var(--color-text-faint)", display: "inline-block", verticalAlign: "middle" }} />
        <span className="sr-only">Not included</span>
      </>
    );
  return <span style={{ fontWeight: 600 }}>{value}</span>;
}

export default function PricingPage() {
  const jsonLd = pricingStructuredData();

  return (
    <div style={{ background: "var(--color-bg)" }}>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />

      {/* 1. Hero + start-free strip share the page container, so their left edge matches the cards. */}
      <section style={{ paddingTop: "clamp(6.5rem, 12vw, 9rem)", paddingBottom: "clamp(2rem, 4vw, 2.75rem)" }}>
        <div className="gv-container">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-10 items-end">
            <div className="lg:col-span-7">
              <Breadcrumbs items={[{ name: "Home", href: "/" }, { name: PRICING_TITLE }]} />
              <Eyebrow>Pricing</Eyebrow>
              <h1 style={{ ...h1, marginTop: "0.85rem" }}>Three monthly packages, one free trial.</h1>
              <p style={{ ...lead, maxWidth: "38rem", margin: "1.1rem 0 0" }}>
                Start with the free Scorecard. Then try for 10 booked quote visits, with nothing paid for our work until they are counted. After that, pick one of three monthly packages. Paid work starts after a call with Basem.
              </p>
              <p style={{ fontSize: "0.92rem", color: "var(--color-text-muted)", lineHeight: 1.6, maxWidth: "38rem", margin: "0.6rem 0 0" }}>{`${GST_LINE} GrowVera is a Sydney-based service for Australian solar, battery and HVAC installers.`}</p>
            </div>
            <div className="lg:col-span-5">
              {/* The cast stands on the free offer, as on the home hero. Decorative. */}
              <LoopVideo name="cast" ratio="8 / 3" className="gv-loop-band hidden sm:block" style={{ width: "78%", marginInline: "auto", marginBottom: "-0.9rem", position: "relative", zIndex: 1 }} />
              <div
                aria-label="Start free"
                role="region"
                style={{ background: "var(--color-bg-section)", border: "1px solid var(--color-border-strong)", borderRadius: "var(--radius-1)", padding: "1.25rem 1.4rem", display: "grid", gap: "0.9rem" }}
              >
                <p style={{ margin: 0, fontSize: "1rem", color: "var(--color-text)", lineHeight: 1.5 }}>
                  <b style={{ fontWeight: 700 }}>Start free:</b> {free.name}, {planPriceLabel(free)}
                </p>
                <div className="flex flex-wrap items-center" style={{ gap: "0.75rem 1.25rem" }}>
                  <a href="/audit#check" className="gv-btn">
                    Get my free Scorecard <ArrowRight size={15} weight="bold" aria-hidden="true" />
                  </a>
                  <a href={SITE.bookPath} className="gv-link">Talk to Basem</a>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 1a. The entry line: the free 10-visit trial, above the packages. Not a plan. */}
      <section id="trial" aria-labelledby="trial-title" style={{ paddingBottom: "clamp(2rem, 4vw, 2.75rem)", scrollMarginTop: "5.5rem" }}>
        <div className="gv-container">
          <div data-trial-line="" style={{ border: "1px solid var(--color-border-strong)", borderRadius: "var(--radius-1)", padding: "clamp(1.25rem, 2.5vw, 1.6rem)", background: "var(--color-bg-section)", display: "grid", gap: "0.5rem", maxWidth: "50rem" }}>
            <h2 id="trial-title" style={{ margin: 0, fontFamily: "var(--font-display)", fontSize: "1.3rem", fontWeight: 700, color: "var(--color-text)" }}>Free until 10 booked quote visits are counted</h2>
            <p style={{ margin: 0, fontSize: "1rem", color: "var(--color-text)", lineHeight: 1.55 }}>{OFFER_LINE}</p>
            <p style={{ margin: 0, fontSize: "0.95rem", color: "var(--color-text-body)", lineHeight: 1.55 }}>{`${TRIAL_LINE} ${TRIAL_NOT_PROMISE_LINE}`}</p>
          </div>
        </div>
      </section>

      {/* 2. Plan cards */}
      <section id="plans" aria-labelledby="plans-title" style={{ paddingBottom: "clamp(3rem, 6vw, 4.5rem)", scrollMarginTop: "5.5rem" }}>
        <div className="gv-container">
          {/* Screen-reader heading so the plan names (h3) sit under an h2, not straight under the h1. */}
          <h2 id="plans-title" className="sr-only">Monthly packages</h2>
          <PlanCards />
        </div>
      </section>

      {/* 2a. The Custom band for several regions or brands (owner decision D4, 15 Dec 2026), as one slim strip. */}
      <section id="size" aria-labelledby="size-title" style={{ paddingBottom: "clamp(3rem, 6vw, 4.5rem)", scrollMarginTop: "5.5rem" }}>
        <div className="gv-container">
          <div data-custom-band="" className="grid grid-cols-1 md:grid-cols-12 gap-4 md:gap-8 items-center" style={{ border: "1px solid var(--color-border-strong)", borderRadius: "var(--radius-1)", padding: "clamp(1.25rem, 2.5vw, 1.6rem)", background: "var(--color-bg-card)" }}>
            <div className="md:col-span-8" style={{ display: "grid", gap: "0.4rem" }}>
              <h2 id="size-title" style={{ margin: 0, fontFamily: "var(--font-display)", fontSize: "1.3rem", fontWeight: 700, color: "var(--color-text)" }}>
                {CUSTOM_BAND.name}: {CUSTOM_BAND.fit.charAt(0).toLowerCase() + CUSTOM_BAND.fit.slice(1)}
              </h2>
              <p className="tnum" style={{ margin: 0, fontWeight: 600, color: "var(--color-text)" }}>{CUSTOM_BAND.price}</p>
              <p style={{ margin: 0, fontSize: "0.92rem", color: "var(--color-text-body)", lineHeight: 1.55 }}>{CUSTOM_BAND.who} {CUSTOM_BAND.raises}</p>
            </div>
            <div className="md:col-span-4">
              <a href={SITE.bookPath} className="gv-btn gv-btn--ghost gv-btn--block">Book a Custom call <ArrowRight size={15} weight="bold" aria-hidden="true" /></a>
            </div>
          </div>
        </div>
      </section>

      {/* 2b. What the plans leave with you, and what they cost in practice */}
      <section aria-labelledby="fine-print-title" style={{ paddingBottom: "clamp(3rem, 6vw, 4.5rem)" }}>
        <div className="gv-container">
          <Eyebrow>The fine print</Eyebrow>
          <h2 id="fine-print-title" style={{ ...h2, marginTop: "0.75rem" }}>What you own and what it costs</h2>
          <div style={{ display: "grid", gap: "0.9rem", maxWidth: "44rem", marginTop: "1.25rem" }}>
            <p style={{ margin: 0, fontSize: "0.98rem", color: "var(--color-text-muted)", lineHeight: 1.6 }}>{`${MIN_TERM_LINE} ${NO_OUTCOME_LINE}`}</p>
            <p style={{ margin: 0, fontSize: "0.98rem", color: "var(--color-text-muted)", lineHeight: 1.6 }}>{`${FLAT_PRICE_LINE} ${AD_SPEND_LINE}`}</p>
            <p style={{ margin: 0, fontSize: "0.98rem", color: "var(--color-text-muted)", lineHeight: 1.6 }}>{`${FROM_LINE} ${CONSENT_LINE}`}</p>
            <div>
              <h3 style={{ margin: "0.5rem 0 0.4rem", fontSize: "1rem", fontWeight: 700, color: "var(--color-text)" }}>Who this is not for</h3>
              <ul style={{ margin: 0, paddingLeft: "1.2rem", display: "grid", gap: "0.3rem", fontSize: "0.98rem", color: "var(--color-text-muted)", lineHeight: 1.6 }}>
                {NOT_FOR.map((item) => (
                  <li key={item}>{item}</li>
                ))}
              </ul>
            </div>
            <p style={{ margin: 0, fontSize: "0.98rem", color: "var(--color-text-muted)", lineHeight: 1.6 }}>See <a href="/how-we-check" className="gv-link">what the Scorecard checks</a> before you decide.</p>
          </div>
        </div>
      </section>

      <PartnerBlock />

      {/* 3. Comparison: a grouped table from 768px, stacked cards below it. Never both. */}
      <section id="compare" className="gv-section" style={{ borderTop: "1px solid var(--color-border)", scrollMarginTop: "5.5rem" }}>
        <div className="gv-container">
          <Reveal>
            <Eyebrow>Side by side</Eyebrow>
            <h2 style={{ ...h2, marginTop: "0.75rem" }}>Compare the packages</h2>
            <p style={{ fontSize: "0.98rem", color: "var(--color-text-muted)", lineHeight: 1.6, maxWidth: "40rem", margin: "0.7rem 0 2rem" }}>
              Only what differs is here. A dash means not included.
            </p>
          </Reveal>

          <div className="hidden md:block" style={{ border: "1px solid var(--color-border-strong)", borderRadius: "var(--radius-1)", background: "var(--color-bg-card)" }}>
            <table style={{ width: "100%", borderCollapse: "separate", borderSpacing: 0, tableLayout: "fixed" }}>
              <caption className="sr-only">What each plan covers, grouped by area. A dash means it is not included.</caption>
              <colgroup>
                <col style={{ width: "28%" }} />
                <col span={4} style={{ width: "18%" }} />
              </colgroup>
              <thead>
                <tr>
                  <th scope="col" style={{ ...cell, textAlign: "left", position: "sticky", top: "4.25rem", zIndex: 2, background: "var(--color-bg-card)", borderTopLeftRadius: "var(--radius-1)" }}>
                    <span className="sr-only">Item</span>
                  </th>
                  {PLANS.map((p, i) => {
                    const hl = i === HIGHLIGHT_COL;
                    return (
                      <th
                        key={p.id}
                        scope="col"
                        data-plan-col={p.id}
                        style={{ ...cell, verticalAlign: "bottom", position: "sticky", top: "4.25rem", zIndex: 2, background: hl ? "var(--color-accent-card)" : "var(--color-bg-card)", borderTopRightRadius: i === PLANS.length - 1 ? "var(--radius-1)" : undefined }}
                      >
                        {hl ? <span style={{ display: "block", fontSize: "0.72rem", fontWeight: 600, color: "var(--color-accent)", marginBottom: "0.2rem" }}>Recommended</span> : null}
                        <span style={{ display: "block", fontFamily: "var(--font-display)", fontSize: "1.05rem", fontWeight: 700, color: "var(--color-text)" }}>{p.short}</span>
                        <span className="tnum" style={{ display: "block", fontSize: "0.82rem", fontWeight: 600, color: "var(--color-text-muted)", marginTop: "0.15rem" }}>{planPriceLabel(p)}</span>
                      </th>
                    );
                  })}
                </tr>
              </thead>
              {PLAN_MATRIX.map((group) => (
                <tbody key={group.title}>
                  <tr>
                    <th scope="rowgroup" colSpan={5} style={{ ...cell, textAlign: "left", background: "var(--color-bg-section)", fontFamily: "var(--font-display)", fontSize: "0.95rem", fontWeight: 700, color: "var(--color-text)", paddingTop: "0.85rem" }}>
                      {group.title}
                    </th>
                  </tr>
                  {group.rows.map((row) => (
                    <tr key={row.label}>
                      <th scope="row" style={{ ...cell, textAlign: "left", fontWeight: 500, color: "var(--color-text-body)" }}>{row.label}</th>
                      {row.values.map((value, i) => (
                        <td key={i} style={{ ...cell, background: i === HIGHLIGHT_COL ? "var(--color-accent-card)" : undefined }}>
                          <MatrixValue value={value} />
                        </td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              ))}
            </table>
          </div>

          <div className="grid gap-4 md:hidden">
            {PLANS.map((p, i) => {
              const cta = planCta(p);
              return (
                <article key={p.id} data-stacked-plan={p.id} style={{ background: "var(--color-bg-card)", border: i === HIGHLIGHT_COL ? "2px solid var(--color-accent)" : "1px solid var(--color-border-strong)", borderRadius: "var(--radius-1)", padding: "1.1rem 1.1rem 1rem" }}>
                  <h3 style={{ fontFamily: "var(--font-display)", fontSize: "1.15rem", fontWeight: 700, color: "var(--color-text)", margin: 0 }}>
                    {p.name} <span className="tnum" style={{ fontWeight: 600, color: "var(--color-text-muted)", fontSize: "0.9rem" }}>{planPriceLabel(p)}</span>
                  </h3>
                  <details className="gv-faq" style={{ marginTop: "0.75rem", borderTop: "1px solid var(--color-border)" }}>
                    <summary style={{ fontSize: "0.95rem" }}>How this plan compares</summary>
                    {PLAN_MATRIX.map((group) => (
                      <div key={group.title} style={{ marginTop: "0.85rem" }}>
                        <p style={{ margin: "0 0 0.2rem", fontSize: "0.78rem", fontWeight: 600, color: "var(--color-accent-deep)" }}>{group.title}</p>
                        <dl style={{ margin: 0 }}>
                          {group.rows.map((row) => {
                            const value = row.values[i];
                            return (
                              <div key={row.label} style={{ display: "flex", justifyContent: "space-between", gap: "1rem", borderTop: "1px solid var(--color-border)", padding: "0.5rem 0", fontSize: "0.88rem" }}>
                                <dt style={{ color: "var(--color-text-muted)", minWidth: 0 }}>{row.label}</dt>
                                <dd style={{ margin: 0, flexShrink: 0, maxWidth: "50%", textAlign: "right", fontWeight: 600, color: value === "dash" ? "var(--color-text-muted)" : "var(--color-text)" }}>{VALUE_WORDS[value] ?? value}</dd>
                              </div>
                            );
                          })}
                        </dl>
                      </div>
                    ))}
                  </details>
                  <a href={cta.href} className="gv-btn gv-btn--ghost gv-btn--block" style={{ marginTop: "1rem" }}>
                    {cta.label} <ArrowRight size={15} weight="bold" aria-hidden="true" />
                  </a>
                </article>
              );
            })}
          </div>
        </div>
      </section>

      {/* 4. FAQ */}
      <section className="gv-section" style={{ background: "var(--color-bg-section)" }}>
        <div className="gv-container grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-10">
          <div className="lg:col-span-4">
            <Eyebrow>Questions</Eyebrow>
            <h2 style={{ ...h2, marginTop: "0.75rem" }}>Pricing questions</h2>
            <p style={{ fontSize: "0.95rem", color: "var(--color-text-muted)", lineHeight: 1.6, marginTop: "0.7rem" }}>
              Haven&apos;t found it? Email{" "}
              <a href={`mailto:${SITE.email}`} className="gv-link">{SITE.email}</a>
            </p>
          </div>
          <div className="lg:col-span-8" style={{ borderTop: "1px solid var(--color-border-strong)" }}>
            {PRICING_FAQS.map((item) => (
              <details key={item.q} className="gv-faq">
                <summary>{item.q}</summary>
                <p>{item.a}</p>
              </details>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
