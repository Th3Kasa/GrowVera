/** A numbered list of what happens next. One sentence per step. */
export default function NextSteps({ steps, heading }: { steps: readonly string[]; heading?: string }) {
  return (
    <>
      {heading ? <h3 style={{ margin: "1.5rem 0 0", fontFamily: "var(--font-display), system-ui, sans-serif", fontSize: "var(--step-3)", fontWeight: 700, color: "var(--color-text)" }}>{heading}</h3> : null}
      <ol className="gv-trust-steps" aria-label={heading ? undefined : "What happens next"}>
        {steps.map((step) => (
          <li key={step}><span>{step}</span></li>
        ))}
      </ol>
    </>
  );
}

/** The three steps after asking for a Scorecard. Each is already true of the flow (see MethodSteps). */
export const SCORECARD_STEPS = [
  "Ask for your free Scorecard with your trade and suburb.",
  "Basem reads it, then emails it to you.",
  "If you want to talk it through, book a short call with Basem.",
] as const;

/** The three steps after booking a call. */
export const CALL_STEPS = [
  "Pick a time on the calendar. Times are Sydney time.",
  "Basem goes through your Scorecard if you have one, and where your enquiries come from.",
  "You decide what, if anything, to do next.",
] as const;
