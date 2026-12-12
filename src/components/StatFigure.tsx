import type { CSSProperties } from "react";
import type { PublicStat } from "@/lib/publicStats";
import CountUp from "@/components/motion/CountUp";

const display = "var(--font-display), system-ui, sans-serif";

/**
 * One published figure with its source link, date and scope, always together
 * (src/lib/publicStats.ts). scripts/pricing-check.ts fails a page that shows a
 * figure without its source link. "note" is the compact form for a figure
 * that sits beside a form field.
 */
export default function StatFigure({ stat, size = "large", style }: { stat: PublicStat; size?: "large" | "small" | "note"; style?: CSSProperties }) {
  return (
    <div style={style} data-stat={stat.id}>
      <p style={{ fontFamily: display, fontSize: size === "large" ? "clamp(3rem, 2.5rem + 2.5vw, 4.75rem)" : size === "small" ? "var(--step-6)" : "var(--step-3)", fontWeight: 700, letterSpacing: "-0.015em", lineHeight: 1, color: "var(--color-text)", margin: "0 0 0.5rem" }}><CountUp text={stat.figure} /></p>
      <p style={{ fontSize: size === "note" ? "0.9rem" : "var(--step-2)", color: "var(--color-text-body)", lineHeight: 1.55, margin: 0 }}>{stat.text}</p>
      <p style={{ fontSize: "0.85rem", color: "var(--color-text-muted)", lineHeight: 1.5, margin: "0.5rem 0 0" }}>
        Source:{" "}
        <a href={stat.url} target="_blank" rel="noopener noreferrer" className="gv-link" style={{ fontWeight: 600 }}>
          {stat.source}
          <span className="sr-only"> (opens in a new tab)</span>
        </a>
        , {stat.date}. {stat.scope}
      </p>
    </div>
  );
}
