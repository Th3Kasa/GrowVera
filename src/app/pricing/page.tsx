import type { CSSProperties } from "react";
import PlanCards from "@/components/PlanCards";
import Breadcrumbs from "@/components/Breadcrumbs";
import { ArrowRight, Check, Minus } from "@phosphor-icons/react/dist/ssr";
import { PartnerBlock } from "@/components/proof/slots";
import Reveal from "@/components/motion/Reveal";
import {
  AD_SPEND_LINE,
  CONSENT_LINE,
  CUSTOM_BAND,
  DOLLAR_EXAMPLE_LINE,
  FLAT_PRICE_LINE,
  FROM_LINE,
  NOT_FOR_REASONS,
  EXAMPLE_LABEL,
  HANDOVER_WE_DO,
  TEXT_BACK_CHECKED_LINE,
  workedExample,
  planPriceFrom,
  sizeBands,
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
  TOOLS_LINE,
} from "@/lib/plans";
import { pageMetadata, SITE } from "@/lib/site";
import { formatAud } from "@/lib/tiers";
import { Eyebrow, h1, h2, lead } from "@/components/home/ui";
import LoopVideo from "@/components/motion/LoopVideo";

export const metadata = pageMetadata({
  path: PRICING_PATH,
  title: PRICING_TITLE,
  description: PRICING_DESCRIPTION,
});

const free = getPlan("free");
const example = workedExample();
const PRICE = formatAud(example.price);
const JOB = formatAud(example.jobValue);
const PLANS = [free, ...PAID_PLANS];
/** Column the table highlights: the same plan the cards mark as the recommended first step. */
const HIGHLIGHT_COL = 1;

const cell: CSSProperties = {
  padding: "0.75rem 0.9rem",
  borderBottom: "1px solid var(--color-border)",
  fontSize: "0.9rem",
  lineHeight: 1.45,
  textAlign: "center",
  verticalAlign: "middle",
  color: "var(--color-text)",
};

