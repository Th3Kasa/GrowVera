import type { CSSProperties, ReactNode } from "react";
import { DASHBOARD_SAMPLE, dashboardTotals } from "@/lib/samplePreview";
import SampleLabel, { mockCard, mono } from "./SampleLabel";
import { ScoreRing } from "./ScoreCard";

const panel: CSSProperties = { background: "var(--color-bg-card)", border: "1px solid var(--color-border)", borderRadius: "1rem", padding: "1rem", minWidth: 0 };
const panelTitle: CSSProperties = { margin: "0 0 0.7rem", fontFamily: mono, fontSize: "0.72rem", fontWeight: 700, letterSpacing: "0.08em", textTransform: "uppercase", color: "var(--color-text-muted)" };

function Panel({ title, children, style }: { title: string; children: ReactNode; style?: CSSProperties }) {
  return (
    <section style={{ ...panel, ...style }} aria-label={title}>
      <h3 style={panelTitle}>{title}</h3>
      {children}
    </section>
  );
}

/** Line through the named-per-run counts. Decorative; the counts are listed beside it. */
function Sparkline({ values, max }: { values: number[]; max: number }) {
  const w = 120;
  const h = 40;
  const step = values.length > 1 ? w / (values.length - 1) : w;
  const points = values.map((v, i) => `${(i * step).toFixed(1)},${(h - (v / max) * h).toFixed(1)}`).join(" ");
  return (
    <svg width={w} height={h + 6} viewBox={`0 -3 ${w} ${h + 6}`} aria-hidden="true" focusable="false" style={{ overflow: "visible", maxWidth: "100%" }}>
      <polyline points={points} fill="none" stroke="var(--color-accent)" strokeWidth="2.5" strokeLinejoin="round" strokeLinecap="round" />
      {values.map((v, i) => (
        <circle key={i} cx={i * step} cy={h - (v / max) * h} r="3.5" fill="var(--color-bg-card)" stroke="var(--color-accent)" strokeWidth="2" />
      ))}
    </svg>
  );
}

function Bar({ value, max, strong }: { value: number; max: number; strong?: boolean }) {
  return (
    <span aria-hidden="true" style={{ display: "block", height: "0.55rem", borderRadius: 999, background: "var(--color-bg-subtle)", overflow: "hidden" }}>
      <span style={{ display: "block", height: "100%", width: `${Math.max(2, (value / max) * 100)}%`, borderRadius: 999, background: strong ? "var(--color-accent)" : "var(--color-accent-muted)" }} />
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
    <figure style={{ ...mockCard, background: "var(--color-bg-section)", padding: "clamp(0.9rem, 2.5vw, 1.4rem)" }} aria-label="Sample findings screen. Example only, made-up data.">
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
        <Panel title="Named per run">
          <div style={{ display: "flex", alignItems: "center", gap: "0.9rem", flexWrap: "wrap" }}>
            <Sparkline values={d.namedPerRun} max={d.answersPerRun / 2} />
            <ul style={{ listStyle: "none", margin: 0, padding: 0, fontSize: "0.85rem", color: "var(--color-text)", lineHeight: 1.5 }}>
              {d.namedPerRun.map((n, i) => (
                <li key={i}>Run {i + 1}: {n} of {d.answersPerRun}</li>
              ))}
            </ul>
          </div>
          <p style={{ margin: "0.5rem 0 0", fontSize: "0.78rem", color: "var(--color-text-muted)", lineHeight: 1.4 }}>Each question is asked 3 times, because answers can change from one run to the next.</p>
        </Panel>
        <Panel title="Who was named">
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
        <Panel title="Question coverage" style={{ gridColumn: "1 / -1" }}>
          <ul className="grid grid-cols-1 sm:grid-cols-2 gap-x-6 gap-y-2" style={{ listStyle: "none", margin: 0, padding: 0 }}>
            {d.questions.map((q) => (
              <li key={q.question} style={{ display: "grid", gap: "0.25rem" }}>
                <span style={{ display: "flex", justifyContent: "space-between", gap: "0.5rem", fontSize: "0.85rem", color: "var(--color-text)" }}>
                  <span>
                    <span style={{ fontFamily: mono, fontSize: "0.7rem", color: "var(--color-text-muted)", textTransform: "uppercase", letterSpacing: "0.04em" }}>{q.kind}</span> {q.question}
                  </span>
                  <span style={{ fontFamily: mono, fontSize: "0.8rem", whiteSpace: "nowrap" }}>{q.named} of {perQuestion}</span>
                </span>
                <Bar value={q.named} max={perQuestion} />
              </li>
            ))}
          </ul>
        </Panel>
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
