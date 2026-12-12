import Link from "next/link";
import type { ReactNode } from "react";
import { h1 } from "@/components/home/ui";

/**
 * "Last updated" date per public legal page, Australian date order.
 * Change a page's date only when that page's wording changes.
 * scripts/seo-html-check.mjs checks each rendered page against this map.
 */
export const LEGAL_UPDATED = {
  privacy: "11 December 2026",
  terms: "10 December 2026",
  disclaimer: "10 December 2026",
} as const;
export type LegalPage = keyof typeof LEGAL_UPDATED;

const copy: React.CSSProperties = {
  color: "var(--color-text-body)",
  fontSize: "var(--step-2)",
  lineHeight: 1.75,
  marginBottom: "0.85rem",
  maxWidth: "68ch",
};

export function LegalDocument({
  page,
  title,
  lede,
  children,
}: {
  page: LegalPage;
  title: string;
  lede: string;
  children: ReactNode;
}) {
  return (
    <div style={{ background: "var(--color-bg)" }}>
      <div
        className="legal-doc gv-container"
        style={{ paddingTop: "clamp(6rem, 12vw, 9rem)", paddingBottom: "clamp(4rem, 7vw, 7rem)" }}
      >
        <div style={{ maxWidth: "48rem" }}>
        <h1
          style={{ ...h1, marginBottom: "10px" }}
        >
          {title}
        </h1>
        <p style={{ color: "var(--color-text-muted)", fontSize: "0.9rem", marginBottom: "1rem" }}>
          {`Last updated: ${LEGAL_UPDATED[page]}`}
        </p>
        <p style={{ ...copy, fontSize: "var(--step-3)", color: "var(--color-text)", marginBottom: "2.5rem", paddingBottom: "2rem", borderBottom: "1px solid var(--color-border-strong)" }}>{lede}</p>
        <div style={{ display: "flex", flexDirection: "column", gap: "2.25rem" }}>{children}</div>
        <LegalNav />
        </div>
      </div>
    </div>
  );
}

export function LegalSection({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section>
      <h2
        style={{
          fontFamily: "var(--font-display)",
          fontWeight: 700,
          fontSize: "1.3rem",
          color: "var(--color-text)",
          letterSpacing: "0",
          lineHeight: 1.25,
          marginBottom: "0.75rem",
        }}
      >
        {title}
      </h2>
      {children}
    </section>
  );
}

export function P({ children }: { children: ReactNode }) {
  return <p style={copy}>{children}</p>;
}

export function Ul({ children }: { children: ReactNode }) {
  return (
    <ul style={{ ...copy, margin: "0 0 12px 1.2rem", padding: 0, display: "flex", flexDirection: "column", gap: "6px" }}>
      {children}
    </ul>
  );
}

export function LegalNav() {
  const links = [
    { href: "/privacy", label: "Privacy Policy" },
    { href: "/terms", label: "Terms of Service" },
    { href: "/disclaimer", label: "Disclaimer" },
  ];
  return (
    <nav aria-label="Legal pages" style={{ marginTop: "48px", paddingTop: "20px", borderTop: "1px solid var(--color-border)" }}>
      <p style={{ ...copy, marginBottom: "8px" }}>Other legal pages</p>
      <ul style={{ display: "flex", flexWrap: "wrap", gap: "14px", listStyle: "none", padding: 0, margin: 0 }}>
        {links.map((link) => (
          <li key={link.href}>
            <Link href={link.href} style={{ color: "var(--color-accent-deep)", fontSize: "14px", fontWeight: 700 }}>
              {link.label}
            </Link>
          </li>
        ))}
      </ul>
    </nav>
  );
}
