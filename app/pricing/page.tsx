import PlanLink from "@/components/PlanLink";
import { pageMetadata } from "@/lib/site";
import {
  BILLING_NOTES,
  GST_LINE,
  PRICING_DESCRIPTION,
  PRICING_PATH,
  PRICING_TITLE,
  PUBLIC_PLANS,
  fullAuditSummary,
  planPriceLabel,
  pricingStructuredData,
} from "@/lib/plans";

export const metadata = pageMetadata({
  path: PRICING_PATH,
  title: PRICING_TITLE,
  description: PRICING_DESCRIPTION,
});

const h1: React.CSSProperties = {
  fontFamily: "var(--font-cabinet), Outfit, sans-serif",
  fontSize: "clamp(2.4rem, 5vw, 3.6rem)",
  fontWeight: 900,
  letterSpacing: "-0.04em",
  lineHeight: 1.02,
  color: "var(--color-text)",
  marginBottom: "1rem",
};

const card: React.CSSProperties = {
  background: "var(--color-bg-card)",
  border: "1px solid var(--color-border)",
  borderRadius: "1rem",
  padding: "1.35rem",
  height: "100%",
  display: "flex",
  flexDirection: "column",
};

const ctaStyle: React.CSSProperties = {
  display: "inline-flex",
  alignItems: "center",
  justifyContent: "center",
  marginTop: "1rem",
  padding: "0.85rem 1.2rem",
  borderRadius: 999,
  background: "var(--color-accent)",
  color: "var(--color-on-accent)",
  fontWeight: 700,
  fontSize: "0.92rem",
  textDecoration: "none",
};

