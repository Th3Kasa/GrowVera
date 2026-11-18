import PlanLink from "@/components/PlanLink";
import TrustRow from "@/components/TrustRow";
import { PartnerBlock } from "@/components/proof/slots";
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
import { pageMetadata, SITE } from "@/lib/site";
import { FAQS } from "@/lib/tiers";

export const metadata = pageMetadata({
  path: PRICING_PATH,
  title: PRICING_TITLE,
  description: PRICING_DESCRIPTION,
});

const h1 = {
  fontFamily: "var(--font-cabinet), Outfit, sans-serif",
  fontSize: "clamp(2.4rem, 5vw, 3.6rem)",
  fontWeight: 900,
  letterSpacing: "-0.04em",
  lineHeight: 1.02,
  color: "var(--color-text)",
  marginBottom: "1rem",
} as const;

const ctaStyle = {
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
} as const;

const cell = { padding: "0.75rem", borderBottom: "1px solid var(--color-border)", verticalAlign: "top" as const, textAlign: "left" as const, fontSize: "0.9rem" };

const pricingFaqs = FAQS.filter((item) => ["Can I cancel?", "Do you charge GST?", "Do you write articles or posts for me?"].includes(item.q));

export default function PricingPage() {
  const jsonLd = pricingStructuredData();
  return (
    <div style={{ background: "var(--color-bg)" }}>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      <section style={{ paddingTop: "clamp(6.5rem, 12vw, 9rem)", paddingBottom: "clamp(2rem, 5vw, 3rem)" }}>
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
          <p style={{ fontSize: "0.75rem", textTransform: "uppercase", letterSpacing: "0.14em", fontWeight: 700, color: "var(--color-accent-deep)", marginBottom: "0.75rem" }}>
            Plans
          </p>
          <h1 style={h1}>Pricing</h1>
          <p style={{ fontSize: "1.125rem", color: "var(--color-text-muted)", lineHeight: 1.65, maxWidth: "42rem" }}>
            For Australian local service businesses. The free path is a request. Nothing on this page takes a payment.
          </p>
          <p style={{ fontSize: "0.95rem", color: "var(--color-text)", lineHeight: 1.6, marginTop: "0.9rem", maxWidth: "42rem" }}>{GST_LINE}</p>
          <TrustRow />
        </div>
      </section>

      <section style={{ paddingBottom: "clamp(2rem, 5vw, 3.5rem)" }}>
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 md:grid-cols-2 gap-4">
          {PUBLIC_PLANS.map((plan) => (
            <article key={plan.id} id={plan.id} style={{ background: "var(--color-bg-card)", border: "1px solid var(--color-border)", borderRadius: "1rem", padding: "1.35rem", scrollMarginTop: "5.5rem", display: "flex", flexDirection: "column" }}>
              <h2 style={{ fontSize: "0.78rem", fontWeight: 700, letterSpacing: "0.08em", textTransform: "uppercase", color: "var(--color-accent-deep)" }}>{plan.name}</h2>
              <p style={{ fontFamily: "var(--font-cabinet), Outfit, sans-serif", fontSize: "2rem", fontWeight: 800, color: "var(--color-text)", letterSpacing: "-0.03em", margin: "0.35rem 0" }}>
                {planPriceLabel(plan)}
              </p>
              {plan.priceNote ? <p style={{ fontSize: "0.92rem", color: "var(--color-text)", lineHeight: 1.5, marginBottom: "0.6rem" }}>{plan.priceNote}</p> : null}
              <p style={{ fontSize: "0.92rem", color: "var(--color-text-muted)", lineHeight: 1.5, marginBottom: "0.8rem" }}>{plan.who}</p>
              <div style={{ display: "grid", gap: "0.7rem" }}>
                {plan.includes.map((item) => (
                  <p key={item} style={{ fontSize: "0.92rem", color: "var(--color-text)", lineHeight: 1.55, margin: 0 }}>{item}</p>
                ))}
              </div>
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
          <div className="gv-compare" tabIndex={0} role="region" aria-label="Report coverage table, scrolls sideways on small screens">
            <table style={{ width: "100%", borderCollapse: "collapse", minWidth: "44rem", background: "var(--color-bg-card)", border: "1px solid var(--color-border)" }}>
              <caption style={{ captionSide: "bottom", textAlign: "left", fontSize: "0.8rem", color: "var(--color-text-faint)", padding: "0.6rem 0" }}>
                What a finished report is meant to cover. The same list is in the cards above. It is not a statement that a report has been produced.
              </caption>
              <thead>
                <tr>
                  <th scope="col" style={{ ...cell, background: "var(--color-bg-card)" }}>Item</th>
                  {PUBLIC_PLANS.map((plan) => (
                    <th key={plan.id} scope="col" style={{ ...cell, background: "var(--color-bg-card)", color: "var(--color-text)" }}>{plan.name}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                <tr>
                  <th scope="row" style={cell}>Price</th>
                  {PUBLIC_PLANS.map((plan) => (
                    <td key={plan.id} style={cell}>
                      {planPriceLabel(plan)}
                      {plan.priceNote ? <><br />{plan.priceNote}</> : null}
                    </td>
                  ))}
                </tr>
                <tr>
                  <th scope="row" style={cell}>On this website</th>
                  {PUBLIC_PLANS.map((plan) => (
                    <td key={plan.id} style={cell}>{plan.cta === "free-check" && plan.id === "free" ? "You can send a request." : "Not sold from this website."}</td>
                  ))}
                </tr>
                <tr>
                  <th scope="row" style={cell}>Meant to cover</th>
                  {PUBLIC_PLANS.map((plan) => (
                    <td key={plan.id} style={cell}>{plan.summary}</td>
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
          <p style={{ fontSize: "1rem", color: "var(--color-text)", lineHeight: 1.7, maxWidth: "46rem" }}>{fullAuditSummary()}</p>
          <p style={{ marginTop: "0.9rem" }}>
            <a href="/audit#check" style={ctaStyle}>Run my free check</a>
          </p>
        </div>
      </section>

      <section style={{ background: "var(--color-bg-section)", paddingTop: "clamp(2.5rem, 6vw, 4rem)", paddingBottom: "clamp(2.5rem, 6vw, 4rem)" }}>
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

      <PartnerBlock />

      <section style={{ paddingTop: "clamp(2.5rem, 6vw, 4rem)", paddingBottom: "clamp(3rem, 7vw, 5rem)" }}>
        <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8">
          <h2 style={{ fontFamily: "var(--font-cabinet), Outfit, sans-serif", fontSize: "1.5rem", fontWeight: 800, color: "var(--color-text)", letterSpacing: "-0.03em", marginBottom: "0.8rem" }}>
            Pricing questions
          </h2>
          <p style={{ fontSize: "0.95rem", color: "var(--color-text-muted)", marginBottom: "0.8rem" }}>
            Haven&apos;t found it? Email <a href={`mailto:${SITE.email}`} style={{ color: "var(--color-accent-deep)", fontWeight: 700 }}>{SITE.email}</a>
          </p>
          {pricingFaqs.map((item) => (
            <details key={item.q} open style={{ borderTop: "1px solid var(--color-border)", padding: "0.85rem 0" }}>
              <summary style={{ cursor: "pointer", fontWeight: 700 }}>{item.q}</summary>
              <p style={{ fontSize: "0.92rem", color: "var(--color-text-muted)", lineHeight: 1.65, marginTop: "0.5rem" }}>{item.a}</p>
            </details>
          ))}
        </div>
      </section>
    </div>
  );
}
