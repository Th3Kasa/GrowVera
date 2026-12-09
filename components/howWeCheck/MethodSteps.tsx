import { PLAN_AMOUNTS } from "@/lib/tiers";
import { getPlan, planPriceLong } from "@/lib/plans";
import { h2, section } from "./styles";

/** The four steps, with prices from lib/plans.ts. */
function buildSteps() {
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
      title: `${overhaul.name}, ${planPriceLong(overhaul)}`,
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
    <section aria-labelledby="hwc-steps" style={section("var(--color-bg-section)")}>
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
        <h2 id="hwc-steps" style={h2}>Four steps, in order.</h2>
        <ol className="grid grid-cols-1 md:grid-cols-2 gap-4" style={{ listStyle: "none", padding: 0, margin: "1.5rem 0 0" }}>
          {steps.map((s, i) => (
            <li key={s.title} style={{ background: "#ffffff", border: "1px solid #e5e5e5", borderRadius: "1rem", padding: "1.4rem", height: "100%" }}>
              <span aria-hidden="true" style={{ fontWeight: 800, color: "var(--color-text-faint)" }}>0{i + 1}</span>
              <h3 style={{ fontSize: "1.1rem", fontWeight: 700, color: "var(--color-text)", margin: "0.35rem 0" }}>
                <span className="sr-only">Step {i + 1}: </span>
                {s.title}
              </h3>
              <p style={{ fontSize: "0.95rem", color: "var(--color-text-muted)", lineHeight: 1.6, margin: 0 }}>{s.desc}</p>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
