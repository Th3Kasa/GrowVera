import { FICTIONAL_BUSINESSES, SCORECARD_SAMPLE } from "@/lib/samplePreview";
import SampleLabel, { mockCard, mockWrap } from "./SampleLabel";
import { AnswerMarks, STATUS, StatusDot } from "./ScorecardSample";

/**
 * Hero preview of the Scorecard, laid out like an excerpt of the real report:
 * what was found on the website (with the evidence note), the review counts
 * side by side, and how many of the AI answers named the business.
 * Built from the same made-up data as the full sample further down.
 */

const sectionLabel = { margin: "0 0 0.35rem", fontSize: "0.72rem", fontWeight: 600, color: "var(--color-text-muted)", letterSpacing: "0.01em" } as const;
const block = { padding: "0.6rem 0 0.65rem", borderTop: "1px solid var(--color-border)" } as const;

export default function ScorecardPeek() {
  const d = SCORECARD_SAMPLE;
  const domain = Object.values(FICTIONAL_BUSINESSES).find((b) => b.name === d.business)?.domain;
  const reviews = [...d.google].sort((a, b) => b.reviews - a.reviews);
  const max = reviews[0].reviews;
  const site = d.enquiry.slice(0, 2);

  return (
    <figure style={mockWrap} aria-label={`Sample Scorecard for ${d.business}, illustrative example.`}>
      <div style={{ ...mockCard, padding: "0.85rem 1.25rem 0.1rem" }}>
        <div style={{ paddingBottom: "0.6rem" }}>
          <p style={{ margin: 0, fontFamily: "var(--font-display)", fontWeight: 700, fontSize: "1.05rem", color: "var(--color-text)", lineHeight: 1.25 }}>{d.business}</p>
          {domain ? <p style={{ margin: "0.15rem 0 0", fontSize: "0.78rem", color: "var(--color-text-muted)" }}>{domain}, checked on a phone</p> : null}
        </div>

        <div style={block}>
          <p style={sectionLabel}>Website</p>
          <ul style={{ listStyle: "none", margin: 0, padding: 0, display: "grid", gap: "0.25rem" }}>
            {site.map((e) => (
              <li key={e.label} style={{ display: "grid", gridTemplateColumns: "0.5rem minmax(0, 1fr) auto", alignItems: "baseline", columnGap: "0.6rem", fontSize: "0.9rem", lineHeight: 1.35 }}>
                <span style={{ transform: "translateY(-1px)" }}><StatusDot status={e.status} /></span>
                <span style={{ color: "var(--color-text)", minWidth: 0 }}>
                  <span style={{ fontWeight: 600 }}>{e.label}</span> <span style={{ color: "var(--color-text-muted)" }}>· {e.note}</span>
                </span>
                <span style={{ fontSize: "0.78rem", color: "var(--color-text-muted)" }}>{STATUS[e.status].text}</span>
              </li>
            ))}
          </ul>
        </div>

        <div style={block}>
          <p style={sectionLabel}>Google reviews, next to nearby installers</p>
          <ul style={{ listStyle: "none", margin: 0, padding: 0, display: "grid", gap: "0.2rem" }}>
            {reviews.map((g) => (
              <li key={g.name} style={{ display: "grid", gridTemplateColumns: "8.5rem minmax(0, 1fr) 2.2rem", alignItems: "center", columnGap: "0.6rem", fontSize: "0.82rem" }}>
                <span style={{ color: g.isSubject ? "var(--color-text)" : "var(--color-text-body)", fontWeight: g.isSubject ? 650 : 400, whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>{g.name}</span>
                <span aria-hidden="true" style={{ height: 6, borderRadius: 999, background: "var(--paper-300)" }}>
                  <span style={{ display: "block", height: "100%", width: `${Math.max(4, (g.reviews / max) * 100)}%`, borderRadius: 999, background: g.isSubject ? "var(--color-accent)" : "var(--color-border-strong)" }} />
                </span>
                <span className="tnum" style={{ textAlign: "right", color: "var(--color-text)", fontWeight: g.isSubject ? 650 : 400 }}>{g.reviews}</span>
              </li>
            ))}
          </ul>
        </div>

        <div style={{ ...block, display: "flex", alignItems: "center", justifyContent: "space-between", gap: "1rem" }}>
          <p style={{ ...sectionLabel, margin: 0 }}>AI answers that named you</p>
          <span style={{ display: "flex", alignItems: "center", gap: "0.55rem", fontSize: "0.82rem", color: "var(--color-text)" }}>
            <AnswerMarks named={d.ai.named} asked={d.ai.questions} />
            <span className="tnum">{d.ai.named} of {d.ai.questions}</span>
          </span>
        </div>
      </div>
      <SampleLabel />
    </figure>
  );
}
