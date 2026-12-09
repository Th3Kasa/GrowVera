import type { CSSProperties, ReactNode } from "react";
import { ArrowRight } from "@phosphor-icons/react/dist/ssr";
import { SITE } from "@/lib/site";

export const display = "var(--font-display), system-ui, sans-serif";
export const mono = "ui-monospace, SFMono-Regular, Menlo, Consolas, monospace";

/** Type scale (app/globals.css --step-*). Size is the last lever: weight, colour and spacing first. */
export const h1: CSSProperties = {
  fontFamily: display,
  fontSize: "var(--h1)",
  fontWeight: 700,
  letterSpacing: "-0.025em",
  lineHeight: 1.1,
  color: "#0a0a0a",
  margin: "0 0 var(--space-3)",
};

export const h2: CSSProperties = {
  fontFamily: display,
  fontSize: "var(--h2)",
  fontWeight: 700,
  color: "#0a0a0a",
  letterSpacing: "-0.025em",
  lineHeight: 1.1,
  margin: "0 0 var(--space-2)",
};

export const h3: CSSProperties = {
  fontFamily: display,
  fontSize: "var(--step-3)",
  fontWeight: 650,
  letterSpacing: "-0.005em",
  color: "var(--color-text)",
  lineHeight: 1.3,
  margin: "0 0 0.35rem",
};

/** Small label for table heads, form labels and captions. Not a heading kicker. */
export const label: CSSProperties = { fontSize: "var(--step-1)", fontWeight: 600, color: "var(--color-text-muted)", letterSpacing: "0.01em", margin: 0 };

/** Captions and secondary text. Never lighter than #737373. */
export const muted: CSSProperties = { fontSize: "var(--step-2)", color: "var(--color-text-muted)", lineHeight: 1.65, maxWidth: "40rem", margin: 0 };
export const lead: CSSProperties = { fontSize: "var(--step-3)", color: "#404040", lineHeight: 1.5, maxWidth: "36rem", margin: 0 };
export const body: CSSProperties = { fontSize: "var(--step-2)", color: "#404040", lineHeight: 1.65, margin: 0 };

/**
 * CTA labels by reader state, so no two positions repeat the same words.
 * The free form records a request; nothing here says it produces a result.
 */
export const CTA = {
  /** Hero: just arrived. */
  hero: "Get my free Scorecard",
  /** After the stats: mid-evaluation, testing the claim on their own business. */
  problem: "Check my own business",
  /** After the sample findings. */
  sample: "See how the Scorecard works",
  /** How it works: convinced of the method. */
  method: "Request my Scorecard",
  /** Industry pages: names the trade. */
  industry: (noun: string) => `Get a free Scorecard for my ${noun}`,
  /** Hesitating: would rather speak to a person. Goes to /book. */
  talk: `Talk to ${SITE.founderFirstName} first`,
  talkShort: `Talk to ${SITE.founderFirstName}`,
  /** Nav pill and mobile bar. */
  nav: "Free Scorecard",
  sticky: "Get my Scorecard",
} as const;

export function RunCheck({ href = "#check", children = CTA.method, variant = "primary" }: { href?: string; children?: ReactNode; variant?: "primary" | "ghost" | "light" }) {
  const cls = variant === "primary" ? "gv-btn" : variant === "ghost" ? "gv-btn gv-btn--ghost" : "gv-btn gv-btn--light";
  return (
    <a href={href} className={cls}>
      {children} <ArrowRight size={15} weight="bold" aria-hidden="true" />
    </a>
  );
}

/** "Talk to Basem first": the on-site /book page, never a new tab. */
export function BookLink({ label = CTA.talk, light = false }: { label?: string; light?: boolean }) {
  return (
    <a href={SITE.bookPath} className={light ? "gv-link gv-link--light" : "gv-link"}>
      {label}
    </a>
  );
}

/** A primary action with the secondary "talk first" link beside it. */
export function CtaRow({ href = "#check", label = CTA.method, book = true }: { href?: string; label?: ReactNode; book?: boolean }) {
  return (
    <div style={{ display: "flex", flexWrap: "wrap", gap: "1rem 1.5rem", alignItems: "center", marginTop: "var(--space-4)" }}>
      <RunCheck href={href}>{label}</RunCheck>
      {book ? <BookLink /> : null}
    </div>
  );
}

const WIDTH = { narrow: "max-w-4xl", base: "max-w-6xl", wide: "max-w-7xl" } as const;

/** Section wrapper: one vertical rhythm, an optional paper-200 band and a container width. */
export function Section({ id, labelledBy, tint = false, children, width = "base", style }: { id?: string; labelledBy: string; tint?: boolean; children: ReactNode; width?: keyof typeof WIDTH; style?: CSSProperties }) {
  return (
    <section id={id} aria-labelledby={labelledBy} style={{ background: tint ? "var(--color-bg-section)" : undefined, paddingTop: "var(--space-section)", paddingBottom: "var(--space-section)", ...style }}>
      <div className={`${WIDTH[width]} mx-auto px-4 sm:px-6 lg:px-8`}>{children}</div>
    </section>
  );
}

/** Bulleted list with a small square marker in ink, not a green dot. */
export function List({ items, dense = false }: { items: readonly string[]; dense?: boolean }) {
  return (
    <ul style={{ listStyle: "none", padding: 0, margin: 0, display: "grid", gap: dense ? "0.45rem" : "0.65rem" }}>
      {items.map((item) => (
        <li key={item} style={{ display: "flex", gap: "0.65rem", alignItems: "flex-start", fontSize: "var(--step-2)", color: "var(--color-text)", lineHeight: 1.55 }}>
          <span aria-hidden="true" style={{ flexShrink: 0, marginTop: "0.6rem", width: "0.4rem", height: "0.4rem", background: "var(--ink-700)" }} />
          <span>{item}</span>
        </li>
      ))}
    </ul>
  );
}
