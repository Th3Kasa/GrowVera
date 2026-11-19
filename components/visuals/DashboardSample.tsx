import type { CSSProperties, ReactNode } from "react";
import { DASHBOARD_SAMPLE, dashboardTotals } from "@/lib/samplePreview";
import SampleLabel, { mockCard, mono } from "./SampleLabel";

const panel: CSSProperties = { background: "var(--color-bg-card)", border: "1px solid var(--color-border)", borderRadius: "0.75rem", padding: "1rem", minWidth: 0 };
const panelTitle: CSSProperties = { margin: "0 0 0.7rem", fontFamily: mono, fontSize: "var(--step-1)", fontWeight: 700, letterSpacing: "0.08em", textTransform: "uppercase", color: "var(--color-text-muted)" };

function Panel({ title, children, style, className }: { title: string; children: ReactNode; style?: CSSProperties; className?: string }) {
  return (
    <section className={className} style={{ ...panel, ...style }} aria-label={title}>
      <h3 style={panelTitle}>{title}</h3>
      {children}
    </section>
  );
}

/** Score ring: the share of answers (out of 100) that named the made-up business. Decorative; the numbers are in the text. */
export function ScoreRing({ score, size = 76 }: { score: number; size?: number }) {
  const r = 15.5;
  const c = 2 * Math.PI * r;
  return (
    <svg width={size} height={size} viewBox="0 0 36 36" aria-hidden="true" focusable="false" style={{ flexShrink: 0 }}>
      <circle cx="18" cy="18" r={r} fill="none" stroke="var(--paper-400)" strokeWidth="3.5" />
      <circle cx="18" cy="18" r={r} fill="none" stroke="var(--color-accent)" strokeWidth="3.5" strokeLinecap="round" strokeDasharray={`${(score / 100) * c} ${c}`} transform="rotate(-90 18 18)" />
      <text x="18" y="20.5" textAnchor="middle" fontSize="9" fontWeight="800" fill="var(--color-text)">{score}</text>
    </svg>
  );
}

function Bar({ value, max, strong }: { value: number; max: number; strong?: boolean }) {
  return (
    <span aria-hidden="true" style={{ display: "block", height: "0.55rem", borderRadius: 999, background: "var(--paper-300)", overflow: "hidden" }}>
      <span style={{ display: "block", height: "100%", width: `${Math.max(2, (value / max) * 100)}%`, borderRadius: 999, background: strong ? "var(--color-accent)" : "var(--ink-500)" }} />
    </span>
  );
}

/**
 * A sample one-screen view of audit-style findings, with made-up data. It is
 * not a client dashboard (GrowVera does not offer one) and tells no outcome
 * story: the fixes are neutral sample actions.
 */
export default function DashboardSample() {
  const d = DASHBOARD_SAMPLE;
  const { named, score } = dashboardTotals(d);
  const perQuestion = d.totalAnswers / d.questions.length;
  const maxNamed = Math.max(...d.named.map((n) => n.answers));
  return (
    <figure style={{ ...mockCard, background: "var(--paper-200)", padding: "clamp(0.9rem, 2.5vw, 1.4rem)" }} aria-label="Sample findings screen. Example only, made-up data.">
      <div style={{ display: "flex", flexWrap: "wrap", alignItems: "center", justifyContent: "space-between", gap: "0.6rem", marginBottom: "0.9rem" }}>
        <p style={{ margin: 0, fontWeight: 800, color: "var(--color-text)" }}>
          {d.business} <span style={{ fontWeight: 500, color: "var(--color-text-muted)" }}>· made-up salon</span>
        </p>
        <SampleLabel extra="not a real business or result" />
      </div>
      <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
        <Panel title="Score">
          <div style={{ display: "flex", alignItems: "center", gap: "0.8rem" }}>
            <ScoreRing score={score} size={84} />
            <p style={{ margin: 0, fontSize: "0.9rem", color: "var(--color-text)", lineHeight: 1.45 }}>
              <b>{score}/100</b>
              <br />
              Named in {named} of {d.totalAnswers} answers
            </p>
          </div>
        </Panel>
        <Panel title="Who was named" className="md:col-span-2">
          <ul style={{ listStyle: "none", margin: 0, padding: 0, display: "grid", gap: "0.55rem" }}>
            {d.named.map((n) => (
              <li key={n.name} style={{ display: "grid", gap: "0.25rem" }}>
                <span style={{ display: "flex", justifyContent: "space-between", gap: "0.5rem", fontSize: "0.85rem", color: "var(--color-text)", fontWeight: n.isSubject ? 800 : 500 }}>
                  <span>{n.name}{n.isSubject ? " (this business)" : ""}</span>
                  <span style={{ fontFamily: mono, fontSize: "0.8rem" }}>{n.answers}</span>
                </span>
                <Bar value={n.answers} max={maxNamed} strong={n.isSubject} />
              </li>
            ))}
          </ul>
        </Panel>
        <details style={{ ...panel, gridColumn: "1 / -1" }}>
          <summary style={{ ...panelTitle, margin: 0, cursor: "pointer", minHeight: "1.75rem" }}>Question coverage: all 10 questions</summary>
          <ul className="grid grid-cols-1 sm:grid-cols-2 gap-x-6 gap-y-2" style={{ listStyle: "none", margin: "0.75rem 0 0", padding: 0 }}>
            {d.questions.map((q) => (
              <li key={q.question} style={{ display: "grid", gap: "0.25rem" }}>
                <span style={{ display: "flex", justifyContent: "space-between", gap: "0.5rem", fontSize: "0.85rem", color: "var(--color-text)" }}>
                  <span>
                    <span style={{ fontFamily: mono, fontSize: "var(--step-1)", color: "var(--color-text-muted)", textTransform: "uppercase", letterSpacing: "0.04em" }}>{q.kind}</span> {q.question}
                  </span>
                  <span style={{ fontFamily: mono, fontSize: "0.8rem", whiteSpace: "nowrap" }}>{q.named} of {perQuestion}</span>
                </span>
                <Bar value={q.named} max={perQuestion} />
              </li>
            ))}
          </ul>
        </details>
        <Panel title="Ranked fixes (sample)" style={{ gridColumn: "1 / -1" }}>
          <ol style={{ listStyle: "decimal", margin: 0, paddingLeft: "1.2rem", display: "grid", gap: "0.35rem" }}>
            {d.fixes.map((f) => (
              <li key={f} style={{ fontSize: "0.9rem", color: "var(--color-text)", lineHeight: 1.45 }}>{f}</li>
            ))}
          </ol>
        </Panel>
      </div>
      <figcaption style={{ marginTop: "0.9rem", fontSize: "0.8rem", color: "var(--color-text-muted)", lineHeight: 1.5 }}>
        A mock-up with made-up data, to show the kind of findings the Full AI Visibility Audit covers. It is not a client screen: audit findings are talked through on a short video call, and GrowVera does not offer a client dashboard.
      </figcaption>
    </figure>
  );
}