export default function PricingPage() {
  const jsonLd = pricingStructuredData();
  return (
    <div style={{ background: "var(--color-bg)" }}>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      <section style={{ paddingTop: "clamp(6.5rem, 12vw, 9rem)", paddingBottom: "clamp(2rem, 5vw, 3rem)" }}>
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
          <p style={{ fontSize: "11px", textTransform: "uppercase", letterSpacing: "0.2em", fontWeight: 600, color: "var(--color-accent)", marginBottom: "0.75rem" }}>
            Plans
          </p>
          <h1 style={h1}>Pricing</h1>
          <p style={{ fontSize: "1.125rem", color: "var(--color-text-muted)", lineHeight: 1.65, maxWidth: "40rem" }}>
            For Australian local service businesses. The free AI check is the way to start. Nothing on this page takes a payment.
          </p>
          <p style={{ fontSize: "0.95rem", color: "var(--color-text)", lineHeight: 1.6, marginTop: "0.9rem", maxWidth: "40rem" }}>{GST_LINE}</p>
        </div>
      </section>

      <section style={{ paddingBottom: "clamp(2rem, 5vw, 3.5rem)" }}>
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 md:grid-cols-2 gap-4">
          {PUBLIC_PLANS.map((plan) => (
            <article key={plan.id} id={plan.id} style={{ ...card, scrollMarginTop: "5.5rem" }}>
              <p style={{ fontSize: "0.78rem", fontWeight: 700, letterSpacing: "0.08em", textTransform: "uppercase", color: "var(--color-accent)" }}>{plan.name}</p>
              <p style={{ fontFamily: "var(--font-cabinet), Outfit, sans-serif", fontSize: "2rem", fontWeight: 800, color: "var(--color-text)", letterSpacing: "-0.03em", margin: "0.35rem 0" }}>
                {planPriceLabel(plan)}
              </p>
              {plan.priceNote ? <p style={{ fontSize: "0.92rem", color: "var(--color-text)", lineHeight: 1.5, marginBottom: "0.6rem" }}>{plan.priceNote}</p> : null}
              <p style={{ fontSize: "0.92rem", color: "var(--color-text-muted)", lineHeight: 1.5, marginBottom: "0.8rem" }}>{plan.who}</p>
              <ul style={{ listStyle: "disc", paddingLeft: "1.15rem", margin: 0, display: "flex", flexDirection: "column", gap: "0.35rem" }}>
                {plan.includes.map((item) => (
                  <li key={item} style={{ fontSize: "0.92rem", color: "var(--color-text)", lineHeight: 1.5 }}>{item}</li>
                ))}
              </ul>
              <p style={{ fontSize: "0.85rem", color: "var(--color-text-muted)", lineHeight: 1.5, marginTop: "0.85rem" }}>{plan.limits}</p>
              <div style={{ marginTop: "auto" }}>
                <PlanLink plan={plan} style={ctaStyle} />
              </div>
            </article>
          ))}
        </div>
      </section>

      <section style={{ paddingBottom: "clamp(2rem, 5vw, 3.5rem)" }}>
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
          <h2 style={{ fontFamily: "var(--font-cabinet), Outfit, sans-serif", fontSize: "1.5rem", fontWeight: 800, color: "var(--color-text)", letterSpacing: "-0.03em", marginBottom: "0.8rem" }}>
            What a report is meant to cover
          </h2>
          <div style={{ overflowX: "auto" }}>
            <table style={{ width: "100%", borderCollapse: "collapse", minWidth: "44rem", background: "var(--color-bg-card)", border: "1px solid var(--color-border)" }}>
              <caption style={{ captionSide: "bottom", textAlign: "left", fontSize: "0.8rem", color: "var(--color-text-faint)", padding: "0.6rem 0" }}>
                What a finished report is meant to cover. The same list is in the cards above. It is not a statement that a report has been produced.
              </caption>
              <thead>
                <tr>
                  <th scope="col" style={{ textAlign: "left", padding: "0.75rem", borderBottom: "1px solid var(--color-border)", fontSize: "0.8rem", color: "var(--color-text-muted)" }}> </th>
                  {PUBLIC_PLANS.map((plan) => (
                    <th key={plan.id} scope="col" style={{ textAlign: "left", padding: "0.75rem", borderBottom: "1px solid var(--color-border)", color: "var(--color-text)" }}>{plan.name}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                <tr>
                  <th scope="row" style={{ textAlign: "left", padding: "0.75rem", borderBottom: "1px solid var(--color-border)", verticalAlign: "top" }}>Price</th>
                  {PUBLIC_PLANS.map((plan) => (
                    <td key={plan.id} style={{ padding: "0.75rem", borderBottom: "1px solid var(--color-border)", verticalAlign: "top", fontSize: "0.9rem" }}>
                      {planPriceLabel(plan)}
                      {plan.priceNote ? <><br />{plan.priceNote}</> : null}
                    </td>
                  ))}
                </tr>
                <tr>
                  <th scope="row" style={{ textAlign: "left", padding: "0.75rem", borderBottom: "1px solid var(--color-border)", verticalAlign: "top" }}>Who it is for</th>
                  {PUBLIC_PLANS.map((plan) => (
                    <td key={plan.id} style={{ padding: "0.75rem", borderBottom: "1px solid var(--color-border)", verticalAlign: "top", fontSize: "0.9rem" }}>{plan.who}</td>
                  ))}
                </tr>
                <tr>
                  <th scope="row" style={{ textAlign: "left", padding: "0.75rem", verticalAlign: "top" }}>Meant to cover</th>
                  {PUBLIC_PLANS.map((plan) => (
                    <td key={plan.id} style={{ padding: "0.75rem", verticalAlign: "top", fontSize: "0.9rem" }}>{plan.includes.join("; ")}</td>
                  ))}
                </tr>
              </tbody>
            </table>
          </div>
        </div>
      </section>

      <section id="full-audit-price" style={{ paddingBottom: "clamp(2rem, 5vw, 3.5rem)", scrollMarginTop: "5.5rem" }}>
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
          <h2 style={{ fontFamily: "var(--font-cabinet), Outfit, sans-serif", fontSize: "1.5rem", fontWeight: 800, color: "var(--color-text)", letterSpacing: "-0.03em", marginBottom: "0.8rem" }}>
            Full Audit
          </h2>
          <p style={{ fontSize: "1rem", color: "var(--color-text)", lineHeight: 1.7, maxWidth: "44rem" }}>{fullAuditSummary()}</p>
          <p style={{ marginTop: "0.9rem" }}>
            <a href="/audit#check" style={ctaStyle}>Free AI Check</a>
          </p>
        </div>
      </section>

      <section style={{ background: "var(--color-bg-section)", paddingTop: "clamp(2.5rem, 6vw, 4rem)", paddingBottom: "clamp(3rem, 7vw, 5rem)" }}>
        <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8">
          <h2 style={{ fontFamily: "var(--font-cabinet), Outfit, sans-serif", fontSize: "1.5rem", fontWeight: 800, color: "var(--color-text)", letterSpacing: "-0.03em", marginBottom: "0.8rem" }}>
            What we do not promise
          </h2>
          <ul style={{ listStyle: "disc", paddingLeft: "1.15rem", margin: 0, display: "flex", flexDirection: "column", gap: "0.55rem" }}>
            {BILLING_NOTES.map((note) => (
              <li key={note} style={{ fontSize: "0.95rem", color: "var(--color-text)", lineHeight: 1.6 }}>{note}</li>
            ))}
          </ul>
        </div>
      </section>
    </div>
  );
}
