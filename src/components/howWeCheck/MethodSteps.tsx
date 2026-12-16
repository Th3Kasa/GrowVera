import { TRIAL_LINE, TRIAL_NOT_PROMISE_LINE, getPlan, planPriceFrom, planPriceLong } from "@/lib/plans";
import Reveal from "@/components/motion/Reveal";
import { Eyebrow } from "@/components/home/ui";
import { h2, muted, section } from "./styles";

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

export default function MethodSteps() {
  const steps = buildSteps();
  return (
    <section aria-labelledby="hwc-steps" className="gv-section" style={section("var(--color-bg-section)")}>
      <div className="gv-container grid grid-cols-1 lg:grid-cols-12 gap-x-10 gap-y-8">
        <div className="lg:col-span-4">
          <Eyebrow>Four steps</Eyebrow>
          <h2 id="hwc-steps" style={h2}>What happens after I ask for a Scorecard?</h2>
          <p style={muted}>You only need the first step. Each paid step starts with a written scope you agree to.</p>
        </div>
        <Reveal as="ol" className="gv-timeline lg:col-span-8">
          {steps.map((s, i) => (
            <li key={s.title}>
              <span aria-hidden="true" className="gv-timeline-node">{i + 1}</span>
              <div style={{ paddingTop: "0.35rem" }}>
                <h3 style={{ fontFamily: "var(--font-display)", fontSize: "1.2rem", fontWeight: 700, color: "var(--color-text)", margin: "0 0 0.35rem" }}>
                  <span className="sr-only">Step {i + 1}: </span>
                  {s.title}
                </h3>
                <p style={{ fontSize: "0.98rem", color: "var(--color-text-body)", lineHeight: 1.6, margin: 0, maxWidth: "38rem" }}>{s.desc}</p>
              </div>
            </li>
          ))}
        </Reveal>
      </div>
    </section>
  );
}
