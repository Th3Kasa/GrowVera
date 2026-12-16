import LoopVideo from "@/components/motion/LoopVideo";
import Reveal from "@/components/motion/Reveal";
import { AUD_NOTE, GST_LINE, getPlan, planPriceLabel } from "@/lib/plans";
import { freeCheckLive } from "@/lib/freeCheck";
import { CTA, Eyebrow, RunCheck, Section, body, h2, h3, muted } from "./ui";

/**
 * How it works and what it costs, shared by the homepage and the industry pages so a
 * price or a step changes in one place. Four steps, each with its price; the full plan
 * cards and the comparison table live on /pricing.
 */

const overhaulPlan = getPlan("overhaul");
const capturePlan = getPlan("capture");
const pipelinePlan = getPlan("pipeline");

/**
 * Copy for StepsPricingSection. Pages pass their own copy so home, /hvac and
 * /solar-and-battery differ. Prices always come from src/lib/plans.ts, never from copy.
 */
export interface StepsPricingCopy {
  eyebrow?: string;   // default "How it works and pricing"
  heading: string;    // the h2 (keep id="how-title")
  lead?: string;      // one paragraph under the h2; default none
  showGst?: boolean;  // default true; renders the existing GST_LINE paragraph
  audNote?: boolean;  // default false; renders AUD_NOTE under the first price (for pages that omit GST_LINE)
  stepText?: Partial<Record<"scorecard" | "call" | "fix" | "monthly", string>>; // per-step body text
}

export const DEFAULT_STEPS_COPY: StepsPricingCopy = {
  eyebrow: "How it works and pricing",
  heading: "Start free. Pay only after a written scope.",
  showGst: true,
};

const STEPS = [
  { key: "scorecard", title: "Free Scorecard", price: "$0", text: freeCheckLive() ? "Emailed to you by Basem." : "Checked by hand by Basem and emailed to you." },
  { key: "call", title: "Quick call", price: "Free, optional", text: "Go through your Scorecard together." },
  { key: "fix", title: overhaulPlan.name, price: `${planPriceLabel(overhaulPlan)} one-off`, text: "Work list agreed in writing before you pay." },
  {
    key: "monthly",
    title: "Monthly plan",
    price: `From ${planPriceLabel(capturePlan)} or ${planPriceLabel(pipelinePlan)} a month`,
    text: `${capturePlan.name} has a 3-month minimum. ${pipelinePlan.name} is month to month. Start either within 14 days and the ${planPriceLabel(overhaulPlan)} comes off month 1.`,
  },
] as const;

export function StepsPricingSection({
  ctaHref = "#check",
  loop = "sunny",
  tint = false,
  copy,
}: {
  ctaHref?: string;
  loop?: string;
  tint?: boolean;
  copy?: StepsPricingCopy;
}) {
  const c = copy ?? DEFAULT_STEPS_COPY;
  return (
    <Section id="how-it-works" labelledBy="how-title" tint={tint}>
      <div id="pricing" className="grid grid-cols-1 lg:grid-cols-12 gap-x-10 gap-y-8" style={{ scrollMarginTop: "6rem" }}>
        <div className="lg:col-span-4">
          <Eyebrow>{c.eyebrow ?? "How it works and pricing"}</Eyebrow>
          <h2 id="how-title" style={h2}>{c.heading}</h2>
          {c.lead ? <p style={{ ...body, margin: "1rem 0 0" }}>{c.lead}</p> : null}
          {c.showGst !== false ? <p style={{ ...muted, margin: "1rem 0 0" }}>{GST_LINE}</p> : null}
          <p style={{ ...body, margin: "0.75rem 0 0" }}>
            <a href="/how-we-check" className="gv-link">See how the Scorecard is checked</a>
          </p>
          <LoopVideo name={loop} ratio="1 / 1" className="gv-loop-soft" style={{ width: "min(14rem, 70%)", marginTop: "1.5rem" }} />
        </div>
        <div className="lg:col-span-7 lg:col-start-6">
          <Reveal as="ol" className="gv-timeline">
            {STEPS.map((step, i) => (
              <li key={step.title}>
                <span aria-hidden="true" className="gv-timeline-node">{i + 1}</span>
                <div style={{ paddingTop: "0.35rem" }}>
                  <h3 style={{ ...h3, margin: 0 }}>
                    <span className="sr-only">Step {i + 1}: </span>
                    {step.title}
                  </h3>
                  <p className="tnum" style={{ fontWeight: 600, color: "var(--color-accent-deep)", margin: "0.2rem 0 0.35rem", fontSize: "0.92rem" }}>{step.price}</p>
                  {i === 0 && c.audNote ? <p style={{ ...muted, margin: "0 0 0.35rem" }}>{AUD_NOTE}</p> : null}
                  <p style={{ ...body, fontSize: "0.98rem", maxWidth: "34rem" }}>{c.stepText?.[step.key] ?? step.text}</p>
                </div>
              </li>
            ))}
          </Reveal>
          <div style={{ display: "flex", flexWrap: "wrap", alignItems: "center", gap: "0.75rem 1.5rem", marginTop: "2rem" }}>
            <RunCheck href={ctaHref}>{CTA.hero}</RunCheck>
            <a href="/pricing#compare" className="gv-link">Compare the three plans</a>
          </div>
        </div>
      </div>
    </Section>
  );
}
