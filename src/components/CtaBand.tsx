import type { ReactNode } from "react";
import { ArrowRight } from "@phosphor-icons/react/dist/ssr";

interface CtaLink { label: string; href: string }

/**
 * Full-width dark-green closing band before the footer (redesign, Dec 2026, V1/V2 mockups):
 * a heading, an optional line, an amber primary button and an optional white secondary.
 * Copy is passed in by each page and must already pass src/lib/claims.ts.
 */
export default function CtaBand({ title, sub, primary, secondary, children, id }: { title: ReactNode; sub?: ReactNode; primary: CtaLink; secondary?: CtaLink; children?: ReactNode; id?: string }) {
  return (
    <section id={id} className="gv-band gv-on-dark" aria-labelledby={id ? `${id}-title` : undefined}>
      <div className="gv-container" style={{ paddingBlock: "clamp(3rem, 2rem + 3vw, 4.5rem)", textAlign: "center" }}>
        <h2 id={id ? `${id}-title` : undefined} style={{ fontFamily: "var(--font-display)", fontSize: "clamp(1.6rem, 1.2rem + 1.4vw, 2.4rem)", fontWeight: 800, letterSpacing: "-0.02em", lineHeight: 1.12, color: "#fff", margin: "0 auto", maxWidth: "46rem" }}>{title}</h2>
        {sub && <p style={{ margin: "0.85rem auto 0", maxWidth: "38rem", color: "var(--color-on-dark-92)", fontSize: "var(--step-2)", lineHeight: 1.6 }}>{sub}</p>}
        <div style={{ display: "flex", flexWrap: "wrap", gap: "0.75rem", justifyContent: "center", marginTop: "1.75rem" }}>
          <a href={primary.href} className="gv-btn">{primary.label} <ArrowRight size={15} weight="bold" aria-hidden="true" /></a>
          {secondary && <a href={secondary.href} className="gv-btn gv-btn--light">{secondary.label}</a>}
        </div>
        {children}
      </div>
    </section>
  );
}
