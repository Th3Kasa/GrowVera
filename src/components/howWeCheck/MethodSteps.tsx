import { PLAN_AMOUNTS } from "@/lib/tiers";
import { getPlan, planPriceFrom, planPriceLong } from "@/lib/plans";
import Reveal from "@/components/motion/Reveal";
import { Eyebrow } from "@/components/home/ui";
import SourceLine from "@/components/trust/SourceLine";
import { h2, muted, section } from "./styles";

/** The four steps, with prices from src/lib/plans.ts. */
export function buildSteps() {
  const free = getPlan("free");
  const overhaul = getPlan("overhaul");
  const capture = getPlan("capture");
  const pipeline = getPlan("pipeline");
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
      // Non-breaking spaces keep the plan name on one line at 375px.
      title: `${overhaul.name.replace(/ /g, "\u00a0")}, ${planPriceLong(overhaul)}`,
      desc: `One-off work on the problems your Scorecard found. You agree the scope in writing before you pay. The price comes off your first month if you start a monthly plan within ${PLAN_AMOUNTS.overhaulCreditDays} days.`,
    },
    {
      title: "Monthly plan, optional",
      desc: `${capture.name} is ${planPriceFrom(capture)}, with a ${PLAN_AMOUNTS.retainerMinMonths}-month minimum, then month to month. ${pipeline.name} is ${planPriceFrom(pipeline)}, month to month from the start. All prices have no GST added.`,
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
                <p style={{ fontSize: "var(--step-2)", color: "var(--color-text-body)", lineHeight: 1.6, margin: 0, maxWidth: "38rem" }}>{s.desc}</p>
              </div>
            </li>
          ))}
        </Reveal>
        <div className="lg:col-span-8 lg:col-start-5" style={{ marginTop: "-1rem" }}>
          <SourceLine>Source: GrowVera pricing page, checked 15 December 2026.</SourceLine>
        </div>
      </div>
    </section>
  );
}
