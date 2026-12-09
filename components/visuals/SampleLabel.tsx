import type { CSSProperties } from "react";
import { SAMPLE_CAPTION } from "@/lib/samplePreview";

export const mono = "ui-monospace, SFMono-Regular, Menlo, Consolas, monospace";

/** Outer wrapper for a mock: the card, then its one caption below the card's edge. */
export const mockWrap: CSSProperties = { margin: 0, minWidth: 0 };

/** The white card every mock sits on. */
export const mockCard: CSSProperties = {
  margin: 0,
  background: "#ffffff",
  border: "1px solid #e5e5e5",
  borderRadius: "1rem",
  boxShadow: "0 1px 2px rgba(0, 0, 0, 0.04), 0 6px 18px rgba(0, 0, 0, 0.05)",
  overflow: "hidden",
};

/** The single caption every mock carries, rendered below the card's outer edge. */
export default function SampleLabel() {
  return (
    <figcaption data-sample-label="" style={{ marginTop: "10px", fontSize: "11px", color: "#737373", lineHeight: 1.4 }}>
      {SAMPLE_CAPTION}
    </figcaption>
  );
}
