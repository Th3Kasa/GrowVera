import type { CSSProperties, ReactNode } from "react";
import PlanCards from "@/components/PlanCards";
import { ArrowRight } from "@phosphor-icons/react/dist/ssr";
import { PartnerBlock } from "@/components/proof/slots";
import {
  GST_LINE,
  PAID_PLANS,
  PRICING_DESCRIPTION,
  PRICING_FAQS,
  PRICING_PATH,
  PRICING_TITLE,
  type PublicPlan,
  getPlan,
  planPriceLabel,
  planPriceLong,
  pricingStructuredData,
} from "@/lib/plans";
import { pageMetadata, SITE } from "@/lib/site";
import { PLAN_AMOUNTS } from "@/lib/tiers";
import { h1 } from "@/components/home/ui";

export const metadata = pageMetadata({
  path: PRICING_PATH,
  title: PRICING_TITLE,
  description: PRICING_DESCRIPTION,
});

const display = "var(--font-display), system-ui, sans-serif";

const free = getPlan("free");
const overhaul = getPlan("overhaul");
const capture = getPlan("capture");
const pipeline = getPlan("pipeline");

const h2: CSSProperties = {
  fontFamily: display,
  fontSize: "clamp(1.6rem, 3.5vw, 2.25rem)",
  fontWeight: 700,
  letterSpacing: "-0.03em",
  lineHeight: 1.1,
  color: "var(--color-text)",
};


const cell: CSSProperties = {
  padding: "0.7rem 0.85rem",
  borderBottom: "1px solid var(--color-border)",
  fontSize: "0.9rem",
  lineHeight: 1.45,
  textAlign: "center",
  verticalAlign: "middle",
  color: "var(--color-text)",
};

/** Tick for an included item. The icon is decorative; the text is for screen readers. */
function Tick({ label = "Included" }: { label?: string }) {
  return (
    <>
      <svg aria-hidden="true" focusable="false" width="20" height="20" viewBox="0 0 20 20" style={{ flexShrink: 0, display: "inline-block", verticalAlign: "middle" }}>
        <circle cx="10" cy="10" r="10" fill="var(--color-accent)" />
        <path d="M5.8 10.3l2.7 2.7 5.7-6" fill="none" stroke="#fff" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
      <span className="sr-only">{label}</span>
    </>
  );
}

function Dash() {
  return (
    <>
      <span aria-hidden="true" style={{ color: "var(--color-text-faint)" }}>—</span>
      <span className="sr-only">Not included</span>
    </>
  );
}

type Value = "tick" | "dash" | string;

interface Row {
  label: string;
  values: [Value, Value, Value, Value];
}

const MIN = `${PLAN_AMOUNTS.retainerMinMonths} months`;

/** Words for the stacked (below 768px) view of the same rows. */
const VALUE_WORDS: Record<string, string> = { tick: "Included", dash: "Not part of this plan" };

/** Billing facts only. What each paid plan covers is set out in its written scope. */
const GROUPS: { title: string; rows: Row[] }[] = [
  {
    title: "How you pay",
    rows: [
      { label: "Price", values: [planPriceLong(free), planPriceLong(overhaul), planPriceLong(capture), planPriceLong(pipeline)] },
      { label: "Minimum term", values: ["dash", "dash", MIN, MIN] },
      { label: "Exit fee", values: ["dash", "None", "None", "None"] },
      { label: "Overhaul price off your first month", values: ["dash", "dash", `Within ${PLAN_AMOUNTS.overhaulCreditDays} days`, `Within ${PLAN_AMOUNTS.overhaulCreditDays} days`] },
    ],
  },
  {
    title: "How it starts",
    rows: [
      { label: `Call with ${SITE.founderFirstName}`, values: ["Optional", "tick", "tick", "tick"] },
      { label: "Written scope before you pay", values: ["dash", "tick", "tick", "tick"] },
      { label: "Your written OK before anything is published", values: ["dash", "tick", "tick", "tick"] },
    ],
  },
];

