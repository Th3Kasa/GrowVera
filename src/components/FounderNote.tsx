import type { ReactNode } from "react";
import Image from "next/image";
import { SITE } from "@/lib/site";
import { PROOF } from "@/content/proof";

/**
 * The founder, compact. Slots, each filled from src/content/proof.ts or the caller:
 * - Avatar: PROOF.founderPhoto when set (next/image); otherwise the typographic monogram. Never a placeholder face.
 * - Name: PROOF.founderName when set; otherwise SITE.founderFirstName, followed by the company name.
 * - Second line: `children` when given; otherwise PROOF.founderBio when set (clamped to 3 lines); otherwise the
 *   default line about who does the work, with the ABN.
 * - LinkedIn: a link after the second line, when PROOF.socialLinks has a "LinkedIn" entry.
 * With all proof data empty, the output is exactly what it rendered before these slots existed.
 */
export default function FounderNote({ children, compact = false }: { children?: ReactNode; compact?: boolean }) {
  const size = compact ? 52 : 64;
  const photo = PROOF.founderPhoto;
  const bio = PROOF.founderBio;
  const linkedIn = PROOF.socialLinks.find((l) => l.label === "LinkedIn");
  const secondLineStyle = { margin: "0.2rem 0 0", fontSize: "0.88rem", color: "var(--color-text-muted)", lineHeight: 1.45 } as const;

  return (
    <div data-founder="" style={{ display: "grid", gridTemplateColumns: `${size}px 1fr`, gap: "1rem", alignItems: "center" }}>
      {photo ? (
        <Image
          src={photo.src}
          alt={photo.alt}
          width={size}
          height={size}
          style={{ borderRadius: "var(--radius-inner)", objectFit: "cover" }}
        />
      ) : (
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
      )}
      <div style={{ minWidth: 0 }}>
        <p style={{ margin: 0, fontFamily: "var(--font-display)", fontSize: compact ? "1.05rem" : "1.15rem", fontWeight: 700, color: "var(--color-text)", lineHeight: 1.25 }}>
          {PROOF.founderName ?? SITE.founderFirstName}, founder of {SITE.name}
        </p>
        {children == null && bio ? (
          <p
            style={{
              ...secondLineStyle,
              display: "-webkit-box",
              WebkitLineClamp: 3,
              WebkitBoxOrient: "vertical",
              overflow: "hidden",
            }}
          >
            {bio}
          </p>
        ) : (
          <p style={secondLineStyle}>
            {children ?? <>Works only with Australian Solar &amp; Battery and HVAC installers · ABN {SITE.abn}</>}
          </p>
        )}
        {linkedIn ? (
          <p style={{ margin: "0.2rem 0 0" }}>
            <a href={linkedIn.href} target="_blank" rel="me noopener noreferrer" className="gv-link" style={{ fontSize: "0.88rem" }}>
              LinkedIn<span className="sr-only"> (opens in a new tab)</span>
            </a>
          </p>
        ) : null}
      </div>
    </div>
  );
}
