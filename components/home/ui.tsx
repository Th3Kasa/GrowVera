import type { CSSProperties, ReactNode } from "react";
import { ArrowRight } from "@phosphor-icons/react/dist/ssr";
import { SITE } from "@/lib/site";

export const display = "var(--font-cabinet), Outfit, sans-serif";
export const mono = "ui-monospace, SFMono-Regular, Menlo, Consolas, monospace";

export const h2: CSSProperties = {
  fontFamily: display,
  fontSize: "clamp(1.8rem, 3.8vw, 2.75rem)",
  fontWeight: 800,
  color: "var(--color-text)",
  letterSpacing: "-0.03em",
  lineHeight: 1.08,
  marginBottom: "0.85rem",
};

/** Small mono uppercase label above a heading. */
export const eyebrow: CSSProperties = {
  fontFamily: mono,
  fontSize: "0.75rem",
  textTransform: "uppercase",
  letterSpacing: "0.12em",
  fontWeight: 700,
  color: "var(--color-accent-deep)",
  marginBottom: "0.85rem",
};

export const muted: CSSProperties = { fontSize: "1.0625rem", color: "var(--color-text-muted)", lineHeight: 1.65, maxWidth: "42rem" };

export const card: CSSProperties = {
  background: "var(--color-bg-card)",
  border: "1px solid var(--color-border)",
  borderRadius: "1.5rem",
  padding: "clamp(1.2rem, 3vw, 1.6rem)",
  boxShadow: "0 14px 40px -28px rgba(21,24,26,0.28)",
};

export const primaryLink: CSSProperties = {
  display: "inline-flex",
  alignItems: "center",
  gap: "0.45rem",
  padding: "0.95rem 1.45rem",
  borderRadius: 999,
  background: "var(--color-accent)",
  color: "var(--color-on-accent)",
  fontWeight: 700,
  fontSize: "0.98rem",
  textDecoration: "none",
};

export const textLink: CSSProperties = { color: "var(--color-accent-deep)", fontWeight: 700, textUnderlineOffset: "3px" };

export const CTA_LABEL = "Run my free AI visibility check";

export function RunCheck({ href = "#check", children = CTA_LABEL }: { href?: string; children?: ReactNode }) {
  return (
    <a href={href} style={primaryLink}>
      {children} <ArrowRight size={15} weight="bold" aria-hidden="true" />
    </a>
  );
}

export function BookLink({ label = `Book a call with ${SITE.founderFirstName}` }: { label?: string }) {
  return (
    <a href={SITE.bookingUrl} target="_blank" rel="noopener noreferrer" style={textLink}>
      {label}
      <span className="sr-only"> (opens in a new tab)</span>
    </a>
  );
}

/** The repeated primary action, with the secondary booking link beside it. */
export function CtaRow({ center = false, href }: { center?: boolean; href?: string }) {
  return (
    <div style={{ display: "flex", flexWrap: "wrap", gap: "1rem 1.5rem", alignItems: "center", justifyContent: center ? "center" : "flex-start", marginTop: "2rem" }}>
      <RunCheck href={href} />
      <BookLink />
    </div>
  );
}

/** Section wrapper: consistent spacing, an optional tinted background and a centred container. */
export function Section({ id, labelledBy, tint = false, children, narrow = false }: { id?: string; labelledBy: string; tint?: boolean; children: ReactNode; narrow?: boolean }) {
  return (
    <section id={id} aria-labelledby={labelledBy} style={{ background: tint ? "var(--color-bg-section)" : undefined, paddingTop: "clamp(3.5rem, 8vw, 6.5rem)", paddingBottom: "clamp(3.5rem, 8vw, 6.5rem)" }}>
      <div className={`${narrow ? "max-w-4xl" : "max-w-6xl"} mx-auto px-4 sm:px-6 lg:px-8`}>{children}</div>
    </section>
  );
}
