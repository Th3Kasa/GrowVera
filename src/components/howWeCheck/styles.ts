import type { CSSProperties } from "react";
import { h2 as baseH2 } from "@/components/home/ui";

/** The /how-we-check blocks use the home page's heading and card styles (src/components/home/ui.tsx). */
export { display } from "@/components/home/ui";

export const h2: CSSProperties = { ...baseH2, marginBottom: "1rem" };

export const card: CSSProperties = {
  background: "var(--color-bg-card)",
  border: "1px solid var(--color-border-strong)",
  borderRadius: "var(--radius-1)",
  padding: "clamp(1.25rem, 3vw, 1.6rem)",
};

export const muted: CSSProperties = { fontSize: "var(--step-2)", color: "var(--color-text-muted)", lineHeight: 1.65 };

/** Section background only; vertical rhythm comes from the .gv-section class. */
export const section = (background?: string): CSSProperties => ({ background });