const wcell: CSSProperties = { padding: "0.6rem 0.5rem", border: "1px solid var(--color-border)", fontSize: "0.85rem", lineHeight: 1.4, textAlign: "center", verticalAlign: "middle", color: "var(--color-text)" };
const wrow: CSSProperties = { ...wcell, textAlign: "left", fontWeight: 600 };
const wnote: CSSProperties = { fontWeight: 400, color: "var(--color-text-muted)" };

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
              <h1 style={{ ...h1, marginTop: "0.85rem" }}>Installer marketing pricing, with a quiet month shown</h1>
              <p style={{ ...lead, maxWidth: "38rem", margin: "1.1rem 0 0" }}>
                Every installer marketing price is on this page, with a typical month and a quiet one. Start with the free Scorecard. Paid work comes after a call with Basem.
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


      {/* 1a. Handover: what we do, and what stays with you. Built early so it sits inside the first two screens at 390. */}
      <section id="handover" data-handover="" aria-labelledby="handover-title" style={{ paddingBottom: "clamp(2rem, 4vw, 3rem)", scrollMarginTop: "5.5rem" }}>
        <div className="gv-container">
          <h2 id="handover-title" style={{ ...h2, marginBottom: "1rem" }}>Where our work stops and yours starts</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div style={{ border: "1px solid var(--color-border-strong)", borderRadius: "var(--radius-1)", background: "var(--color-bg-card)", padding: "1.1rem 1.2rem" }}>
              <h3 style={{ margin: "0 0 0.6rem", fontFamily: "var(--font-display)", fontSize: "1.15rem", fontWeight: 700, color: "var(--color-text)" }}>We do</h3>
              <ul style={{ listStyle: "none", margin: 0, padding: 0, display: "grid", gap: "0.55rem" }}>
                {HANDOVER_WE_DO.map((item) => (
                  <li key={item} style={{ display: "grid", gridTemplateColumns: "1.15rem 1fr", gap: "0.55rem", alignItems: "start", fontSize: "0.95rem", color: "var(--color-text)", lineHeight: 1.45 }}>
                    <Check size={16} weight="bold" aria-hidden="true" style={{ color: "var(--color-accent-deep)", marginTop: "0.15rem" }} />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>
            <div style={{ border: "1px solid var(--color-border-strong)", borderRadius: "var(--radius-1)", background: "var(--color-bg-card)", padding: "1.1rem 1.2rem" }}>
              <h3 style={{ margin: "0 0 0.6rem", fontFamily: "var(--font-display)", fontSize: "1.15rem", fontWeight: 700, color: "var(--color-text)" }}>You still own</h3>
              {/* TODO(legal L1): the ownership list for this side is legal wording. Only today's approved line is shown until it is written. */}
              <p style={{ margin: 0, fontSize: "0.95rem", color: "var(--color-text)", lineHeight: 1.5 }}>{TOOLS_LINE}</p>
              <p style={{ margin: "0.5rem 0 0", fontSize: "0.85rem", color: "var(--color-text-muted)", lineHeight: 1.45 }}>{TEXT_BACK_CHECKED_LINE}</p>
            </div>
          </div>
        </div>
      </section>

      {/* 1b. Worked month: illustrative, every figure from plans.ts and tiers.ts. */}
      <section id="worked-example" data-worked-example="" aria-labelledby="worked-title" style={{ paddingBottom: "clamp(2.5rem, 5vw, 3.5rem)", scrollMarginTop: "5.5rem" }}>
        <div className="gv-container">
          <h2 id="worked-title" style={{ ...h2, marginBottom: "0.5rem" }}>What installer marketing pricing looks like in a month</h2>
          <p style={{ margin: "0 0 1rem", fontSize: "0.95rem", color: "var(--color-text-muted)", lineHeight: 1.55, maxWidth: "40rem" }}>
            <b style={{ color: "var(--color-text)" }}>{EXAMPLE_LABEL}.</b> The inputs are round and made up, and this is not a forecast. {example.plan.name} is the plan shown.
          </p>
          {/* TODO(legal L2): no term labels in this table until the legal wording lands. */}
          <table style={{ width: "100%", borderCollapse: "collapse", tableLayout: "fixed", background: "var(--color-bg-card)", border: "1px solid var(--color-border-strong)" }}>
            <caption className="sr-only">An illustrative typical month and quiet month. Example inputs, not a forecast.</caption>
            <colgroup><col style={{ width: "34%" }} /><col style={{ width: "33%" }} /><col style={{ width: "33%" }} /></colgroup>
            <thead>
              <tr>
                <th scope="col" style={{ ...wcell, textAlign: "left" }}><span className="sr-only">Line</span></th>
                {example.months.map((m) => (
                  <th key={m.label} scope="col" style={{ ...wcell, fontFamily: "var(--font-display)", fontWeight: 700 }}>{m.label}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              <tr>
                <th scope="row" style={wrow}>Enquiries <span style={wnote}>(example input)</span></th>
                {example.months.map((m) => <td key={m.label} style={wcell}>{m.enquiries}</td>)}
              </tr>
              <tr>
                <th scope="row" style={wrow}>Jobs won <span style={wnote}>(example input)</span></th>
                {example.months.map((m) => <td key={m.label} style={wcell}>{m.jobsWon}</td>)}
              </tr>
              <tr>
                <th scope="row" style={wrow}>Average job value <span style={wnote}>(example input)</span></th>
                {example.months.map((m) => <td key={m.label} style={wcell}>{JOB}</td>)}
              </tr>
              <tr>
                <th scope="row" style={wrow}>Value of jobs won</th>
                {example.months.map((m) => <td key={m.label} className="tnum" style={wcell}>{m.jobsWon} x {JOB} = {formatAud(m.valueWon)}</td>)}
              </tr>
              <tr style={{ background: "var(--color-accent-card)" }}>
                <th scope="row" style={{ ...wrow, fontWeight: 700 }}>You pay GrowVera <span style={wnote}>({example.plan.name})</span></th>
                {example.months.map((m) => <td key={m.label} className="tnum" style={{ ...wcell, fontWeight: 700 }}>{planPriceFrom(example.plan)}, no GST added</td>)}
              </tr>
            </tbody>
          </table>
          <p style={{ margin: "0.8rem 0 0", fontSize: "0.92rem", color: "var(--color-text-muted)", lineHeight: 1.55, maxWidth: "40rem" }}>
            The plan price is flat, so a quiet month does not change it. Your own numbers will differ.
          </p>
        </div>
      </section>

      {/* 2. Plan cards */}
      <section id="plans" aria-labelledby="plans-title" style={{ paddingBottom: "clamp(3rem, 6vw, 4.5rem)", scrollMarginTop: "5.5rem" }}>
        <div className="gv-container">
          {/* Screen-reader heading so the plan names (h3) sit under an h2, not straight under the h1. */}
          <h2 id="plans-title" className="sr-only">Paid plans</h2>
          <PlanCards />
        </div>
      </section>

      {/* 2a. Pick by size, and the Custom band for several regions or brands (owner decision D4, 15 Dec 2026). */}
      <section id="size" aria-labelledby="size-title" style={{ paddingBottom: "clamp(3rem, 6vw, 4.5rem)", scrollMarginTop: "5.5rem" }}>
        <div className="gv-container grid grid-cols-1 lg:grid-cols-12 gap-8">
          <div className="lg:col-span-7">
            <Eyebrow>By size</Eyebrow>
            <h2 id="size-title" style={{ ...h2, marginTop: "0.75rem" }}>Pick the plan that fits your crews</h2>
            <p style={{ margin: "0.7rem 0 1.25rem", fontSize: "0.98rem", color: "var(--color-text-muted)", lineHeight: 1.6, maxWidth: "40rem" }}>Every plan covers solar, batteries and ducted air. What changes the price is written in your scope before you pay.</p>
            <dl style={{ margin: 0 }}>
              {sizeBands().map((band) => (
                <div key={band.size} style={{ display: "grid", gridTemplateColumns: "minmax(10rem, auto) 1fr", gap: "0.25rem 1.25rem", padding: "0.85rem 0", borderTop: "1px solid var(--color-border)" }}>
                  <dt style={{ fontWeight: 700, color: "var(--color-text)" }}>{band.size}</dt>
                  <dd style={{ margin: 0, color: "var(--color-text)" }}>
                    <b style={{ fontWeight: 600 }}>{band.plan}</b>, {band.price}
                  </dd>
                </div>
              ))}
            </dl>
          </div>
          <div className="lg:col-span-5">
            <div data-custom-band="" style={{ border: "1px solid var(--color-border-strong)", borderRadius: "var(--radius-1)", padding: "clamp(1.4rem, 2.5vw, 1.75rem)", background: "var(--color-bg-card)", display: "grid", gap: "0.7rem" }}>
              <h3 style={{ margin: 0, fontFamily: "var(--font-display)", fontSize: "1.45rem", fontWeight: 700, color: "var(--color-text)" }}>{CUSTOM_BAND.name}</h3>
              <p style={{ margin: 0, fontSize: "0.9rem", fontWeight: 600, color: "var(--color-accent-deep)" }}>{CUSTOM_BAND.fit}</p>
              <p className="tnum" style={{ margin: 0, fontWeight: 600, color: "var(--color-text)" }}>{CUSTOM_BAND.price}, no GST added</p>
              <p style={{ margin: 0, fontSize: "0.92rem", color: "var(--color-text-body)", lineHeight: 1.55 }}>{CUSTOM_BAND.who}</p>
              <p style={{ margin: 0, fontSize: "0.88rem", color: "var(--color-text-muted)", lineHeight: 1.5 }}>{CUSTOM_BAND.raises}</p>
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
            <p style={{ margin: 0, fontSize: "0.98rem", color: "var(--color-text-muted)", lineHeight: 1.6 }}>{`${FLAT_PRICE_LINE} ${AD_SPEND_LINE}`}</p>
            <p style={{ margin: 0, fontSize: "0.98rem", color: "var(--color-text-muted)", lineHeight: 1.6 }}>{`${FROM_LINE} ${CONSENT_LINE}`}</p>
            <p style={{ margin: 0, fontSize: "0.98rem", color: "var(--color-text-muted)", lineHeight: 1.6 }}>{DOLLAR_EXAMPLE_LINE}</p>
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
            <h2 style={{ ...h2, marginTop: "0.75rem" }}>Compare the plans</h2>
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
      {/* 5. Who this is probably not for, then the last call to action. */}
      <section id="not-for" data-not-for="" aria-labelledby="not-for-title" className="gv-section" style={{ borderTop: "1px solid var(--color-border)" }}>
        <div className="gv-container" style={{ maxWidth: "46rem" }}>
          <h2 id="not-for-title" style={{ ...h2, marginBottom: "1rem" }}>Who this is probably not for</h2>
          <ul style={{ margin: 0, padding: 0, listStyle: "none", display: "grid", gap: "0.9rem" }}>
            {NOT_FOR_REASONS.map(({ item, reason }) => (
              <li key={item} style={{ fontSize: "1rem", color: "var(--color-text)", lineHeight: 1.5 }}>
                <b style={{ fontWeight: 700 }}>{item}.</b> <span style={{ color: "var(--color-text-muted)" }}>{reason}</span>
              </li>
            ))}
          </ul>
          <div className="flex flex-wrap items-center" style={{ gap: "0.75rem 1.25rem", marginTop: "2rem" }}>
            <a href="/audit#check" className="gv-btn">
              Get my free Scorecard <ArrowRight size={15} weight="bold" aria-hidden="true" />
            </a>
            <a href={SITE.bookPath} className="gv-link">Talk to Basem</a>
          </div>
        </div>
      </section>
    </div>
  );
}
