import Link from "next/link";
import { Children, isValidElement, type ReactNode } from "react";
import { h1 } from "@/components/home/ui";

/**
 * "Last updated" date per public legal page, Australian date order.
 * Change a page's date only when that page's wording changes.
 * scripts/seo-html-check.mjs checks each rendered page against this map.
 */
export const LEGAL_UPDATED = {
  privacy: "16 December 2026",
  terms: "16 December 2026",
  disclaimer: "16 December 2026",
} as const;
export type LegalPage = keyof typeof LEGAL_UPDATED;

const copy: React.CSSProperties = {
  color: "var(--color-text-body)",
  fontSize: "var(--step-2)",
  lineHeight: 1.75,
  marginBottom: "0.85rem",
  maxWidth: "68ch",
};

/** One plain-English point. `clause` is the clause number it restates, e.g. "6" (links to #clause-6). */
export type LegalSummaryItem = { text: string; clause: string; label?: string };

/** Anchor id for a clause heading: "6. Refunds and cancellation" becomes "clause-6". */
export function clauseId(title: string): string {
  const n = title.match(/^(\d+)\./);
  return n ? `clause-${n[1]}` : title.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
}

const boxStyle: React.CSSProperties = {
  border: "1px solid var(--color-border-strong)",
  borderRadius: "12px",
  background: "var(--color-bg-card)",
  padding: "1.25rem 1.4rem",
  marginBottom: "2rem",
};
const boxHeading: React.CSSProperties = {
  fontFamily: "var(--font-display)",
  fontWeight: 700,
  fontSize: "1.05rem",
  color: "var(--color-text)",
  marginBottom: "0.6rem",
};
const linkStyle: React.CSSProperties = { color: "var(--color-accent-deep)", fontWeight: 700 };

export function LegalDocument({
  page,
  title,
  lede,
  summary,
  children,
}: {
  page: LegalPage;
  title: string;
  lede: string;
  summary?: LegalSummaryItem[];
  children: ReactNode;
}) {
  const sections: string[] = [];
  Children.forEach(children, (child) => {
    if (isValidElement<{ title?: string }>(child) && typeof child.props.title === "string") sections.push(child.props.title);
  });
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
        <p style={{ ...copy, fontSize: "var(--step-3)", color: "var(--color-text)", marginBottom: "1.75rem" }}>{lede}</p>
        <LegalHub current={page} />
        {summary && summary.length > 0 && (
          <aside aria-labelledby="plain-english" style={boxStyle}>
            <h2 id="plain-english" style={boxHeading}>In plain English</h2>
            <ul style={{ margin: "0 0 0.6rem 1.2rem", padding: 0, listStyle: "disc", display: "flex", flexDirection: "column", gap: "6px", color: "var(--color-text-body)", lineHeight: 1.6 }}>
              {summary.map((item) => (
                <li key={item.clause + item.text}>
                  {item.text}{" "}
                  <a href={`#clause-${item.clause}`} style={linkStyle}>{item.label ?? `Clause ${item.clause}`}</a>
                </li>
              ))}
            </ul>
            <p style={{ color: "var(--color-text-muted)", fontSize: "0.85rem", margin: 0 }}>
              This is a short guide. The numbered clauses below are the full wording and are what applies.
            </p>
          </aside>
        )}
        {sections.length > 1 && (
          <nav aria-label="Contents" style={{ ...boxStyle, background: "transparent" }}>
            <h2 style={boxHeading}>Contents</h2>
            <ol className="legal-toc" style={{ listStyle: "none", margin: 0, padding: 0, display: "grid", gap: "6px 24px" }}>
              {sections.map((t) => (
                <li key={t}>
                  <a href={`#${clauseId(t)}`} style={linkStyle}>{t}</a>
                </li>
              ))}
            </ol>
          </nav>
        )}
        <div style={{ borderTop: "1px solid var(--color-border-strong)", marginBottom: "2.25rem" }} />
        <div style={{ display: "flex", flexDirection: "column", gap: "2.25rem" }}>{children}</div>
        <RelatedDocuments current={page} />
        </div>
      </div>
    </div>
  );
}

