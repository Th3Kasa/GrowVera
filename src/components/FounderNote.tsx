import type { ReactNode } from "react";
import { SITE } from "@/lib/site";

/**
 * The founder, compact: a typographic monogram (no photo until a portrait is approved in
 * src/components/proof/slots.tsx), the name, one plain line about who does the work, and the ABN.
 */
export default function FounderNote({ children, compact = false }: { children?: ReactNode; compact?: boolean }) {
  const size = compact ? 52 : 64;
  return (
    <div data-founder="" style={{ display: "grid", gridTemplateColumns: `${size}px 1fr`, gap: "1rem", alignItems: "center" }}>
      <div
        aria-hidden="true"
        style={{
          width: size,
          height: size,
          borderRadius: "var(--radius-inner)",
          background: "var(--color-accent-deepest)",
          color: "var(--accent-200)",
          display: "grid",
          placeItems: "center",
          fontFamily: "var(--font-display)",
          fontSize: compact ? "1.35rem" : "1.6rem",
          fontWeight: 700,
          letterSpacing: "0.02em",
        }}
      >
        {SITE.founderFirstName.slice(0, 1)}
      </div>
      <div style={{ minWidth: 0 }}>
        <p style={{ margin: 0, fontFamily: "var(--font-display)", fontSize: compact ? "1.05rem" : "1.15rem", fontWeight: 700, color: "var(--color-text)", lineHeight: 1.25 }}>
          {SITE.founderFirstName}, founder of {SITE.name}
        </p>
        <p style={{ margin: "0.2rem 0 0", fontSize: "0.88rem", color: "var(--color-text-muted)", lineHeight: 1.45 }}>
          {children ?? <>Works only with Australian Solar &amp; Battery and HVAC installers · ABN {SITE.abn}</>}
        </p>
      </div>
    </div>
  );
}
