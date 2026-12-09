import type { CSSProperties, ReactNode } from "react";
import { SCORECARD_SAMPLE, type ScorecardStatus } from "@/lib/samplePreview";
import SampleLabel, { mockCard, mono } from "./SampleLabel";

const panel: CSSProperties = { background: "var(--color-bg-card)", border: "1px solid var(--color-border)", borderRadius: "0.75rem", padding: "1rem", minWidth: 0 };
const panelTitle: CSSProperties = { margin: "0 0 0.7rem", fontFamily: mono, fontSize: "var(--step-1)", fontWeight: 700, letterSpacing: "0.08em", textTransform: "uppercase", color: "var(--color-text-muted)" };

function Panel({ title, children, className }: { title: string; children: ReactNode; className?: string }) {
  return (
    <section className={className} style={panel} aria-label={title}>
      <h3 style={panelTitle}>{title}</h3>
      {children}
    </section>
  );
}

const STATUS: Record<ScorecardStatus, { text: string; bg: string }> = {
  ok: { text: "Found", bg: "var(--color-accent-card)" },
  check: { text: "Check", bg: "var(--paper-300)" },
  missing: { text: "Missing", bg: "var(--paper-400)" },
};

function Bar({ value, max, strong }: { value: number; max: number; strong?: boolean }) {
  return (
    <span aria-hidden="true" style={{ display: "block", height: "0.55rem", borderRadius: 999, background: "var(--paper-300)", overflow: "hidden" }}>
      <span style={{ display: "block", height: "100%", width: `${Math.max(2, (value / max) * 100)}%`, borderRadius: 999, background: strong ? "var(--color-accent)" : "var(--ink-500)" }} />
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
  return (
    <figure style={{ ...mockCard, background: "var(--paper-200)", padding: "clamp(0.9rem, 2.5vw, 1.4rem)" }} aria-label="Sample Scorecard. Example only, made-up data.">
      <div style={{ display: "flex", flexWrap: "wrap", alignItems: "center", justifyContent: "space-between", gap: "0.6rem", marginBottom: "0.9rem" }}>
        <p style={{ margin: 0, fontWeight: 800, color: "var(--color-text)" }}>
          {d.business} <span style={{ fontWeight: 500, color: "var(--color-text-muted)" }}>· made-up installer</span>
        </p>
        <SampleLabel extra="not a real business or result" />
      </div>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
        <Panel title="1. Website enquiry path">
          <ul style={{ listStyle: "none", margin: 0, padding: 0, display: "grid", gap: "0.6rem" }}>
            {d.enquiry.map((e) => (
              <li key={e.label} style={{ display: "grid", gridTemplateColumns: "4.5rem 1fr", gap: "0.6rem", alignItems: "start" }}>
                <span style={{ fontFamily: mono, fontSize: "var(--step-1)", fontWeight: 700, textAlign: "center", padding: "0.15rem 0.3rem", borderRadius: "0.35rem", background: STATUS[e.status].bg, color: "var(--color-text)" }}>{STATUS[e.status].text}</span>
                <span style={{ fontSize: "0.88rem", color: "var(--color-text)", lineHeight: 1.4 }}>
                  <b style={{ fontWeight: 650 }}>{e.label}</b>
                  <br />
                  <span style={{ color: "var(--color-text-muted)" }}>{e.note}</span>
                </span>
              </li>
            ))}
          </ul>
        </Panel>
        <Panel title="2. Google reviews, next to nearby installers">
          <ul style={{ listStyle: "none", margin: 0, padding: 0, display: "grid", gap: "0.55rem" }}>
            {d.google.map((g) => (
              <li key={g.name} style={{ display: "grid", gap: "0.25rem" }}>
                <span style={{ display: "flex", justifyContent: "space-between", gap: "0.5rem", fontSize: "0.85rem", color: "var(--color-text)", fontWeight: g.isSubject ? 800 : 500 }}>
                  <span>{g.name}{g.isSubject ? " (this business)" : ""}</span>
                  <span style={{ fontFamily: mono, fontSize: "0.8rem", whiteSpace: "nowrap" }}>{g.rating.toFixed(1)} · {g.reviews} reviews</span>
                </span>
                <Bar value={g.reviews} max={maxReviews} strong={g.isSubject} />
              </li>
            ))}
          </ul>
        </Panel>
        <Panel title="3. Bonus: AI assistant answers" className="md:col-span-2">
          <p style={{ margin: 0, fontSize: "0.9rem", color: "var(--color-text)", lineHeight: 1.5 }}>
            Named in <b>{d.ai.named} of {d.ai.questions}</b> customer-style questions. Named instead: {d.ai.namedInstead.join(", ")}.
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
      <figcaption style={{ marginTop: "0.9rem", fontSize: "0.8rem", color: "var(--color-text-muted)", lineHeight: 1.5 }}>
        A mock-up with made-up data, to show what the free Scorecard covers. It does not time how fast a business replies to enquiries; we ask about that on the call.
      </figcaption>
    </figure>
  );
}
