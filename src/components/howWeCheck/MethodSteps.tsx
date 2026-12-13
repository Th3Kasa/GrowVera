import { PLAN_AMOUNTS } from "@/lib/tiers";
import { getPlan, planPriceLong } from "@/lib/plans";
import Reveal from "@/components/motion/Reveal";
import { Eyebrow } from "@/components/home/ui";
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
      desc: "Send your business name and suburb. Basem checks your website, Google reviews and AI answers, then emails you the Scorecard.",
    },
    {
      title: "Quick call, optional",
      desc: "If you want to talk it through, book a short call with Basem.",
    },
    {
      // Non-breaking spaces keep the plan name on one line at 375px.
      title: `${overhaul.name.replace(/ /g, "\u00a0")}, ${planPriceLong(overhaul)}`,
      desc: `One-off work on the problems your Scorecard found, with the scope agreed in writing before you pay. Credited to your first month if you start a monthly plan within ${PLAN_AMOUNTS.overhaulCreditDays} days.`,
    },
    {
      title: "Monthly plan, optional",
      desc: `${capture.name} is ${planPriceLong(capture)} and ${pipeline.name} is ${planPriceLong(pipeline)}. Both have a ${PLAN_AMOUNTS.retainerMinMonths}-month minimum, then run month to month. All prices have no GST added.`,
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
          <p style={muted}>Only the first step is needed. Each paid step starts with a call and a written scope.</p>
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
