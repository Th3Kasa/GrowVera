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

const display = "var(--font-cabinet), Outfit, sans-serif";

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

const button: CSSProperties = {
  display: "flex",
  alignItems: "center",
  justifyContent: "center",
  width: "100%",
  minHeight: "2.9rem",
  padding: "0.75rem 1.1rem",
  borderRadius: "0.75rem",
  background: "var(--color-accent)",
  color: "var(--color-on-accent)",
  fontWeight: 700,
  fontSize: "0.95rem",
  textAlign: "center",
  textDecoration: "none",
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
  const subHead: CSSProperties = { fontSize: "0.78rem", fontWeight: 700, letterSpacing: "0.08em", textTransform: "uppercase", color: "var(--color-accent-deep)", marginBottom: "0.65rem" };
  return (
    <article
      id={p.id}
      style={{
        position: "relative",
        background: highlight ? "var(--color-accent-card)" : "var(--color-bg-card)",
        border: highlight ? "1.5px solid var(--color-accent-border-vivid)" : "1px solid var(--color-border)",
        borderRadius: "1.25rem",
        padding: "clamp(1.25rem, 3vw, 1.75rem)",
        scrollMarginTop: "5.5rem",
        display: "flex",
        flexDirection: "column",
        boxShadow: highlight ? "0 12px 32px -18px var(--color-accent-glow)" : "none",
      }}
    >
      <div style={{ display: "flex", flexWrap: "wrap", alignItems: "center", justifyContent: "space-between", gap: "0.5rem" }}>
        <h2 style={{ fontFamily: display, fontSize: "1.25rem", fontWeight: 800, letterSpacing: "-0.02em", color: "var(--color-text)" }}>{p.name}</h2>
        {highlight ? (
          <span style={{ background: "var(--color-accent)", color: "var(--color-on-accent)", borderRadius: 999, padding: "0.3rem 0.7rem", fontSize: "0.75rem", fontWeight: 700, lineHeight: 1.2 }}>
            Recommended first step
          </span>
        ) : null}
      </div>
      <p style={{ fontSize: "0.92rem", color: "var(--color-text-muted)", lineHeight: 1.5, marginTop: "0.35rem" }}>{p.who}</p>
      <p style={{ display: "flex", alignItems: "baseline", flexWrap: "wrap", gap: "0.45rem", margin: "1.1rem 0 1rem" }}>
        <span style={{ fontFamily: display, fontSize: "clamp(2.2rem, 6vw, 2.8rem)", fontWeight: 900, letterSpacing: "-0.04em", lineHeight: 1, color: "var(--color-text)" }}>{planPriceLabel(p)}</span>
        <span style={{ fontSize: "0.9rem", color: "var(--color-text-muted)", fontWeight: 600 }}>{planPriceNote(p)}</span>
      </p>
      <PlanLink plan={p} paidAudit={paidAudit} style={button} />
      {footnotes.map((line) => (
        <p key={line} style={{ fontSize: "0.82rem", color: "var(--color-text-muted)", lineHeight: 1.45, textAlign: "center", marginTop: "0.5rem" }}>{line}</p>
      ))}
      <div style={{ marginTop: "1.1rem", background: "var(--color-bg-card)", border: "1px solid var(--color-border)", borderRadius: "0.9rem", padding: "1.1rem", display: "grid", gap: "1.1rem", flexGrow: 1 }}>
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
  const steps = [
    { p: free, title: free.name, line: "Send your trade and suburb. We follow up by email." },
    { p: audit, title: audit.name, line: "10 customer-style questions, asked by hand in 3 AI assistants, 3 times each, and presented on a short video call." },
    { p: managed, title: managed.name, line: "Only if it makes sense after your results call. Scope and price are agreed in writing before any work starts." },
  ];

  return (
    <div style={{ background: "var(--color-bg)" }}>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />

      {/* 1. Hero */}
      <section
        style={{
          background: "radial-gradient(ellipse 90% 70% at 50% 0%, var(--color-accent-tint) 0%, var(--color-accent-soft) 40%, transparent 75%), var(--color-bg)",
          paddingTop: "clamp(6.5rem, 12vw, 9rem)",
          paddingBottom: "clamp(2rem, 5vw, 3rem)",
        }}
      >
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8" style={{ textAlign: "center" }}>
          <h1 style={{ fontFamily: display, fontSize: "clamp(2.1rem, 5.5vw, 3.6rem)", fontWeight: 900, letterSpacing: "-0.04em", lineHeight: 1.05, color: "var(--color-text)" }}>
            Find out if AI assistants name your business.{" "}
            <span style={{ display: "block", color: "var(--color-accent)" }}>Then improve your chances.</span>
          </h1>
          <p style={{ fontSize: "1.0625rem", color: "var(--color-text-muted)", lineHeight: 1.6, maxWidth: "38rem", margin: "1.1rem auto 0" }}>
            Three steps for Australian local service businesses: a free check request, a one-off audit, and Managed by application.
          </p>
          <p style={{ fontSize: "0.92rem", color: "var(--color-text)", lineHeight: 1.6, maxWidth: "38rem", margin: "0.6rem auto 0" }}>{GST_LINE}</p>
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
              paidAudit ? "Paid by card at Stripe Checkout from the audit page." : "Not on sale from this website. Book a call to ask about it.",
            ]}
            paidAudit={paidAudit}
          />
          <PlanCard p={managed} highlight={false} footnotes={["Price agreed in writing · no GST added"]} paidAudit={paidAudit} />
        </div>
      </section>

      {/* 3. Free strip and facts */}
      <section id="free" style={{ paddingBottom: "clamp(2.5rem, 6vw, 4rem)", scrollMarginTop: "5.5rem" }}>
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
          <div style={{ background: "var(--color-accent-soft)", border: "1px solid var(--color-accent-border-soft)", borderRadius: "1.1rem", padding: "clamp(1.1rem, 3vw, 1.5rem)", display: "flex", flexWrap: "wrap", alignItems: "center", justifyContent: "space-between", gap: "1rem" }}>
            <div style={{ flex: "1 1 20rem" }}>
              <h2 style={{ fontFamily: display, fontSize: "1.15rem", fontWeight: 800, letterSpacing: "-0.02em", color: "var(--color-text)", lineHeight: 1.3 }}>
                Not ready for an audit? Start with the {free.name} — {planPriceLabel(free)}
              </h2>
              <p style={{ fontSize: "0.92rem", color: "var(--color-text-muted)", lineHeight: 1.5, marginTop: "0.3rem" }}>{free.summary}</p>
            </div>
            <PlanLink plan={free} paidAudit={paidAudit} style={{ ...button, width: "auto", flex: "0 0 auto", minWidth: "12rem" }} />
          </div>
          <div style={{ display: "flex", justifyContent: "center" }}>
            <TrustRow />
          </div>
        </div>
      </section>

      <PartnerBlock />

      {/* 4. How the steps fit */}
      <section style={{ background: "linear-gradient(180deg, var(--color-bg-section) 0%, var(--color-bg) 100%)", paddingTop: "clamp(2.5rem, 6vw, 4.5rem)", paddingBottom: "clamp(2.5rem, 6vw, 4.5rem)" }}>
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 md:grid-cols-2 gap-8 items-center">
          <div>
            <h2 style={h2}>How the three steps fit together</h2>
            <p style={{ fontSize: "1rem", color: "var(--color-text-muted)", lineHeight: 1.7, marginTop: "0.9rem" }}>
              The {free.name} is a request: you tell us your trade and suburb, and we follow up by email. The {audit.name} is run on your own business, asked by hand and presented on a short video call. Managed is only discussed after that call.
            </p>
          </div>
          <ol style={{ listStyle: "none", padding: 0, margin: 0, display: "grid", gap: "0.75rem" }}>
            {steps.map((s, i) => (
              <li key={s.title} style={{ display: "flex", gap: "0.9rem", alignItems: "flex-start", background: "var(--color-bg-card)", border: "1px solid var(--color-border)", borderRadius: "1rem", padding: "1rem 1.1rem", boxShadow: "0 6px 20px -16px var(--color-overlay-strong)" }}>
                <span aria-hidden="true" style={{ flexShrink: 0, width: "2rem", height: "2rem", borderRadius: 999, background: "var(--color-accent-card)", color: "var(--color-accent-deep)", fontWeight: 800, display: "inline-flex", alignItems: "center", justifyContent: "center" }}>{i + 1}</span>
                <div>
                  <h3 style={{ fontSize: "1rem", fontWeight: 800, color: "var(--color-text)", lineHeight: 1.3 }}>
                    <span className="sr-only">Step {i + 1}: </span>
                    {s.title} <span style={{ fontWeight: 600, color: "var(--color-text-muted)" }}>· {planPriceLabel(s.p)}</span>
                  </h3>
                  <p style={{ fontSize: "0.9rem", color: "var(--color-text-muted)", lineHeight: 1.55, marginTop: "0.2rem" }}>{s.line}</p>
                </div>
              </li>
            ))}
          </ol>
        </div>
      </section>

      {/* 5. Comparison table */}
      <section style={{ paddingTop: "clamp(2.5rem, 6vw, 4rem)", paddingBottom: "clamp(2.5rem, 6vw, 4rem)" }}>
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
          <h2 style={{ ...h2, textAlign: "center" }}>Everything included, in detail</h2>
          <p style={{ fontSize: "0.95rem", color: "var(--color-text-muted)", lineHeight: 1.6, textAlign: "center", maxWidth: "36rem", margin: "0.6rem auto 1.5rem" }}>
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
                    <th scope="rowgroup" colSpan={4} style={{ ...cell, textAlign: "left", background: "var(--color-bg-section)", fontSize: "0.78rem", fontWeight: 700, letterSpacing: "0.08em", textTransform: "uppercase", color: "var(--color-accent-deep)" }}>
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
              <tfoot>
                <tr>
                  <td style={{ ...cell, borderBottom: "none" }} />
                  <td style={{ ...cell, borderBottom: "none" }} />
                  <td style={{ ...cell, borderBottom: "none", background: "var(--color-accent-card)", borderBottomLeftRadius: "0.75rem", borderBottomRightRadius: "0.75rem" }}>
                    <PlanLink plan={audit} paidAudit={paidAudit} style={{ ...button, fontSize: "0.85rem", padding: "0.6rem 0.75rem", minHeight: "2.6rem" }} />
                  </td>
                  <td style={{ ...cell, borderBottom: "none" }}>
                    <PlanLink plan={managed} paidAudit={paidAudit} style={{ ...button, fontSize: "0.85rem", padding: "0.6rem 0.75rem", minHeight: "2.6rem", background: "var(--color-bg-card)", color: "var(--color-accent-deep)", border: "1.5px solid var(--color-accent)" }} />
                  </td>
                </tr>
              </tfoot>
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
              <a href={`mailto:${SITE.email}`} style={{ color: "var(--color-accent-deep)", fontWeight: 700, textDecoration: "underline" }}>{SITE.email}</a>
            </p>
          </div>
          <div style={{ display: "grid", gap: "0.6rem" }}>
            {PRICING_FAQS.map((item) => (
              <details key={item.q} style={{ background: "var(--color-bg-card)", border: "1px solid var(--color-border)", borderRadius: "0.9rem", padding: "0.2rem 1rem" }}>
                <summary style={{ cursor: "pointer", fontWeight: 700, color: "var(--color-text)", padding: "0.75rem 0", minHeight: "2.75rem" }}>{item.q}</summary>
                <p style={{ fontSize: "0.92rem", color: "var(--color-text-muted)", lineHeight: 1.65, paddingBottom: "0.85rem" }}>{item.a}</p>
              </details>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
