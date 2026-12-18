import type { ReactNode } from "react";
import Image from "next/image";
import { LinkedinLogo, Phone } from "@phosphor-icons/react/dist/ssr";
import { SITE } from "@/lib/site";
import { PROOF } from "@/content/proof";

/**
 * The founder, compact. Slots, each filled from src/content/proof.ts or the caller:
 * - Avatar: PROOF.founderPhoto when set (next/image); otherwise the typographic monogram. Never a placeholder face.
 * - Name: PROOF.founderName when set; otherwise SITE.founderFirstName, followed by the company name.
 * - Second line: `children` when given; otherwise PROOF.founderBio when set (clamped to 3 lines); otherwise the
 *   default line about who it works with. The ABN is not shown here: it appears only in the footer bottom bar and on the legal pages.
 * - Contact links: after the second line, the PROOF.socialLinks entry labelled "LinkedIn" (new tab) and a click-to-call
 *   phone button (SITE.phone). GitHub is not shown (redesign, Dec 2026: trade owners read it as a coder's side project).
 *   No visible text; each link's accessible name says where it goes.
 * With all proof data empty, the output is exactly what it rendered before these slots existed.
 */
export default function FounderNote({ children, compact = false, href }: { children?: ReactNode; compact?: boolean; href?: string }) {
  const photo = PROOF.founderPhoto;
  const nameLine = <>{PROOF.founderName ?? SITE.founderFirstName}, founder of {SITE.name}</>;
  const size = photo ? (compact ? 136 : 192) : (compact ? 52 : 64);
  const bio = PROOF.founderBio;
  const linkedIn = PROOF.socialLinks.find((l) => l.label === "LinkedIn");
  const socialLinks = [
    ...(linkedIn ? [{ label: "LinkedIn", aria: "LinkedIn (opens in a new tab)", href: linkedIn.href, Icon: LinkedinLogo, external: true }] : []),
    { label: `Call ${SITE.phone}`, aria: `Call ${SITE.founderFirstName} on ${SITE.phone}`, href: SITE.phoneHref, Icon: Phone, external: false },
  ];
  const secondLineStyle = { margin: "0.2rem 0 0", fontSize: "0.88rem", color: "var(--color-text-muted)", lineHeight: 1.45 } as const;

  return (
    <div data-founder="" style={{ display: "grid", gridTemplateColumns: `${size}px 1fr`, gap: "1rem", alignItems: "center" }}>
      {photo ? (
        <Image
          src={photo.src}
          alt={photo.alt}
          width={size}
          height={size}
          sizes={`${size}px`}
          quality={90}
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
        <p style={{ margin: 0, fontFamily: "var(--font-display)", fontSize: compact ? "1.05rem" : "1.15rem", fontWeight: 700, color: "var(--color-text)", lineHeight: 1.25 }}>
          {href ? <a href={href} className="gv-link">{nameLine}</a> : nameLine}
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
            {children ?? <>Works only with Australian Solar &amp; Battery and HVAC installers</>}
          </p>
        )}
        {socialLinks.length > 0 ? (
          <p style={{ margin: "0.35rem 0 0", display: "flex", gap: "0.25rem" }}>
            {socialLinks.map(({ label, aria, href, Icon, external }) => (
              <a
                key={label}
                href={href}
                {...(external ? { target: "_blank", rel: "me noopener noreferrer" } : {})}
                aria-label={aria}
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
