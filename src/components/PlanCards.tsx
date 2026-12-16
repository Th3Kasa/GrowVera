import { ArrowRight, ArrowUp, Check, Minus } from "@phosphor-icons/react/dist/ssr";
import { MIN_TERM_LINE, MONTHLY_SHARED_LINES, OVERHAUL_CREDIT_LINE, PAID_PLANS, SHARED_TERMS, planCta, planParam, planPriceLabel, type PublicPlan } from "@/lib/plans";
import { PLAN_AMOUNTS } from "@/lib/tiers";
import CastChip, { type CastName } from "@/components/motion/CastChip";

/** Owner, 16 Dec 2026: most clients need Full Pipeline, so it carries the pill and the filled button. */
export const RECOMMENDED_PLAN_ID = "pipeline";

/** One cast member per plan (docs/design-system.md): the enquiry, the review star, the battery that scales. */
const PLAN_CHIP: Record<string, CastName> = { overhaul: "ping", capture: "starla", pipeline: "volt" };

/**
 * The three paid plans as cards, in order: Stop the Leaks, Local Growth, Full Pipeline (recommended).
 * Each card: name, one-line tagline, price, button, up to five short highlights. The full work list
 * (deliverables, background, not included) sits behind "Everything included" so the cards stay readable.
 * Prices, fit and deliverables come from src/lib/plans.ts and src/lib/tiers.ts. On /book (`onBookPage`) the buttons scroll to the calendar. `compact` (used on /book) keeps
 * name, fit, price, one line on who it is for and the button: no work lists, delivery lines or shared terms.
 */
