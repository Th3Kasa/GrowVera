import { ArrowRight } from "@phosphor-icons/react/dist/ssr";
import { TRIAL_LINE, TRIAL_NOT_PROMISE_LINE, getPlan, planPriceFrom, planPriceLong } from "@/lib/plans";
import { Eyebrow } from "@/components/home/ui";
import { card, h2, muted, section } from "./styles";

/** The four steps, with prices from src/lib/plans.ts. */
export function buildSteps() {
  const free = getPlan("free");
  const booked = getPlan("booked");
  const plus = getPlan("booked_plus");
  const ultra = getPlan("booked_ultra");
  return [
    {
      title: `Free Scorecard, ${planPriceLong(free)}`,
      desc: "Ask for it with your trade and suburb. It arrives by email.",
    },
    {
      title: "Quick call, optional",
      desc: "Want to talk it through? Book a short call with Basem.",
    },
    {
      title: "Free 10-visit trial",
      desc: `${TRIAL_LINE} ${TRIAL_NOT_PROMISE_LINE}`,
    },
    {
      title: "Monthly package, optional",
      desc: `${booked.name} is ${planPriceFrom(booked)}, ${plus.name} is ${planPriceFrom(plus)} and ${ultra.name} is ${planPriceFrom(ultra)}. All three are month to month, with no minimum term. All prices are in Australian dollars.`,
    },
  ];
}

/** V1 "What happens after you ask": four cards joined by arrows. */
export default function MethodSteps() {
  const steps = buildSteps();
  return (
    <section aria-labelledby="hwc-steps" className="gv-section" style={section("var(--color-bg-section)")}>
      <div className="gv-container">
        <Eyebrow>Four steps</Eyebrow>
        <h2 id="hwc-steps" style={h2}>What happens after I ask for a Scorecard?</h2>
        <p style={{ ...muted, maxWidth: "40rem", margin: "0 0 2rem" }}>You only need the first step. Each paid step starts with a written scope you agree to.</p>
        <ol className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5" style={{ listStyle: "none", padding: 0, margin: 0 }}>
          {steps.map((s, i) => (
            <li key={s.title} style={{ position: "relative" }}>
              <div style={{ ...card, height: "100%" }}>
                <span aria-hidden="true" className="gv-num">{String(i + 1).padStart(2, "0")}</span>
                <h3 style={{ fontFamily: "var(--font-display)", fontSize: "1.1rem", fontWeight: 700, color: "var(--color-text)", lineHeight: 1.25, margin: "0.9rem 0 0.4rem" }}>
                  <span className="sr-only">Step {i + 1}: </span>
                  {s.title}
                </h3>
                <p style={{ fontSize: "0.95rem", color: "var(--color-text-body)", lineHeight: 1.6, margin: 0 }}>{s.desc}</p>
              </div>
              {i < steps.length - 1 ? (
                <ArrowRight aria-hidden="true" size={18} weight="bold" className="hidden lg:block" style={{ position: "absolute", top: "50%", right: "-0.95rem", transform: "translateY(-50%)", color: "var(--color-text-muted)" }} />
              ) : null}
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
