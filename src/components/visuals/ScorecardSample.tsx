import type { CSSProperties, ReactNode } from "react";
import { FICTIONAL_BUSINESSES, SCORECARD_SAMPLE, type ScorecardStatus } from "@/lib/samplePreview";
import SampleLabel, { mockCard, mockWrap } from "./SampleLabel";

/** A part of the Scorecard: a divider above it, no card of its own. */
const panel: CSSProperties = { padding: "1rem 0 0.25rem", borderTop: "1px solid var(--color-border)", minWidth: 0 };
const panelTitle: CSSProperties = { margin: "0 0 0.75rem", fontSize: "0.82rem", fontWeight: 600, color: "var(--color-text-muted)" };

function Panel({ title, children, className }: { title: string; children: ReactNode; className?: string }) {
  return (
    <section className={className} style={panel} aria-label={title}>
      <h3 style={panelTitle}>{title}</h3>
      {children}
    </section>
  );
}

/** Status as a small dot and a plain word, the way the real report marks it. No coloured pills. */
export const STATUS: Record<ScorecardStatus, { text: string; dot: string }> = {
  missing: { text: "Missing", dot: "#c2410c" },
  fix: { text: "Needs fix", dot: "#b45309" },
  ok: { text: "Found", dot: "var(--color-accent)" },
};

export function StatusDot({ status }: { status: ScorecardStatus }) {
  return <span aria-hidden="true" style={{ display: "inline-block", width: 7, height: 7, borderRadius: 999, background: STATUS[status].dot, flexShrink: 0 }} />;
}

/** The AI result as one mark per question asked, filled where the business was named. */
export function AnswerMarks({ named, asked }: { named: number; asked: number }) {
  return (
    <span aria-hidden="true" style={{ display: "inline-flex", gap: 3, verticalAlign: "middle" }}>
      {Array.from({ length: asked }, (_, i) => (
        <span key={i} style={{ width: 9, height: 9, borderRadius: 2, background: i < named ? "var(--color-accent)" : "transparent", border: `1px solid ${i < named ? "var(--color-accent)" : "var(--color-border-strong)"}` }} />
      ))}
    </span>
  );
}

function Bar({ value, max, strong }: { value: number; max: number; strong?: boolean }) {
  return (
    <span aria-hidden="true" style={{ display: "block", height: "0.55rem", borderRadius: 999, background: "var(--paper-200)", overflow: "hidden" }}>
      <span style={{ display: "block", height: "100%", width: `${Math.max(2, (value / max) * 100)}%`, borderRadius: 999, background: strong ? "var(--color-accent)" : "var(--ink-300)" }} />
    </span>
  );
}

/**
 * A made-up Scorecard on one screen, in the real order: website enquiry path,
 * Google profile next to nearby installers, then the bonus AI check. No outcome
 * story: the fixes are neutral sample actions.
 */
export default function ScorecardSample() {
  const d = SCORECARD_SAMPLE;
  const maxReviews = Math.max(...d.google.map((g) => g.reviews));
  const domain = Object.values(FICTIONAL_BUSINESSES).find((b) => b.name === d.business)?.domain;
  return (
    <figure style={mockWrap} aria-label={`Sample Scorecard for ${d.business}, illustrative example.`}>
      <div style={{ ...mockCard, padding: "clamp(1rem, 2.5vw, 1.5rem)" }}>
        <div style={{ margin: "0 0 0.9rem" }}>
          <p style={{ margin: 0, fontFamily: "var(--font-display)", fontWeight: 700, fontSize: "1.1rem", color: "var(--color-text)" }}>{d.business}</p>
          {domain ? <p style={{ margin: "0.15rem 0 0", fontSize: "0.8rem", color: "var(--color-text-muted)" }}>{domain}, checked on a phone</p> : null}
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-x-8 gap-y-3">
          <Panel title="1. Website enquiry path">
            <ul style={{ listStyle: "none", margin: 0, padding: 0, display: "grid", gap: "0.6rem" }}>
              {d.enquiry.map((e) => (
                <li key={e.label} style={{ display: "grid", gridTemplateColumns: "0.5rem minmax(0, 1fr) auto", columnGap: "0.6rem", alignItems: "baseline" }}>
                  <span style={{ transform: "translateY(-1px)" }}><StatusDot status={e.status} /></span>
                  <span style={{ fontSize: "0.88rem", color: "var(--color-text)", lineHeight: 1.4 }}>
                    <b style={{ fontWeight: 650 }}>{e.label}</b>
                    <br />
                    <span style={{ color: "var(--color-text-muted)" }}>{e.note}</span>
                  </span>
                  <span style={{ fontSize: "0.78rem", color: "var(--color-text-muted)", whiteSpace: "nowrap" }}>{STATUS[e.status].text}</span>
                </li>
              ))}
            </ul>
          </Panel>
          <Panel title="2. Google reviews, next to nearby installers">
            <ul style={{ listStyle: "none", margin: 0, padding: 0, display: "grid", gap: "0.55rem" }}>
              {d.google.map((g) => (
                <li key={g.name} style={{ display: "grid", gap: "0.25rem", ...(g.isSubject ? { background: "var(--color-accent-soft)", borderRadius: "0.4rem", padding: "0.35rem 0.45rem", margin: "0 -0.45rem" } : {}) }}>
                  <span style={{ display: "flex", justifyContent: "space-between", gap: "0.5rem", fontSize: "0.85rem", color: "var(--color-text)", fontWeight: g.isSubject ? 700 : 500 }}>
                    <span>{g.name}{g.isSubject ? " (this business)" : ""}</span>
                    <span style={{ fontSize: "0.8rem", whiteSpace: "nowrap" }}>{g.rating.toFixed(1)} · {g.reviews} reviews</span>
                  </span>
                  <Bar value={g.reviews} max={maxReviews} strong={g.isSubject} />
                </li>
              ))}
            </ul>
          </Panel>
          <Panel title="3. Bonus: AI assistant answers" className="md:col-span-2">
            <p style={{ margin: 0, fontSize: "0.9rem", color: "var(--color-text)", lineHeight: 1.5 }}>
              <span style={{ marginRight: "0.5rem" }}><AnswerMarks named={d.ai.named} asked={d.ai.questions} /></span>Named in <b>{d.ai.named} of {d.ai.questions}</b> questions a homeowner would ask. Named instead: {d.ai.namedInstead.join(", ")}.
            </p>
          </Panel>
          <Panel title="Fixes to look at first (sample)" className="md:col-span-2">
            <ol style={{ listStyle: "decimal", margin: 0, paddingLeft: "1.2rem", display: "grid", gap: "0.35rem" }}>
              {d.fixes.map((f) => (
                <li key={f} style={{ fontSize: "0.9rem", color: "var(--color-text)", lineHeight: 1.45 }}>{f}</li>
              ))}
            </ol>
          </Panel>
        </div>
      </div>
      <SampleLabel />
    </figure>
  );
}
