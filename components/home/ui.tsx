import type { CSSProperties, ReactNode } from "react";
import { ArrowRight } from "@phosphor-icons/react/dist/ssr";

export const display = "var(--font-cabinet), Outfit, sans-serif";

export const h2: CSSProperties = {
  fontFamily: display,
  fontSize: "clamp(1.75rem, 3.5vw, 2.5rem)",
  fontWeight: 800,
  color: "var(--color-text)",
  letterSpacing: "-0.03em",
  lineHeight: 1.1,
  marginBottom: "0.75rem",
};

export const eyebrow: CSSProperties = {
  fontSize: "0.75rem",
  textTransform: "uppercase",
  letterSpacing: "0.14em",
  fontWeight: 700,
  color: "var(--color-accent-deep)",
  marginBottom: "0.75rem",
};

export const muted: CSSProperties = { fontSize: "1rem", color: "var(--color-text-muted)", lineHeight: 1.65, maxWidth: "40rem" };

export const primaryLink: CSSProperties = {
  display: "inline-flex",
  alignItems: "center",
  gap: "0.4rem",
  padding: "0.95rem 1.4rem",
  borderRadius: 999,
  background: "var(--color-accent)",
  color: "var(--color-on-accent)",
  fontWeight: 700,
  fontSize: "0.95rem",
  textDecoration: "none",
};

export const textLink: CSSProperties = { color: "var(--color-accent-deep)", fontWeight: 700, textUnderlineOffset: "3px" };

export function RunCheck({ href = "#check", children = "Run my free check" }: { href?: string; children?: ReactNode }) {
  return (
    <a href={href} style={primaryLink}>
      {children} <ArrowRight size={15} weight="bold" aria-hidden="true" />
    </a>
  );
}

/** Question-and-answer card. The stamp is a label, not a recorded answer time, unless the caller passes a real example date. */
export function EvidenceCard({ kicker, question, children, stamp }: { kicker: string; question?: string; children: ReactNode; stamp: string }) {
  return (
    <figure style={{ margin: 0, background: "var(--color-bg-card)", border: "1px solid var(--color-border)", borderRadius: "1rem", padding: "1rem 1.05rem", height: "100%" }}>
      <figcaption style={{ fontSize: "0.72rem", fontWeight: 700, letterSpacing: "0.08em", textTransform: "uppercase", color: "var(--color-accent-deep)", marginBottom: "0.45rem" }}>{kicker}</figcaption>
      {question ? <p style={{ fontWeight: 700, color: "var(--color-text)", marginBottom: "0.45rem" }}>&ldquo;{question}&rdquo;</p> : null}
      <div style={{ fontSize: "0.92rem", color: "var(--color-text-muted)", lineHeight: 1.6 }}>{children}</div>
      <p style={{ fontFamily: "ui-monospace, SFMono-Regular, Menlo, Consolas, monospace", fontSize: "0.75rem", color: "var(--color-text-faint)", borderTop: "1px solid var(--color-hairline)", marginTop: "0.8rem", paddingTop: "0.55rem" }}>{stamp}</p>
    </figure>
  );
}
