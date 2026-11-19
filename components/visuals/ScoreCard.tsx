import { DASHBOARD_SAMPLE, dashboardTotals } from "@/lib/samplePreview";
import SampleLabel, { mockCard } from "./SampleLabel";

/** Score ring: the share of answers (out of 100) that named the made-up business. Decorative; the numbers are in the text. */
export function ScoreRing({ score, size = 76 }: { score: number; size?: number }) {
  const r = 15.5;
  const c = 2 * Math.PI * r;
  return (
    <svg width={size} height={size} viewBox="0 0 36 36" aria-hidden="true" focusable="false" style={{ flexShrink: 0 }}>
      <circle cx="18" cy="18" r={r} fill="none" stroke="var(--color-bg-subtle)" strokeWidth="3.5" />
      <circle cx="18" cy="18" r={r} fill="none" stroke="var(--color-accent)" strokeWidth="3.5" strokeLinecap="round" strokeDasharray={`${(score / 100) * c} ${c}`} transform="rotate(-90 18 18)" />
      <text x="18" y="20.5" textAnchor="middle" fontSize="9" fontWeight="800" fill="var(--color-text)">{score}</text>
    </svg>
  );
}

/** Small card: one made-up business, its sample score out of 100 and the count behind it. */
export default function ScoreCard() {
  const d = DASHBOARD_SAMPLE;
  const { named, score } = dashboardTotals(d);
  return (
    <figure style={{ ...mockCard, padding: "1rem 1.1rem", display: "grid", gap: "0.7rem" }} aria-label="Sample score card. Example only, made-up data.">
      <SampleLabel />
      <div style={{ display: "flex", alignItems: "center", gap: "0.9rem" }}>
        <ScoreRing score={score} />
        <div>
          <p style={{ margin: 0, fontWeight: 800, color: "var(--color-text)" }}>{d.business}</p>
          <p style={{ margin: "0.15rem 0 0", fontSize: "0.88rem", color: "var(--color-text-muted)", lineHeight: 1.45 }}>
            Score {score}/100: named in {named} of {d.totalAnswers} answers
          </p>
        </div>
      </div>
      <figcaption style={{ fontSize: "0.78rem", color: "var(--color-text-muted)", lineHeight: 1.4 }}>
        The score is the share of answers that named the business. Made-up numbers.
      </figcaption>
    </figure>
  );
}
