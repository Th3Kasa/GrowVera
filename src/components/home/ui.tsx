import type { CSSProperties, ReactNode } from "react";
import { ArrowRight } from "@phosphor-icons/react/dist/ssr";
import { SITE } from "@/lib/site";
import LoopVideo from "@/components/motion/LoopVideo";

export const display = "var(--font-display), system-ui, sans-serif";
export const mono = "ui-monospace, SFMono-Regular, Menlo, Consolas, monospace";

/** Type scale (src/app/globals.css --step-*). Size is the last lever: weight, colour and spacing first. */
export const h1: CSSProperties = {
  fontFamily: display,
  fontSize: "var(--h1)",
  fontWeight: 700,
  letterSpacing: "-0.015em",
  lineHeight: 1.04,
  color: "var(--color-text)",
  margin: "0 0 var(--space-3)",
};

export const h2: CSSProperties = {
  fontFamily: display,
  fontSize: "var(--h2)",
  fontWeight: 700,
  color: "var(--color-text)",
  letterSpacing: "-0.01em",
  lineHeight: 1.08,
  margin: "0 0 var(--space-2)",
};

export const h3: CSSProperties = {
  fontFamily: display,
  fontSize: "var(--step-3)",
  fontWeight: 600,
  letterSpacing: "0",
  color: "var(--color-text)",
  lineHeight: 1.3,
  margin: "0 0 0.35rem",
};

/** Small label for table heads, form labels and captions. Not a heading kicker. */
export const label: CSSProperties = { fontSize: "var(--step-1)", fontWeight: 600, color: "var(--color-text-muted)", letterSpacing: "0.01em", margin: 0 };

/** Captions and secondary text. Never lighter than #737373. */
export const muted: CSSProperties = { fontSize: "var(--step-2)", color: "var(--color-text-muted)", lineHeight: 1.65, maxWidth: "40rem", margin: 0 };
export const lead: CSSProperties = { fontSize: "var(--step-3)", color: "var(--color-text-body)", lineHeight: 1.5, maxWidth: "36rem", margin: 0 };
export const body: CSSProperties = { fontSize: "var(--step-2)", color: "var(--color-text-body)", lineHeight: 1.65, margin: 0 };

/**
 * CTA labels by reader state, so no two positions repeat the same words.
 * The free form records a request; nothing here says it produces a result.
 */
export const CTA = {
  /** Hero: just arrived. */
  hero: "Get my free Scorecard",
  /** After the stats: mid-evaluation, testing the claim on their own business. */
  problem: "Get my free Scorecard",
  /** After the sample findings. */
  sample: "See how the Scorecard works",
  /** How it works: convinced of the method. */
  method: "Get my free Scorecard",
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
      {children}
      <ArrowRight size={15} weight="bold" aria-hidden="true" />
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

/**
 * Section wrapper: one container (.gv-container, 72rem), one vertical rhythm and an
 * optional paper-200 band. `width="narrow"` keeps the same container and left edge but
 * caps the content at 48rem, so a prose section still lines up with its neighbours.
 */
export function Section({ id, labelledBy, tint = false, children, width = "base", style }: { id?: string; labelledBy: string; tint?: boolean; children: ReactNode; width?: "narrow" | "base" | "wide"; style?: CSSProperties }) {
  return (
    <section id={id} aria-labelledby={labelledBy} className="gv-section" data-tint={tint ? "" : undefined} style={{ background: tint ? "var(--color-bg-section)" : undefined, ...style }}>
      <div className="gv-container">{width === "narrow" ? <div style={{ maxWidth: "48rem" }}>{children}</div> : children}</div>
    </section>
  );
}

/** Short sentence-case marker above a section heading. One per section. */
export function Eyebrow({ children }: { children: ReactNode }) {
  return <p className="gv-eyebrow">{children}</p>;
}

/** Section heading block: optional eyebrow, the h2 and an optional intro line, capped for reading. */
export function SectionHead({ id, eyebrow, title, intro, light = false, center = false }: { id: string; eyebrow?: string; title: ReactNode; intro?: ReactNode; light?: boolean; center?: boolean }) {
  return (
    <div style={{ maxWidth: "44rem", marginBottom: "var(--space-4)", ...(center ? { marginInline: "auto", textAlign: "center" } : {}) }}>
      {eyebrow ? <Eyebrow>{eyebrow}</Eyebrow> : null}
      <h2 id={id} style={{ ...h2, ...(light ? { color: "#fff" } : {}) }}>{title}</h2>
      {intro ? <p style={{ ...lead, fontSize: "var(--step-2)", color: light ? "var(--color-on-dark-92)" : "var(--color-text-body)", ...(center ? { marginInline: "auto" } : {}) }}>{intro}</p> : null}
    </div>
  );
}

/** Bulleted list with a small square marker in ink, not a green dot. */
/** A section head with one character loop beside it (docs/design-loop/bar.md, mechanism 1). */
export function CastHead({ loop, side = "right", wide = false, ratio = "1 / 1", ...head }: { loop: string; side?: "left" | "right"; wide?: boolean; ratio?: string } & Parameters<typeof SectionHead>[0]) {
  return (
    <div className="gv-cast-head" data-side={side} data-wide={wide ? "" : undefined}>
      <SectionHead {...head} />
      <LoopVideo name={loop} ratio={ratio} className="gv-loop-soft" />
    </div>
  );
}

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