export function LegalSection({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section aria-labelledby={clauseId(title)}>
      <h2
        id={clauseId(title)}
        style={{
          scrollMarginTop: "6rem",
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

const HUB: { page: LegalPage; href: string; title: string; covers: string; action: string }[] = [
  {
    page: "terms",
    href: "/terms",
    title: "Terms of Service",
    covers: "Covers: services, fees and payment, refunds and cancellation, limitation of liability, the Founding Offer.",
    action: "Read the Terms of Service",
  },
  {
    page: "privacy",
    href: "/privacy",
    title: "Privacy Policy",
    covers: "Covers: what we collect, how we use it, who we share it with, cookies and your browser, your rights.",
    action: "Read the Privacy Policy",
  },
  {
    page: "disclaimer",
    href: "/disclaimer",
    title: "Disclaimer",
    covers: "Covers: no guaranteed Google ranking, no guaranteed AI-answer placement, reports are snapshots, consumer rights.",
    action: "Read the Disclaimer",
  },
];

export function LegalHub({ current }: { current: LegalPage }) {
  return (
    <nav aria-label="Legal documents" style={{ marginBottom: "2rem" }}>
      <style>{`.legal-hub{grid-template-columns:1fr}@media (min-width:768px){.legal-hub{grid-template-columns:1fr 1fr}.legal-hub li:first-child{grid-column:1 / -1}}`}</style>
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
        Legal documents
      </h2>
      <p style={{ ...copy, fontSize: "1rem", marginBottom: "1rem" }}>
        These three documents apply to the free Scorecard and to the packages. If they differ on a refund or cancellation, the Terms of Service apply.
      </p>
      <ul className="legal-hub" style={{ listStyle: "none", padding: 0, margin: 0, display: "grid", gap: "12px" }}>
        {HUB.map((d) => (
          <li
            key={d.page}
            style={{
              border: "1px solid var(--color-border-strong)",
              borderRadius: "12px",
              padding: "1rem 1.2rem",
              background: d.page === current ? "var(--color-accent-soft)" : "var(--color-bg-card)",
              display: "flex",
              flexDirection: "column",
              gap: "4px",
            }}
          >
            <h3
              style={{
                fontFamily: "var(--font-display)",
                fontWeight: 700,
                fontSize: "1.0625rem",
                color: "var(--color-text)",
                letterSpacing: "0",
                lineHeight: 1.3,
                margin: 0,
              }}
            >
              {d.title}
            </h3>
            <p style={{ color: "var(--color-text-body)", fontSize: "1rem", lineHeight: 1.6, margin: 0 }}>{d.covers}</p>
            <p style={{ color: "var(--color-text-muted)", fontSize: "0.9rem", margin: 0 }}>{`Last updated ${LEGAL_UPDATED[d.page]}`}</p>
            {d.page === current ? (
              <span aria-current="page" style={{ display: "flex", alignItems: "center", minHeight: "44px", fontWeight: 700, color: "var(--color-text)" }}>
                You are reading this document
              </span>
            ) : (
              <Link href={d.href} className="gv-btn gv-btn--ghost" style={{ alignSelf: "flex-start", marginTop: "8px", minHeight: "44px" }}>
                {d.action}
              </Link>
            )}
          </li>
        ))}
      </ul>
    </nav>
  );
}

const RELATED: { page: LegalPage; href: string; label: string; blurb: string }[] = [
  { page: "privacy", href: "/privacy", label: "Privacy Policy", blurb: "What we collect, why, and your rights." },
  { page: "terms", href: "/terms", label: "Terms of Service", blurb: "Packages, payment, cancellation and ownership." },
  { page: "disclaimer", href: "/disclaimer", label: "Disclaimer", blurb: "No guaranteed ranking or AI placement." },
];

export function RelatedDocuments({ current }: { current: LegalPage }) {
  return (
    <nav aria-label="Related documents" style={{ marginTop: "48px", paddingTop: "20px", borderTop: "1px solid var(--color-border)" }}>
      <h2 style={boxHeading}>Related documents</h2>
      <ul className="legal-related" style={{ listStyle: "none", padding: 0, margin: 0, display: "grid", gap: "12px" }}>
        {RELATED.map((r) => (
          <li key={r.page} style={{ border: "1px solid var(--color-border-strong)", borderRadius: "10px", padding: "0.9rem 1rem", background: r.page === current ? "var(--color-accent-soft)" : "var(--color-bg-card)" }}>
            {r.page === current ? (
              <span style={{ fontWeight: 700, color: "var(--color-text)" }} aria-current="page">{r.label} (this page)</span>
            ) : (
              <Link href={r.href} style={linkStyle}>{r.label}</Link>
            )}
            <span style={{ display: "block", color: "var(--color-text-muted)", fontSize: "0.9rem", marginTop: "2px" }}>{r.blurb}</span>
          </li>
        ))}
      </ul>
    </nav>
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
