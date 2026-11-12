import type { CSSProperties } from "react";

/** The home page's section heading, eyebrow and card styles, shared by the /how-we-check blocks. */
export const display = "var(--font-cabinet), Outfit, sans-serif";

export const h2: CSSProperties = {
  fontFamily: display,
  fontSize: "clamp(1.75rem, 3.5vw, 2.5rem)",
  fontWeight: 800,
  color: "var(--color-text)",
  letterSpacing: "-0.03em",
  lineHeight: 1.1,
  marginBottom: "1rem",
};

export const eyebrow: CSSProperties = {
  fontSize: "11px",
  textTransform: "uppercase",
  letterSpacing: "0.2em",
  fontWeight: 600,
  color: "var(--color-accent)",
  marginBottom: "0.75rem",
};

export const card: CSSProperties = {
  background: "var(--color-bg-card)",
  border: "1px solid var(--color-border)",
  borderRadius: "1rem",
  padding: "1.4rem",
};

export const muted: CSSProperties = { fontSize: "0.95rem", color: "var(--color-text-muted)", lineHeight: 1.65 };

export const section = (background?: string): CSSProperties => ({
  background,
  paddingTop: "clamp(3rem, 7vw, 6rem)",
  paddingBottom: "clamp(3rem, 7vw, 6rem)",
});