function Cell({ value, highlight }: { value: Value; highlight?: boolean }): ReactNode {
  const style: CSSProperties = { ...cell, background: highlight ? "var(--color-accent-card)" : undefined };
  if (value === "tick") return <td style={style}><Tick /></td>;
  if (value === "dash") return <td style={style}><Dash /></td>;
  return <td style={{ ...style, fontWeight: 700 }}>{value}</td>;
}

function ColumnHead({ p, label, highlight }: { p: PublicPlan; label: string; highlight?: boolean }) {
  return (
    <th scope="col" style={{ ...cell, verticalAlign: "bottom", background: highlight ? "var(--color-accent-card)" : "var(--color-bg-card)", borderTopLeftRadius: highlight ? "0.75rem" : undefined, borderTopRightRadius: highlight ? "0.75rem" : undefined }}>
      <span style={{ display: "block", fontWeight: 800, color: "var(--color-text)" }}>{label}</span>
      <span style={{ display: "block", fontSize: "0.82rem", fontWeight: 600, color: "var(--color-text-muted)", marginTop: "0.15rem" }}>{planPriceLabel(p)}</span>
    </th>
  );
}

export default function PricingPage() {
  const jsonLd = pricingStructuredData();
  const plans = [free, ...PAID_PLANS];

  return (
    <div style={{ background: "var(--color-bg)" }}>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />

      {/* 1. Hero */}
      <section style={{ paddingTop: "clamp(6.5rem, 12vw, 9rem)", paddingBottom: "clamp(1.5rem, 4vw, 2.5rem)" }}>
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
          <h1 style={h1}>Clear pricing. Written scope before you pay.</h1>
          <p style={{ fontSize: "var(--step-3)", color: "var(--ink-700)", lineHeight: 1.5, maxWidth: "38rem", margin: "1.1rem 0 0" }}>
            Start with the free Scorecard. Every paid plan starts with a call and a written scope.
          </p>
          <p style={{ fontSize: "0.95rem", color: "var(--color-text-muted)", lineHeight: 1.6, maxWidth: "38rem", margin: "0.6rem 0 0" }}>{GST_LINE}</p>
        </div>
      </section>

      {/* 2. Free Scorecard entry row */}
      <section aria-label="Start free" style={{ paddingBottom: "clamp(1.5rem, 4vw, 2rem)" }}>
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
          <div style={{ background: "var(--color-bg-section)", border: "1px solid var(--color-border-strong)", borderRadius: "1rem", padding: "clamp(1rem, 3vw, 1.25rem) clamp(1.1rem, 3vw, 1.5rem)", display: "flex", flexWrap: "wrap", alignItems: "center", justifyContent: "space-between", gap: "1rem" }}>
            <p style={{ margin: 0, fontSize: "1rem", color: "var(--color-text)", lineHeight: 1.5 }}>
              <b style={{ fontWeight: 700 }}>Start free:</b> {free.name}, {planPriceLabel(free)}
            </p>
            <a href="/audit#check" className="gv-btn">
              Get my free Scorecard <ArrowRight size={15} weight="bold" aria-hidden="true" />
            </a>
          </div>
        </div>
      </section>

      {/* 3. Plan cards */}
      <section id="plans" aria-label="Paid plans" style={{ paddingBottom: "clamp(2.5rem, 6vw, 4rem)", scrollMarginTop: "5.5rem" }}>
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
          <PlanCards />
        </div>
      </section>

      <PartnerBlock />

      {/* 4. Comparison: a table from 768px, stacked cards below it */}
      <section style={{ paddingTop: "clamp(2.5rem, 6vw, 4rem)", paddingBottom: "clamp(2.5rem, 6vw, 4rem)" }}>
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
          <h2 style={h2}>Compare the plans</h2>
          <p style={{ fontSize: "0.95rem", color: "var(--color-text-muted)", lineHeight: 1.6, maxWidth: "36rem", margin: "0.6rem 0 1.5rem" }}>
            How each plan is paid for and how it starts. What a paid plan covers is set out in its written scope, which you see before you pay.
          </p>

          <div className="hidden md:block" style={{ background: "var(--color-bg-card)", border: "1px solid var(--color-border)", borderRadius: "1rem", overflow: "hidden" }}>
            <table style={{ width: "100%", borderCollapse: "separate", borderSpacing: 0 }}>
              <caption className="sr-only">How each plan is paid for and how it starts. A dash means it does not apply.</caption>
              <thead>
                <tr>
                  <th scope="col" style={{ ...cell, textAlign: "left", background: "var(--color-bg-card)" }}>
                    <span className="sr-only">Item</span>
                  </th>
                  <ColumnHead p={free} label="Scorecard" />
                  <ColumnHead p={overhaul} label="Overhaul" />
                  <ColumnHead p={capture} label="Capture & Rank" highlight />
                  <ColumnHead p={pipeline} label="Full Pipeline" />
                </tr>
              </thead>
              {GROUPS.map((group) => (
                <tbody key={group.title}>
                  <tr>
                    <th scope="rowgroup" colSpan={5} style={{ ...cell, textAlign: "left", background: "var(--color-bg-section)", fontSize: "0.9rem", fontWeight: 700, color: "var(--color-text)" }}>
                      {group.title}
                    </th>
                  </tr>
                  {group.rows.map((row) => (
                    <tr key={row.label}>
                      <th scope="row" style={{ ...cell, textAlign: "left", fontWeight: 500 }}>{row.label}</th>
                      {row.values.map((value, i) => (
                        <Cell key={i} value={value} highlight={i === 2} />
                      ))}
                    </tr>
                  ))}
                </tbody>
              ))}
            </table>
          </div>

          <div className="md:hidden" style={{ display: "grid", gap: "1rem" }}>
            {plans.map((p, i) => (
              <article key={p.id} data-stacked-plan={p.id} style={{ background: "var(--color-bg-card)", border: "1px solid var(--color-border)", borderRadius: "1rem", padding: "1.1rem 1.1rem 0.6rem" }}>
                <h3 style={{ fontFamily: display, fontSize: "1.1rem", fontWeight: 700, color: "var(--color-text)", margin: 0 }}>
                  {p.name} <span style={{ fontWeight: 600, color: "var(--color-text-muted)", fontSize: "0.9rem" }}>{planPriceLabel(p)}</span>
                </h3>
                <dl style={{ margin: "0.6rem 0 0" }}>
                  {GROUPS.flatMap((group) => group.rows).map((row) => {
                    const value = row.values[i];
                    return (
                      <div key={row.label} style={{ display: "flex", justifyContent: "space-between", gap: "1rem", borderTop: "1px solid var(--color-border)", padding: "0.55rem 0", fontSize: "0.9rem" }}>
                        <dt style={{ color: "var(--color-text-muted)" }}>{row.label}</dt>
                        <dd style={{ margin: 0, textAlign: "right", fontWeight: 600, color: "var(--color-text)" }}>{VALUE_WORDS[value] ?? value}</dd>
                      </div>
                    );
                  })}
                </dl>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* 5. FAQ */}
      <section style={{ background: "var(--color-bg-section)", paddingTop: "clamp(2.5rem, 6vw, 4rem)", paddingBottom: "clamp(3rem, 7vw, 5rem)" }}>
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 md:grid-cols-[minmax(0,1fr)_minmax(0,1.6fr)] gap-6 md:gap-10">
          <div>
            <h2 style={h2}>Pricing questions</h2>
            <p style={{ fontSize: "0.95rem", color: "var(--color-text-muted)", lineHeight: 1.6, marginTop: "0.6rem" }}>
              Haven&apos;t found it? Email{" "}
              <a href={`mailto:${SITE.email}`} className="gv-link">{SITE.email}</a>
            </p>
          </div>
          <div style={{ borderTop: "1px solid var(--color-border-strong)" }}>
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
