import type { CSSProperties } from "react";
import { SAMPLE_LABEL } from "@/lib/samplePreview";

export const mono = "ui-monospace, SFMono-Regular, Menlo, Consolas, monospace";

export const mockCard: CSSProperties = {
  margin: 0,
  background: "var(--color-bg-card)",
  border: "1px solid var(--color-border)",
  borderRadius: "1.25rem",
  boxShadow: "0 18px 48px -24px rgba(21,24,26,0.22)",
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
        borderRadius: "0.9rem",
        background: "var(--color-accent-card)",
        border: "1px solid var(--color-accent-border)",
        color: "var(--color-accent-deepest)",
        fontFamily: mono,
        fontSize: "0.72rem",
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
