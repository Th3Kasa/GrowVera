import type { CSSProperties, ReactNode } from "react";
import PlanLink from "@/components/PlanLink";
import TrustRow from "@/components/TrustRow";
import { PartnerBlock } from "@/components/proof/slots";
import {
  GST_LINE,
  PRICING_DESCRIPTION,
  PRICING_FAQS,
  PRICING_PATH,
  PRICING_TITLE,
  PUBLIC_PLANS,
  type PublicPlan,
  planPriceLabel,
  planPriceNote,
  pricingStructuredData,
} from "@/lib/plans";
import { pageMetadata, SITE } from "@/lib/site";
import { paidAuditEnabled } from "@/lib/tiers";

export const metadata = pageMetadata({
  path: PRICING_PATH,
  title: PRICING_TITLE,
  description: PRICING_DESCRIPTION,
});

const display = "var(--font-display), system-ui, sans-serif";

const plan = (id: PublicPlan["id"]) => PUBLIC_PLANS.find((p) => p.id === id)!;
const free = plan("free");
const audit = plan("audit");
const managed = plan("managed");

const h2: CSSProperties = {
  fontFamily: display,
  fontSize: "clamp(1.6rem, 3.5vw, 2.25rem)",
  fontWeight: 800,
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

function TickList({ items }: { items: readonly string[] }) {
  return (
    <ul style={{ listStyle: "none", padding: 0, margin: 0, display: "grid", gap: "0.55rem" }}>
      {items.map((item) => (
        <li key={item} style={{ display: "flex", gap: "0.55rem", alignItems: "flex-start", fontSize: "0.92rem", lineHeight: 1.5, color: "var(--color-text)" }}>
          <span aria-hidden="true" style={{ marginTop: "0.1rem", display: "inline-flex" }}>
            <Tick />
          </span>
          <span>{item}</span>
        </li>
      ))}
    </ul>
  );
}

function PlanCard({ p, highlight, footnotes, paidAudit }: { p: PublicPlan; highlight: boolean; footnotes: readonly string[]; paidAudit: boolean }) {
  const subHead: CSSProperties = { fontSize: "var(--step-2)", fontWeight: 700, color: "var(--color-text)", marginBottom: "0.65rem" };
  return (
    <article
      id={p.id}
      style={{
        position: "relative",
        background: "var(--color-bg-card)",
        border: highlight ? "2px solid var(--color-text)" : "1px solid var(--color-border-strong)",
        borderRadius: "var(--radius-2)",
        padding: "clamp(1.25rem, 3vw, 1.75rem)",
        scrollMarginTop: "5.5rem",
        display: "flex",
        flexDirection: "column",
        boxShadow: highlight ? "var(--shadow-e2)" : "none",
      }}
    >
      <div style={{ display: "flex", flexWrap: "wrap", alignItems: "center", justifyContent: "space-between", gap: "0.5rem" }}>
        <h2 style={{ fontFamily: display, fontSize: "1.25rem", fontWeight: 800, letterSpacing: "-0.02em", color: "var(--color-text)" }}>{p.name}</h2>

      </div>
      <p style={{ fontSize: "0.92rem", color: "var(--color-text-muted)", lineHeight: 1.5, marginTop: "0.35rem" }}>{p.who}</p>
      <p style={{ display: "flex", alignItems: "baseline", flexWrap: "wrap", gap: "0.45rem", margin: "1.1rem 0 1rem" }}>
        <span style={{ fontFamily: display, fontSize: "var(--step-6)", fontWeight: 800, letterSpacing: "-0.025em", lineHeight: 1, color: "var(--color-text)" }}>{planPriceLabel(p)}</span>
        <span style={{ fontSize: "0.9rem", color: "var(--color-text-muted)", fontWeight: 600 }}>{planPriceNote(p)}</span>
      </p>
      <PlanLink plan={p} paidAudit={paidAudit} className={highlight ? "gv-btn gv-btn--block" : "gv-btn gv-btn--ghost gv-btn--block"} />
      {footnotes.map((line) => (
        <p key={line} style={{ fontSize: "0.82rem", color: "var(--color-text-muted)", lineHeight: 1.45, textAlign: "center", marginTop: "0.5rem" }}>{line}</p>
      ))}
      <div style={{ marginTop: "1.25rem", paddingTop: "1.25rem", borderTop: "1px solid var(--color-border)", display: "grid", gap: "1.1rem", flexGrow: 1 }}>
        <div>
          <h3 style={subHead}>What you get</h3>
          <TickList items={p.includes} />
        </div>
        <div>
          <h3 style={subHead}>How it works</h3>
          <TickList items={p.how} />
        </div>
      </div>
    </article>
  );
}

type Value = "tick" | "dash" | string;

interface Row {
  label: string;
  free: Value;
  audit: Value;
  managed: Value;
}

const AGREED = "Agreed in writing";

const GROUPS: { title: string; rows: Row[] }[] = [
  {
    title: "Measurement",
    rows: [
      { label: "Customer-style questions", free: "Request", audit: "10", managed: AGREED },
      { label: "AI assistants asked", free: "dash", audit: "3", managed: "dash" },
      { label: "Times each question is asked in each assistant", free: "dash", audit: "3", managed: "dash" },
      { label: "Recorded answers", free: "dash", audit: "90", managed: "dash" },
    ],
  },
  {
    title: "What you learn",
    rows: [
      { label: "Whether you were named", free: "dash", audit: "tick", managed: "dash" },
      { label: "Who was named instead", free: "dash", audit: "tick", managed: "dash" },
      { label: "What the answers get wrong about you", free: "dash", audit: "tick", managed: "dash" },
      { label: "Which sources the answers cite", free: "dash", audit: "tick", managed: "dash" },
    ],
  },
  {
    title: "What happens next",
    rows: [
      { label: "Ranked list of fixes", free: "dash", audit: "tick", managed: "dash" },
      { label: "Results presented on a short video call", free: "dash", audit: "tick", managed: "dash" },
      { label: "Ongoing work", free: "dash", audit: "dash", managed: AGREED },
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
  const paidAudit = paidAuditEnabled();
  const jsonLd = pricingStructuredData();

  return (
    <div style={{ background: "var(--color-bg)" }}>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />

      {/* 1. Hero */}
      <section
        style={{
          paddingTop: "clamp(6.5rem, 12vw, 9rem)",
          paddingBottom: "clamp(2rem, 5vw, 3rem)",
        }}
      >
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
          <h1 style={{ fontFamily: display, fontSize: "var(--h1)", fontWeight: 800, letterSpacing: "-0.03em", lineHeight: 1.05, color: "var(--color-text)" }}>
            Pricing: A$0 to start, {planPriceLabel(audit)} for the audit
          </h1>
          <p style={{ fontSize: "var(--step-3)", color: "var(--ink-700)", lineHeight: 1.5, maxWidth: "38rem", margin: "1.1rem 0 0" }}>
            Three steps for Australian local service businesses: a free check request, a one-off audit, and Managed by application.
          </p>
          <p style={{ fontSize: "0.95rem", color: "var(--color-text-muted)", lineHeight: 1.6, maxWidth: "38rem", margin: "0.6rem 0 0" }}>{GST_LINE}</p>
        </div>
      </section>

      {/* 2. Plan cards */}
      <section aria-label="Plans" style={{ paddingBottom: "clamp(1.5rem, 4vw, 2rem)" }}>
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 md:grid-cols-2 gap-5 items-stretch">
          <PlanCard
            p={audit}
            highlight
            footnotes={[
              `${planPriceLabel(audit)} total · no GST added · ACL rights apply`,
              paidAudit ? "Paid by card at Stripe Checkout from the audit page." : `Not on sale from this website. Talk to ${SITE.founderFirstName} to arrange it.`,
            ]}
            paidAudit={paidAudit}
          />
          <PlanCard p={managed} highlight={false} footnotes={["Price agreed in writing · no GST added"]} paidAudit={paidAudit} />
        </div>
      </section>

      {/* 3. Free strip and facts */}
      <section id="free" style={{ paddingBottom: "clamp(2.5rem, 6vw, 4rem)", scrollMarginTop: "5.5rem" }}>
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
          <div style={{ background: "var(--color-bg-section)", border: "1px solid var(--color-border-strong)", borderRadius: "var(--radius-1)", padding: "clamp(1.1rem, 3vw, 1.5rem)", display: "flex", flexWrap: "wrap", alignItems: "center", justifyContent: "space-between", gap: "1rem" }}>
            <div style={{ flex: "1 1 20rem" }}>
              <h2 style={{ fontFamily: display, fontSize: "1.15rem", fontWeight: 800, letterSpacing: "-0.02em", color: "var(--color-text)", lineHeight: 1.3 }}>
                Not ready for an audit? Start with the {free.name}, {planPriceLabel(free)}
              </h2>
              <p style={{ fontSize: "0.92rem", color: "var(--color-text-muted)", lineHeight: 1.5, marginTop: "0.3rem" }}>{free.summary}</p>
            </div>
            <PlanLink plan={free} paidAudit={paidAudit} className="gv-btn" />
          </div>
          <div style={{ display: "flex", justifyContent: "center" }}>
            <TrustRow />
          </div>
        </div>
      </section>

      <PartnerBlock />

      {/* 5. Comparison table */}
      <section style={{ paddingTop: "clamp(2.5rem, 6vw, 4rem)", paddingBottom: "clamp(2.5rem, 6vw, 4rem)" }}>
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
          <h2 style={h2}>The three side by side</h2>
          <p style={{ fontSize: "0.95rem", color: "var(--color-text-muted)", lineHeight: 1.6, maxWidth: "36rem", margin: "0.6rem 0 1.5rem" }}>
            The free check is a request, so its column is mostly empty. Managed has no set package: its scope and price are agreed in writing.
          </p>
          <p className="md:hidden" style={{ fontSize: "0.85rem", color: "var(--color-text-muted)", textAlign: "center", marginBottom: "0.6rem" }}>Swipe the table sideways to see every column.</p>
          <div tabIndex={0} role="region" aria-label="Plan comparison table, scrolls sideways on small screens" style={{ position: "relative", overflowX: "auto", WebkitOverflowScrolling: "touch", background: "var(--color-bg-card)", border: "1px solid var(--color-border)", borderRadius: "1rem" }}>
            <table style={{ width: "100%", borderCollapse: "separate", borderSpacing: 0, minWidth: "36rem" }}>
              <caption className="sr-only">What each step includes. A dash means it is not included in that column.</caption>
              <thead>
                <tr>
                  <th scope="col" style={{ ...cell, textAlign: "left", background: "var(--color-bg-card)", borderTopLeftRadius: "1rem" }}>
                    <span className="sr-only">Item</span>
                  </th>
                  <ColumnHead p={free} label="Free" />
                  <ColumnHead p={audit} label="Full Audit" highlight />
                  <ColumnHead p={managed} label="Managed" />
                </tr>
              </thead>
              {GROUPS.map((group) => (
                <tbody key={group.title}>
                  <tr>
                    <th scope="rowgroup" colSpan={4} style={{ ...cell, textAlign: "left", background: "var(--color-bg-section)", fontSize: "0.9rem", fontWeight: 700, color: "var(--color-text)" }}>
                      {group.title}
                    </th>
                  </tr>
                  {group.rows.map((row) => (
                    <tr key={row.label}>
                      <th scope="row" style={{ ...cell, textAlign: "left", fontWeight: 500 }}>{row.label}</th>
                      <Cell value={row.free} />
                      <Cell value={row.audit} highlight />
                      <Cell value={row.managed} />
                    </tr>
                  ))}
                </tbody>
              ))}
            </table>
          </div>
        </div>
      </section>

      {/* 6. FAQ */}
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
