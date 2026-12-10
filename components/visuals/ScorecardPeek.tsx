import { SCORECARD_SAMPLE } from "@/lib/samplePreview";
import SampleLabel, { mockCard, mockWrap } from "./SampleLabel";
import { STATUS } from "./ScorecardSample";

/**
 * Hero preview of the Scorecard: two website rows, then reviews and AI answers,
 * each with its status. Built from the same made-up data as the full sample further down.
 */
export default function ScorecardPeek() {
  const d = SCORECARD_SAMPLE;
  const subject = d.google.find((g) => g.isSubject)!;
  const leader = d.google.reduce((a, b) => (b.reviews > a.reviews ? b : a));
  const rows = [
    { label: "Tap-to-call phone number", status: d.enquiry[0].status },
    { label: "Enquiry form", status: d.enquiry[1].status },
    { label: `Google reviews: ${subject.reviews}, next to ${leader.reviews}`, status: "fix" as const },
    { label: `Named in ${d.ai.named} of ${d.ai.questions} AI answers`, status: "fix" as const },
  ];
  return (
    <figure style={mockWrap} aria-label={`Sample Scorecard for ${d.business}, illustrative example.`}>
      <div style={{ ...mockCard, padding: "1.1rem 1.25rem 0.4rem" }}>
        <p style={{ margin: "0 0 0.35rem", fontFamily: "var(--font-display)", fontWeight: 700, fontSize: "1.05rem", color: "var(--color-text)" }}>{d.business}</p>
        <ul style={{ listStyle: "none", margin: 0, padding: 0 }}>
          {rows.map((r) => (
            <li key={r.label} style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: "1rem", padding: "0.85rem 0", borderTop: "1px solid var(--color-border)" }}>
              <span style={{ fontSize: "0.95rem", color: "var(--color-text)", fontWeight: 550 }}>{r.label}</span>
              <span style={{ flexShrink: 0, fontSize: "0.78rem", fontWeight: 650, padding: "0.22rem 0.55rem", borderRadius: "0.4rem", background: STATUS[r.status].bg, color: STATUS[r.status].color }}>{STATUS[r.status].text}</span>
            </li>
          ))}
        </ul>
      </div>
      <SampleLabel />
    </figure>
  );
}
