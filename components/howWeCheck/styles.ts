import type { CSSProperties } from "react";

/** The home page's section heading and card styles, shared by the /how-we-check blocks. */
export const display = "var(--font-display), system-ui, sans-serif";

export const h2: CSSProperties = {
  fontFamily: display,
  fontSize: "var(--h2)",
  fontWeight: 700,
  color: "var(--color-text)",
  letterSpacing: "-0.025em",
  lineHeight: 1.1,
  marginBottom: "1rem",
};


export const card: CSSProperties = {
  background: "var(--color-bg-card)",
  border: "1px solid var(--color-border-strong)",
  borderRadius: "var(--radius-1)",
  padding: "1.4rem",
};

export const muted: CSSProperties = { fontSize: "0.95rem", color: "var(--color-text-muted)", lineHeight: 1.65 };

export const section = (background?: string): CSSProperties => ({
  background,
  paddingTop: "var(--space-section)",
  paddingBottom: "var(--space-section)",
});
