import { PUBLIC_PLANS, GST_LINE, perMonth, managedFoundingLabel } from "@/lib/plans";

const paid = PUBLIC_PLANS.filter((plan) => plan.id !== "free");

/** Short home-page prices. The free check stays the way in. Detail is on /pricing. */
export default function PriceStrip() {
  return (
    <section id="plans" style={{ background: "var(--color-bg-section)", paddingTop: "clamp(3rem, 7vw, 6rem)", paddingBottom: "clamp(3rem, 7vw, 6rem)", scrollMarginTop: "4rem" }}>
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
        <p style={{ fontSize: "11px", textTransform: "uppercase", letterSpacing: "0.2em", fontWeight: 600, color: "var(--color-accent)", marginBottom: "0.75rem" }}>Plans</p>
        <h2 style={{ fontFamily: "var(--font-cabinet), Outfit, sans-serif", fontSize: "clamp(1.75rem, 3.5vw, 2.5rem)", fontWeight: 800, color: "var(--color-text)", letterSpacing: "-0.03em", lineHeight: 1.1, marginBottom: "0.75rem" }}>
          Monthly prices
        </h2>
        <p style={{ fontSize: "1rem", color: "var(--color-text-muted)", lineHeight: 1.7, maxWidth: "40rem", marginBottom: "1.5rem" }}>
          The free AI check is the way to start.{" "}
          <a href="/#check" style={{ color: "var(--color-accent)", fontWeight: 700 }}>Free AI Check</a>
        </p>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {paid.map((plan) => (
            <a key={plan.id} href={`/pricing#${plan.id}`} style={{ display: "block", background: "var(--color-bg-card)", border: "1px solid var(--color-border)", borderRadius: "1rem", padding: "1.25rem", textDecoration: "none", height: "100%" }}>
              <p style={{ fontSize: "0.78rem", fontWeight: 700, letterSpacing: "0.08em", textTransform: "uppercase", color: "var(--color-accent)", marginBottom: "0.35rem" }}>{plan.name}</p>
              <p style={{ fontFamily: "var(--font-cabinet), Outfit, sans-serif", fontSize: "1.6rem", fontWeight: 800, color: "var(--color-text)", letterSpacing: "-0.03em" }}>{perMonth(plan.amount)}</p>
              <p style={{ fontSize: "0.9rem", color: "var(--color-text-muted)", lineHeight: 1.55, marginTop: "0.55rem" }}>{plan.summary}</p>
              {plan.id === "managed" ? <p style={{ fontSize: "0.85rem", color: "var(--color-text)", lineHeight: 1.5, marginTop: "0.55rem" }}>{managedFoundingLabel()}</p> : null}
            </a>
          ))}
        </div>
        <p style={{ fontSize: "0.9rem", color: "var(--color-text-muted)", lineHeight: 1.6, marginTop: "1.25rem" }}>{GST_LINE}</p>
        <p style={{ marginTop: "0.75rem" }}>
          <a href="/pricing" style={{ color: "var(--color-accent)", fontWeight: 700 }}>See how the plans are measured</a>
        </p>
      </div>
    </section>
  );
}
