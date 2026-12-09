import { CheckCircle } from "@phosphor-icons/react/dist/ssr";
import { PAID_PLANS, planCta, planPriceLong, type PublicPlan } from "@/lib/plans";
import { PLAN_AMOUNTS } from "@/lib/tiers";

export const TRUST_BAR = ["Written scope before you pay", "Your written OK before anything goes live", "No lock-in after month 3"] as const;

const RECOMMENDED_PLAN_ID = "overhaul";

/**
 * The three paid plans as cards, in order: 7-Day Overhaul, Capture & Rank,
 * Full Pipeline. Prices and deliverables come from lib/plans.ts and lib/tiers.ts.
 * One shared trust bar sits below the cards.
 *
 * Props: `plans` (optional) replaces the default three paid plans, in the order given.
 */
export default function PlanCards({ plans = PAID_PLANS }: { plans?: readonly PublicPlan[] } = {}) {
  return (
    <div>
      <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
        {plans.map((plan) => {
          const recommended = plan.id === RECOMMENDED_PLAN_ID;
          const cta = planCta(plan);
          return (
            <article
              key={plan.id}
              data-plan-card={plan.id}
              style={{
                position: "relative",
                display: "flex",
                flexDirection: "column",
                gap: "1rem",
                padding: "1.5rem",
                background: "#ffffff",
                border: recommended ? "2px solid #0f5132" : "1px solid #e5e5e5",
                borderRadius: "1rem",
                minWidth: 0,
              }}
            >
              {recommended ? (
                <span
                  data-recommended=""
                  style={{ alignSelf: "flex-start", fontSize: "0.75rem", fontWeight: 600, color: "#0f5132", background: "#ecfdf5", borderRadius: 999, padding: "0.2rem 0.65rem" }}
                >
                  Recommended first step
                </span>
              ) : null}
              <div style={{ display: "grid", gap: "0.35rem" }}>
                <h3 style={{ margin: 0, fontSize: "1.2rem", fontWeight: 700, color: "#171717", lineHeight: 1.25 }}>{plan.name}</h3>
                <p style={{ margin: 0, fontSize: "0.9rem", color: "#525252", lineHeight: 1.5 }}>{plan.who}</p>
              </div>
              <div style={{ display: "grid", gap: "0.2rem" }}>
                <p style={{ margin: 0, fontSize: "1.35rem", fontWeight: 700, color: "#171717", lineHeight: 1.2 }}>{planPriceLong(plan)}</p>
                <p style={{ margin: 0, fontSize: "0.85rem", color: "#525252", lineHeight: 1.4 }}>
                  {plan.price.kind === "monthly" ? `${plan.price.minMonths}-month minimum, then month to month` : "One-off, no monthly commitment"}
                  {" · no GST added"}
                </p>
                {recommended ? (
                  <p style={{ margin: "0.2rem 0 0", fontSize: "0.85rem", color: "#0f5132", lineHeight: 1.4 }}>
                    Credited to your first month if you start a monthly plan within {PLAN_AMOUNTS.overhaulCreditDays} days.
                  </p>
                ) : null}
              </div>
              <ul style={{ listStyle: "none", margin: 0, padding: 0, display: "grid", gap: "0.6rem", flex: 1 }}>
                {plan.deliverables.map((item) => (
                  <li key={item} style={{ display: "grid", gridTemplateColumns: "1.25rem 1fr", gap: "0.55rem", alignItems: "start", fontSize: "0.92rem", color: "#171717", lineHeight: 1.45 }}>
                    <CheckCircle size={18} weight="fill" aria-hidden="true" style={{ color: "#047857", marginTop: "0.1rem" }} />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
              <a
                href={cta.href}
                style={{ display: "inline-flex", justifyContent: "center", alignItems: "center", minHeight: "2.75rem", padding: "0.6rem 1rem", borderRadius: 999, background: recommended ? "#0f5132" : "#171717", color: "#ffffff", fontSize: "0.95rem", fontWeight: 600, textDecoration: "none" }}
              >
                {cta.label}
              </a>
            </article>
          );
        })}
      </div>
      <p
        data-trust-bar=""
        style={{ marginTop: "1.25rem", padding: "0.9rem 1.1rem", borderRadius: "0.75rem", background: "#f5f5f5", fontSize: "0.9rem", color: "#171717", lineHeight: 1.5, textAlign: "center" }}
      >
        {TRUST_BAR.join(" · ")}
      </p>
    </div>
  );
}
