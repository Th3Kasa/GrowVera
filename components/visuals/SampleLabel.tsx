import type { CSSProperties } from "react";
import { SAMPLE_CAPTION } from "@/lib/samplePreview";

export const mono = "ui-monospace, SFMono-Regular, Menlo, Consolas, monospace";

/** Outer wrapper for a mock: the card, then its one caption below the card's edge. */
export const mockWrap: CSSProperties = { margin: 0, minWidth: 0 };

/** The white card every mock sits on: one hairline, no shadow, nothing nested inside it but dividers. */
export const mockCard: CSSProperties = {
  margin: 0,
  background: "var(--color-bg-card)",
  border: "1px solid var(--color-border-strong)",
  borderRadius: "var(--radius-1)",
  overflow: "hidden",
};

/** The single caption every mock carries, rendered below the card's outer edge. */
export default function SampleLabel() {
  return (
    <figcaption data-sample-label="" style={{ marginTop: "10px", fontSize: "11px", color: "var(--color-text-muted)", lineHeight: 1.4 }}>
      {SAMPLE_CAPTION}
    </figcaption>
  );
}
