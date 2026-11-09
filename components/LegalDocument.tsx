import Link from "next/link";
import type { ReactNode } from "react";

/** Shown on every public legal page. Australian date order. */
export const LEGAL_UPDATED = "9 November 2026";

const copy: React.CSSProperties = {
  color: "var(--color-text-dim)",
  fontSize: "15px",
  lineHeight: 1.8,
  marginBottom: "12px",
};

export function LegalDocument({
  title,
  lede,
  children,
}: {
  title: string;
  lede: string;
  children: ReactNode;
}) {
  return (
    <div style={{ background: "var(--color-bg)" }}>
      <div
        className="legal-doc max-w-3xl mx-auto px-4 sm:px-6 lg:px-8"
        style={{ paddingTop: "clamp(6rem, 12vw, 9rem)", paddingBottom: "clamp(4rem, 7vw, 7rem)" }}
      >
        <DraftNotice />
        <h1
          style={{
            fontFamily: "var(--font-cabinet)",
            fontWeight: 800,
            fontSize: "clamp(2rem, 5vw, 3rem)",
            letterSpacing: "-0.03em",
            color: "var(--color-text-on-light)",
            marginBottom: "10px",
          }}
        >
          {title}
        </h1>
        <p style={{ color: "var(--color-text-muted-alt)", fontSize: "14px", marginBottom: "8px" }}>
          {`Last updated: ${LEGAL_UPDATED}`}
        </p>
        <p style={{ ...copy, marginBottom: "36px", maxWidth: "40rem" }}>{lede}</p>
        <div style={{ display: "flex", flexDirection: "column", gap: "36px" }}>{children}</div>
        <LegalNav />
      </div>
    </div>
  );
}

export function DraftNotice() {
  return (
    <aside
      role="note"
      aria-label="Draft notice"
      style={{
        background: "#FFF4D6",
        border: "2px solid #8A5A00",
        color: "#3D2800",
        borderRadius: "12px",
        padding: "16px 18px",
        marginBottom: "28px",
      }}
    >
      <p style={{ fontSize: "12px", fontWeight: 800, letterSpacing: "0.16em", textTransform: "uppercase", marginBottom: "6px" }}>
        Draft
      </p>
      <p style={{ fontSize: "15px", lineHeight: 1.65, fontWeight: 700 }}>
        This is a draft pending review by a qualified Australian lawyer before launch. Do not treat it as final, and do not rely on it as legal advice, until that review is finished and GrowVera approves it for publication.
      </p>
    </aside>
  );
}

export function LegalSection({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section>
      <h2
        style={{
          fontFamily: "var(--font-cabinet)",
          fontWeight: 700,
          fontSize: "18px",
          color: "var(--color-text-on-light)",
          letterSpacing: "-0.02em",
          marginBottom: "12px",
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
