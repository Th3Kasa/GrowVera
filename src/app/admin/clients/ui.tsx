import type { CSSProperties, ReactNode } from "react";

/** Shared look for /admin/clients pages: the same tokens as /admin/queue. */

export const panel: CSSProperties = {
  background: "var(--color-bg-card)",
  border: "1px solid var(--color-border)",
  borderRadius: "1rem",
  padding: "1.25rem",
  marginBottom: "1.25rem",
};
export const eyebrow: CSSProperties = {
  fontSize: "0.72rem",
  textTransform: "uppercase",
  letterSpacing: "0.12em",
  color: "var(--color-text-faint)",
  marginBottom: "0.75rem",
};
export const field: CSSProperties = {
  width: "100%",
  padding: "0.55rem 0.7rem",
  borderRadius: "0.6rem",
  border: "1px solid var(--color-border-strong)",
  background: "var(--color-bg-section)",
  color: "var(--color-text)",
  fontSize: "0.85rem",
  boxSizing: "border-box",
};
export const buttonBase: CSSProperties = {
  padding: "0.5rem 1rem",
  borderRadius: "999px",
  fontSize: "0.82rem",
  fontWeight: 700,
  cursor: "pointer",
  border: "1px solid var(--color-border-strong)",
  background: "transparent",
  color: "var(--color-text-muted)",
};
export const primary: CSSProperties = { ...buttonBase, background: "var(--color-accent)", color: "var(--color-on-accent)", border: "none" };
export const muted: CSSProperties = { fontSize: "0.85rem", color: "var(--color-text-muted)" };
export const label: CSSProperties = { fontSize: "0.78rem", color: "var(--color-text-faint)", display: "block", marginBottom: "0.2rem" };
export const grid: CSSProperties = { display: "grid", gridTemplateColumns: "repeat(auto-fill,minmax(13rem,1fr))", gap: "0.7rem" };

export function Notice({ tone, children }: { tone: "ok" | "error"; children: ReactNode }) {
  const style: CSSProperties =
    tone === "ok"
      ? { background: "var(--color-accent-soft)", border: "1px solid var(--color-accent-glow)", color: "var(--color-accent)" }
      : { background: "var(--color-danger-soft)", border: "1px solid var(--color-danger-border-strong)", color: "var(--color-danger-light)" };
  return <div style={{ ...style, borderRadius: "0.85rem", padding: "0.85rem 1.1rem", marginBottom: "1.25rem", fontSize: "0.85rem", wordBreak: "break-word" }}>{children}</div>;
}

export function Stat({ label: l, value, tone }: { label: string; value: string | number; tone?: "warn" }) {
  return (
    <div style={{ background: "var(--color-bg-section)", border: "1px solid var(--color-hairline)", borderRadius: "0.75rem", padding: "0.7rem 1rem", minWidth: "7rem" }}>
      <p style={{ fontFamily: "var(--font-display)", fontSize: "1.3rem", fontWeight: 800, color: tone === "warn" ? "var(--color-danger)" : "var(--color-accent)" }}>{value}</p>
      <p style={{ fontSize: "0.76rem", color: "var(--color-text-muted)" }}>{l}</p>
    </div>
  );
}

export function Unavailable() {
  return (
    <div style={panel}>
      <p style={eyebrow}>Not available here</p>
      <p style={{ ...muted, lineHeight: 1.6 }}>
        The client CRM lives in D1: it needs <code>CRM_BACKEND=d1</code> and the 0017 migration applied (<code>npm run d1:migrate</code>, run by the owner).
      </p>
    </div>
  );
}

export const aud = (n: number): string => `A$${n.toLocaleString("en-AU", { maximumFractionDigits: 0 })}`;