export default function PlanCards({ plans = PAID_PLANS, onBookPage = false, compact = false, highlight }: { plans?: readonly PublicPlan[]; onBookPage?: boolean; compact?: boolean; highlight?: string | null } = {}) {
  return (
    <div>
      <div className="grid grid-cols-1 md:grid-cols-3 gap-5 items-stretch">
        {plans.map((plan, index) => {
          const recommended = plan.id === RECOMMENDED_PLAN_ID;
          const picked = highlight === plan.id;
          const cta = planCta(plan, { onBookPage });
          const monthly = plan.price.kind === "monthly";
          return (
            <article
              key={plan.id}
              data-plan-card={planParam(plan)}
              {...(picked ? { "data-picked": "" } : {})}
              className="gv-lift flex flex-col"
              style={{
                position: "relative",
                gap: "1.1rem",
                padding: "clamp(1.4rem, 2.5vw, 1.75rem)",
                background: "var(--color-bg-card)",
                border: recommended || picked ? "2px solid var(--color-accent)" : "1px solid var(--color-border-strong)",
                boxShadow: recommended && !compact ? "0 18px 40px -24px rgba(15, 81, 50, 0.45)" : undefined,
                borderRadius: "var(--radius-1)",
                minWidth: 0,
              }}
            >
              <div style={{ minHeight: "3rem", display: "flex", alignItems: "center", justifyContent: "space-between", gap: "0.75rem" }}>
                {recommended ? (
                  <span data-recommended="" style={{ display: "inline-block", fontSize: "0.78rem", fontWeight: 600, color: "var(--color-accent)", background: "var(--color-accent-soft)", border: "1px solid var(--color-accent-border-soft)", borderRadius: 999, padding: "0.2rem 0.65rem" }}>
                    Recommended
                  </span>
                ) : (
                  <span style={{ display: "inline-block", fontSize: "0.78rem", fontWeight: 600, color: "var(--color-text-muted)", padding: "0.2rem 0" }}>{monthly ? "Monthly plan" : "One-off"}</span>
                )}
                {PLAN_CHIP[plan.id] ? <CastChip name={PLAN_CHIP[plan.id]} size={48} phase={index / Math.max(plans.length, 1)} /> : null}
              </div>
              <div style={{ display: "grid", gap: "0.4rem" }}>
                <h3 style={{ margin: 0, fontFamily: "var(--font-display)", fontSize: "1.45rem", fontWeight: 700, color: "var(--color-text)", lineHeight: 1.15 }}>{plan.name}</h3>
                {plan.tagline && !compact ? <p style={{ margin: 0, fontSize: "0.98rem", color: "var(--color-text)", lineHeight: 1.45 }}>{plan.tagline}</p> : null}
                <p style={{ margin: 0, fontSize: "0.85rem", fontWeight: 600, color: "var(--color-accent-deep)", lineHeight: 1.4 }}>Best for: {plan.fit.charAt(0).toLowerCase() + plan.fit.slice(1)}</p>
              </div>
              <div style={{ display: "grid", gap: "0.25rem", paddingBottom: "1.1rem", borderBottom: "1px solid var(--color-border)" }}>
                <p className="tnum" style={{ margin: 0, display: "flex", alignItems: "baseline", flexWrap: "wrap", gap: "0.15rem 0.45rem", color: "var(--color-text)" }}>
                  {monthly ? <span aria-hidden={compact ? undefined : "true"} style={{ fontSize: "0.95rem", fontWeight: 600, alignSelf: "flex-start" }}>From</span> : null}
                  <span aria-hidden={compact ? undefined : "true"} style={{ fontFamily: "var(--font-display)", fontSize: "2.6rem", fontWeight: 700, lineHeight: 1, letterSpacing: "-0.01em" }}>{planPriceLabel(plan)}</span>
                  {compact ? null : <span className="sr-only">{`${monthly ? "From " : ""}${planPriceLabel(plan)} ${monthly ? "a month" : "one-off"}, no GST added`}</span>}
                  <span aria-hidden={compact ? undefined : "true"} style={{ fontSize: "0.95rem", fontWeight: 600 }}>{monthly ? "a month" : "one-off"}{compact ? "" : " · no GST added"}</span>
                </p>
                {compact ? (
                  plan.price.kind === "one_off" ? <p style={{ margin: 0, fontSize: "0.85rem", color: "var(--color-accent-deep)", lineHeight: 1.45 }}>Comes off your first month if you start a monthly plan within {PLAN_AMOUNTS.overhaulCreditDays} days.</p> : null
                ) : (
                  <>
                    {plan.price.kind === "one_off" ? <p style={{ margin: 0, fontSize: "0.85rem", color: "var(--color-accent-deep)", lineHeight: 1.45 }}>{OVERHAUL_CREDIT_LINE}</p> : null}
                    {plan.price.kind === "monthly" ? <p style={{ margin: 0, fontSize: "0.85rem", color: "var(--color-accent-deep)", lineHeight: 1.45 }}>{plan.price.minMonths > 0 ? `${plan.price.minMonths}-month minimum, then month to month` : "Month to month from the first payment"}</p> : null}
                    {plan.delivery && !MONTHLY_SHARED_LINES.includes(plan.delivery) ? <p style={{ margin: 0, fontSize: "0.85rem", color: "var(--color-text-muted)", lineHeight: 1.45 }}>{plan.delivery}</p> : null}
                  </>
                )}
              </div>
              {/* The button sits under the price, so cards of different lengths never open a gap above it. */}
              <div>
                <a href={cta.href} className={picked || (recommended && !onBookPage) ? "gv-btn gv-btn--block" : "gv-btn gv-btn--ghost gv-btn--block"}>
                  {cta.label}
                  {onBookPage ? <ArrowUp size={15} weight="bold" aria-hidden="true" /> : <ArrowRight size={15} weight="bold" aria-hidden="true" />}
                </a>
              </div>
              {compact ? <p style={{ margin: 0, fontSize: "0.92rem", color: "var(--color-text-body)", lineHeight: 1.55 }}>{plan.who}</p> : null}
              {compact ? null : (
                <>
              <ul style={{ listStyle: "none", margin: 0, padding: 0, display: "grid", gap: "0.6rem" }}>
                {plan.highlights.map((item) => (
                  <li key={item} style={{ display: "grid", gridTemplateColumns: "1.15rem 1fr", gap: "0.55rem", alignItems: "start", fontSize: "0.95rem", color: "var(--color-text)", lineHeight: 1.45 }}>
                    <Check size={16} weight="bold" aria-hidden="true" style={{ color: "var(--color-accent-deep)", marginTop: "0.15rem" }} />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
              <details className="gv-faq" style={{ borderTop: "1px solid var(--color-border)" }}>
                <summary style={{ fontSize: "0.9rem" }}>Everything included</summary>
                <p style={{ margin: "0.6rem 0", fontSize: "0.88rem", color: "var(--color-text-body)", lineHeight: 1.5 }}>{plan.who}</p>
                <ul style={{ listStyle: "none", margin: 0, padding: 0, display: "grid", gap: "0.45rem" }}>
                  {plan.deliverables.map((item) => (
                    <li key={item} style={{ display: "grid", gridTemplateColumns: "1.15rem 1fr", gap: "0.5rem", alignItems: "start", fontSize: "0.86rem", color: "var(--color-text)", lineHeight: 1.45 }}>
                      <Check size={14} weight="bold" aria-hidden="true" style={{ color: "var(--color-accent-deep)", marginTop: "0.2rem" }} />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              {plan.notIncluded?.length ? (
                <div style={{ marginTop: "0.8rem" }}>
                  <p style={{ margin: "0 0 0.45rem", fontSize: "0.8rem", fontWeight: 600, color: "var(--color-text-muted)" }}>Not included</p>
                  <ul style={{ listStyle: "none", margin: 0, padding: 0, display: "grid", gap: "0.35rem" }}>
                    {plan.notIncluded.map((item) => (
                      <li key={item} style={{ display: "grid", gridTemplateColumns: "1.15rem 1fr", gap: "0.55rem", alignItems: "start", fontSize: "0.86rem", color: "var(--color-text-muted)", lineHeight: 1.4 }}>
                        <Minus size={14} weight="bold" aria-hidden="true" style={{ marginTop: "0.2rem" }} />
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              ) : null}
              {plan.background.length ? (
                <div style={{ marginTop: "0.8rem" }}>
                  <p style={{ margin: "0 0 0.45rem", fontSize: "0.8rem", fontWeight: 600, color: "var(--color-text-muted)" }}>Also included, in the background</p>
                  <ul style={{ listStyle: "none", margin: 0, padding: 0, display: "grid", gap: "0.35rem" }}>
                    {plan.background.map((item) => (
                      <li key={item} style={{ fontSize: "0.86rem", color: "var(--color-text-muted)", lineHeight: 1.45 }}>
                        {item}
                      </li>
                    ))}
                  </ul>
                </div>
              ) : null}
              </details>
              {/* Monthly plans show their shared sentences once, in the Every paid plan block. */}
              {plan.onTime && !MONTHLY_SHARED_LINES.includes(plan.onTime) ? (
                <p style={{ margin: "auto 0 0", padding: "0.6rem 0.75rem", background: "var(--color-accent-soft)", borderRadius: "var(--radius-1)", fontSize: "0.85rem", fontWeight: 600, color: "var(--color-accent-deep)", lineHeight: 1.5 }}>{plan.onTime}</p>
              ) : null}
                </>
              )}
            </article>
          );
        })}
      </div>
      {compact ? null : (
        <div data-shared-terms="" style={{ margin: "1.75rem auto 0", maxWidth: "46rem", display: "grid", gap: "0.7rem", justifyItems: "center", textAlign: "center" }}>
          <h3 style={{ margin: 0, fontFamily: "var(--font-display)", fontSize: "1.1rem", fontWeight: 700, color: "var(--color-text)" }}>Every paid plan</h3>
          <ul className="flex flex-wrap justify-center" style={{ listStyle: "none", margin: 0, padding: 0, gap: "0.5rem 1.75rem", fontSize: "0.92rem", color: "var(--color-text)", lineHeight: 1.5 }}>
            {SHARED_TERMS.map((item) => (
              <li key={item} style={{ display: "inline-flex", alignItems: "center", gap: "0.45rem" }}>
                <Check size={15} weight="bold" aria-hidden="true" style={{ color: "var(--color-accent-deep)" }} />
                {item}
              </li>
            ))}
          </ul>
          <details className="gv-faq" style={{ width: "100%", maxWidth: "40rem", textAlign: "left", borderTop: "1px solid var(--color-border)" }}>
            <summary style={{ fontSize: "0.92rem" }}>Terms in brief: start date, minimum term, cancelling</summary>
            <div style={{ display: "grid", gap: "0.5rem", marginTop: "0.6rem" }}>
              {MONTHLY_SHARED_LINES.map((line) => (
                <p key={line} style={{ margin: 0, fontSize: "0.9rem", color: "var(--color-text)", lineHeight: 1.55 }}>{line}</p>
              ))}
              <p style={{ margin: 0, fontSize: "0.9rem", color: "var(--color-text-muted)", lineHeight: 1.55 }}>{MIN_TERM_LINE}</p>
            </div>
          </details>
        </div>
      )}
    </div>
  );
}
