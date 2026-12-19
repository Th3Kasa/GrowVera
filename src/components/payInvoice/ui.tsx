import type { CSSProperties, InputHTMLAttributes, ReactNode } from "react";
import { display } from "@/components/home/ui";

/** Shared look of the three Pay Invoice pages: pale page, white bordered cards, underlined fields, small square-cornered button. */
export function PayPage({ children }: { children: ReactNode }) {
  return (
    <div style={{ background: "var(--color-bg)" }}>
      <div className="gv-container" style={{ paddingTop: "clamp(7.5rem, 13vw, 12rem)", paddingBottom: "clamp(4rem, 9vw, 7.5rem)" }}>{children}</div>
    </div>
  );
}

export const payCard: CSSProperties = { background: "#fff", border: "1px solid var(--color-border)", borderRadius: "0.625rem" };
export const payHeading: CSSProperties = { fontFamily: display, fontSize: "1.25rem", fontWeight: 700, lineHeight: 1.3, color: "var(--color-text)", margin: 0 };
export const payText: CSSProperties = { fontSize: "1rem", lineHeight: 1.6, color: "var(--color-text-muted)", margin: "0.6rem 0 0" };

/** Add to .gv-btn. Webco's buttons are small, uppercase and nearly square. */
export const payButton: CSSProperties = { borderRadius: "0.25rem", minHeight: "2.75rem", padding: "0.6rem 1.15rem", fontSize: "0.875rem", letterSpacing: "0.03em", textTransform: "uppercase" };

export const payLine = "h-11 w-full appearance-none rounded-none border-0 border-b border-[#798380] bg-transparent px-0 text-[16px] text-[color:var(--color-text)] outline-none focus:border-[#0f5132] focus:shadow-[0_1px_0_0_#0f5132]";

const star = <span aria-hidden="true" style={{ color: "var(--color-danger-light)" }}>*</span>;

export function PayLabel({ children }: { children: ReactNode }) {
  return <p style={{ margin: 0, fontSize: "0.8125rem", fontWeight: 600, color: "var(--ink-600)" }}>{children} {star}</p>;
}

/** The label sits on the line, then moves above it once the field is focused or filled. The blank placeholder is what CSS tests. */
export function PayField({ id, label, suffix, ...input }: { id: string; label: string; suffix?: string } & InputHTMLAttributes<HTMLInputElement>) {
  return (
    <div style={{ paddingTop: "0.9rem" }}>
      <div className="relative">
        <input id={id} name={id} required placeholder=" " className={`peer ${payLine}`} style={suffix ? { paddingRight: "3rem" } : undefined} {...input} />
        <label htmlFor={id} className="pointer-events-none absolute left-0 top-[-0.7rem] text-[13px] leading-5 text-[color:var(--ink-600)] transition-all motion-reduce:transition-none peer-placeholder-shown:top-3 peer-placeholder-shown:text-[16px] peer-focus:top-[-0.7rem] peer-focus:text-[13px]">{label} {star}</label>
        {suffix ? <span aria-hidden="true" className="pointer-events-none absolute right-0 top-0 flex h-11 items-center text-sm" style={{ color: "var(--ink-600)" }}>{suffix}</span> : null}
      </div>
    </div>
  );
}

export function PayError({ children }: { children: ReactNode }) {
  return <p role="alert" style={{ margin: "1.25rem 0 0", padding: "0.75rem 0.9rem", borderRadius: "0.5rem", background: "var(--color-danger-soft)", color: "var(--color-danger-light)", fontSize: "0.95rem", lineHeight: 1.5 }}>{children}</p>;
}
