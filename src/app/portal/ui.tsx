import type { CSSProperties, ReactNode } from "react";
import { h1 } from "@/components/home/ui";
import { muted } from "@/app/admin/clients/ui";

/** Shared frame and form styles for the client portal pages (sign-in, setup, home). */
export const input: CSSProperties = {
  width: "100%",
  padding: "0.7rem 0.8rem",
  borderRadius: "0.6rem",
  border: "1px solid var(--color-border-strong)",
  background: "var(--color-bg-section)",
  color: "var(--color-text)",
  fontSize: "1rem",
  boxSizing: "border-box",
};
export const submit: CSSProperties = { padding: "0.7rem 1.4rem", borderRadius: "999px", border: "none", background: "var(--color-accent)", color: "var(--color-on-accent)", fontWeight: 700, cursor: "pointer", fontSize: "0.95rem" };
export const ghost: CSSProperties = { ...submit, background: "transparent", color: "var(--color-text)", border: "1px solid var(--color-border-strong)" };
export const fieldLabel: CSSProperties = { fontSize: "0.85rem", color: "var(--color-text-muted)", display: "block", marginBottom: "0.3rem" };
export const form: CSSProperties = { display: "flex", flexDirection: "column", gap: "0.9rem" };

export function PortalShell({ title, intro, children, wide = false }: { title: string; intro?: ReactNode; children: ReactNode; wide?: boolean }) {
  return (
    <div style={{ background: "var(--color-bg)", minHeight: "100vh", paddingTop: "clamp(5rem,8vw,6rem)", paddingBottom: "4rem" }}>
      <div className={wide ? "max-w-3xl mx-auto px-4 sm:px-6 lg:px-8" : "max-w-md mx-auto px-4 sm:px-6"}>
        <h1 style={h1}>{title}</h1>
        {intro && <p style={{ ...muted, margin: "0.4rem 0 1.25rem", lineHeight: 1.6 }}>{intro}</p>}
        {children}
      </div>
    </div>
  );
}
