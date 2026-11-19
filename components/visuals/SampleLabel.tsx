import type { CSSProperties } from "react";
import { SAMPLE_LABEL } from "@/lib/samplePreview";

export const mono = "ui-monospace, SFMono-Regular, Menlo, Consolas, monospace";

export const mockCard: CSSProperties = {
  margin: 0,
  background: "var(--color-bg-card)",
  border: "1px solid var(--color-border-strong)",
  borderRadius: "var(--radius-1)",
  overflow: "hidden",
};

/** The visible, unblurred "made-up data" label every mock carries. */
export default function SampleLabel({ extra }: { extra?: string }) {
  return (
    <p
      data-sample-label=""
      style={{
        display: "inline-flex",
        alignItems: "center",
        flexWrap: "wrap",
        gap: "0 0.4rem",
        margin: 0,
        padding: "0.3rem 0.65rem",
        borderRadius: "0.4rem",
        background: "var(--paper-300)",
        border: "1px solid var(--ink-300)",
        color: "var(--ink-800)",
        fontFamily: mono,
        fontSize: "var(--step-1)",
        fontWeight: 700,
        letterSpacing: "0.04em",
        lineHeight: 1.3,
      }}
    >
      {SAMPLE_LABEL}
      {extra ? <span style={{ fontWeight: 500 }}>· {extra}</span> : null}
    </p>
  );
}
