import type { ReactNode } from "react";
import Image from "next/image";
import { LinkedinLogo, GithubLogo } from "@phosphor-icons/react/dist/ssr";
import { SITE } from "@/lib/site";
import { PROOF } from "@/content/proof";

/**
 * The founder, compact. Slots, each filled from src/content/proof.ts or the caller:
 * - Avatar: PROOF.founderPhoto when set (next/image); otherwise the typographic monogram. Never a placeholder face.
 * - Name: PROOF.founderName when set; otherwise SITE.founderFirstName, followed by the company name.
 * - Second line: `children` when given; otherwise PROOF.founderBio when set (clamped to 3 lines); otherwise the
 *   default line about who it works with. The ABN is not shown here: it appears only in the footer bottom bar and on the legal pages.
 * - Social links: after the second line, icon buttons for the PROOF.socialLinks entries labelled "LinkedIn" and "GitHub"
 *   (in that order). No visible text; each link's accessible name is its label, with "(opens in a new tab)".
 * With all proof data empty, the output is exactly what it rendered before these slots existed.
 */
export default function FounderNote({ children, compact = false, href }: { children?: ReactNode; compact?: boolean; href?: string }) {
  const photo = PROOF.founderPhoto;
  const nameLine = <>{PROOF.founderName ?? SITE.founderFirstName}, founder of {SITE.name}</>;
  const size = photo ? (compact ? 64 : 96) : (compact ? 52 : 64);
  const bio = PROOF.founderBio;
  const SOCIAL_ICONS = { LinkedIn: LinkedinLogo, GitHub: GithubLogo } as const;
  const socialLinks = (["LinkedIn", "GitHub"] as const)
    .map((label) => {
      const link = PROOF.socialLinks.find((l) => l.label === label);
      return link ? { ...link, Icon: SOCIAL_ICONS[label] } : null;
    })
    .filter((l): l is NonNullable<typeof l> => l !== null);
  const secondLineStyle = { display: "block", margin: "0.2rem 0 0", fontSize: "0.95rem", color: "var(--color-text-muted)", lineHeight: 1.45 } as const;

  return (
    <div data-founder="" style={{ display: "grid", gridTemplateColumns: `${size}px 1fr`, gap: "1rem", alignItems: "center" }}>
      {photo ? (
        <Image
          src={photo.src}
          alt={photo.alt}
          width={size}
          height={size}
          sizes={`${size}px`}
          style={{ borderRadius: "50%", objectFit: "cover" }}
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
        <p style={{ margin: 0, fontFamily: "var(--font-display)", fontSize: compact ? "1.0625rem" : "1.15rem", fontWeight: 700, color: "var(--color-text)", lineHeight: 1.25 }}>
          {href ? <a href={href} className="gv-link">{nameLine}</a> : nameLine}
        </p>
        {children == null && bio ? (
          <small
            style={{
              ...secondLineStyle,
              display: "-webkit-box",
              WebkitLineClamp: 3,
              WebkitBoxOrient: "vertical",
              overflow: "hidden",
            }}
          >
            {bio}
          </small>
        ) : (
          <small style={secondLineStyle}>
            {children ?? <>Works only with Australian Solar &amp; Battery and HVAC installers</>}
          </small>
        )}
        {socialLinks.length > 0 ? (
          <p style={{ margin: "0.35rem 0 0", display: "flex", gap: "0.25rem" }}>
            {socialLinks.map(({ label, href, Icon }) => (
              <a
                key={label}
                href={href}
                target="_blank"
                rel="me noopener noreferrer"
                aria-label={`${label} (opens in a new tab)`}
                title={label}
                className="gv-founder-social"
                style={{
                  display: "inline-grid",
                  placeItems: "center",
                  width: "2.25rem",
                  height: "2.25rem",
                  borderRadius: "var(--radius-inner)",
                  color: "var(--color-text)",
                }}
              >
                <Icon size={22} weight="fill" aria-hidden="true" />
              </a>
            ))}
          </p>
        ) : null}
      </div>
    </div>
  );
}
