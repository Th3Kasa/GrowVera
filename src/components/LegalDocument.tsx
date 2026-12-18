import Link from "next/link";
import { Children, isValidElement, type ReactNode } from "react";
import { PhoneIcon, EnvelopeSimpleIcon, ArrowRightIcon } from "@phosphor-icons/react/dist/ssr";
import { SITE } from "@/lib/site";

/**
 * "Last updated" date per public legal page, Australian date order.
 * Change a page's date only when that page's wording changes.
 * scripts/seo-html-check.mjs checks each rendered page against this map.
 */
export const LEGAL_UPDATED = {
  privacy: "17 December 2026",
  terms: "18 December 2026",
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

const sideCard: React.CSSProperties = {
  border: "1px solid var(--color-border-strong)",
  borderRadius: "14px",
  background: "var(--color-bg-card)",
  padding: "1.25rem",
};
const kicker: React.CSSProperties = {
  display: "block",
  margin: "0 0 0.75rem",
  fontFamily: "var(--font-display)",
  fontSize: "0.8rem",
  fontWeight: 700,
  letterSpacing: "0.12em",
  textTransform: "uppercase",
  color: "var(--color-text-muted)",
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
        <div className="grid grid-cols-1 gap-10 lg:grid-cols-[16rem_minmax(0,1fr)] lg:gap-14">
          <div className="flex flex-col gap-6 lg:sticky lg:top-24 lg:self-start">
            <LegalHub current={page} />
            {sections.length > 1 && (
              <nav aria-label="Contents" style={sideCard}>
                <span style={kicker}>Contents</span>
                <ol className="legal-toc" style={{ listStyle: "none", margin: 0, padding: 0, display: "flex", flexDirection: "column", gap: "4px" }}>
                  {sections.map((t) => (
                    <li key={t}>
                      <a
                        href={`#${clauseId(t)}`}
                        style={{ display: "block", padding: "6px 8px", borderRadius: "8px", color: "var(--color-text-body)", fontSize: "0.95rem", lineHeight: 1.4, textDecoration: "none" }}
                      >
                        {t}
                      </a>
                    </li>
                  ))}
                </ol>
              </nav>
            )}
          </div>

          {/* A div, not main: the root layout already renders <main id="content">. */}
          <div style={{ minWidth: 0 }}>
            <h1
              style={{
                fontFamily: "var(--font-display)",
                fontSize: "clamp(2.6rem, 5vw, 3.75rem)",
                fontWeight: 800,
                letterSpacing: "-0.03em",
                lineHeight: 1.05,
                color: "var(--color-text)",
                margin: "0 0 0.75rem",
              }}
            >
              <span className="gv-mark">{title}</span>
            </h1>
            <p style={{ color: "var(--color-text-muted)", fontSize: "0.95rem", marginBottom: "1.25rem" }}>
              {`Last updated: ${LEGAL_UPDATED[page]}`}
            </p>
            <p style={{ ...copy, fontSize: "var(--step-3)", color: "var(--color-text)", marginBottom: "1.75rem" }}>{lede}</p>
            {summary && summary.length > 0 && (
              <aside
                aria-labelledby="plain-english"
                className="gv-card"
                style={{ borderLeft: "5px solid var(--color-accent)", borderRadius: "14px", padding: "1.4rem 1.5rem", marginBottom: "2.5rem", background: "var(--paper-200)" }}
              >
                <h2
                  id="plain-english"
                  style={{ fontFamily: "var(--font-display)", fontWeight: 700, fontSize: "1.25rem", color: "var(--color-text)", margin: "0 0 0.75rem" }}
                >
                  In plain English
                </h2>
                <ul style={{ listStyle: "none", margin: "0 0 0.75rem", padding: 0, display: "flex", flexDirection: "column", gap: "8px", color: "var(--color-text-body)", lineHeight: 1.6 }}>
                  {summary.map((item) => (
                    <li key={item.clause + item.text} style={{ display: "flex", gap: "0.6rem" }}>
                      <span aria-hidden="true" style={{ color: "var(--color-accent-deep)", fontWeight: 700 }}>✓</span>
                      <span>
                        {item.text}{" "}
                        <a href={`#clause-${item.clause}`} style={linkStyle}>{item.label ?? `Clause ${item.clause}`}</a>
                      </span>
                    </li>
                  ))}
                </ul>
                <p style={{ color: "var(--color-text-muted)", fontSize: "0.85rem", margin: 0 }}>
                  This is a short guide. The numbered clauses below are the full wording and are what applies.
                </p>
              </aside>
            )}
            <div style={{ borderTop: "1px solid var(--color-border-strong)", marginBottom: "2.25rem" }} />
            <div style={{ display: "flex", flexDirection: "column", gap: "2.25rem" }}>{children}</div>
            <ContactStrip />
            <RelatedDocuments current={page} />
          </div>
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
    <nav aria-label="Legal documents" style={sideCard}>
      <h2 style={{ ...kicker, margin: "0 0 0.75rem" }}>Legal documents</h2>
      <p style={{ color: "var(--color-text-muted)", fontSize: "0.9rem", lineHeight: 1.6, margin: "0 0 0.9rem" }}>
        These three documents apply to the free Scorecard and to paid plans. If they differ on a refund or cancellation, the Terms of Service apply.
      </p>
      <ul style={{ listStyle: "none", padding: 0, margin: 0, display: "flex", flexDirection: "column", gap: "8px" }}>
        {HUB.map((d) => (
          <li key={d.page}>
            {d.page === current ? (
              <span
                aria-current="page"
                style={{ display: "block", padding: "0.7rem 0.9rem", borderRadius: "10px", background: "var(--color-accent)", color: "#fff", fontWeight: 700, lineHeight: 1.3 }}
              >
                {d.title}
              </span>
            ) : (
              <Link
                href={d.href}
                style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: "0.5rem", padding: "0.7rem 0.9rem", minHeight: "44px", borderRadius: "10px", color: "var(--color-text)", fontWeight: 600, lineHeight: 1.3, textDecoration: "none", border: "1px solid var(--color-border-strong)" }}
              >
                {d.title}
                <ArrowRightIcon aria-hidden="true" size={16} />
              </Link>
            )}
            <p style={{ color: "var(--color-text-muted)", fontSize: "0.85rem", lineHeight: 1.5, margin: "6px 2px 0" }}>{d.covers}</p>
            <p style={{ color: "var(--color-text-muted)", fontSize: "0.85rem", margin: "2px 2px 0" }}>{`Last updated ${LEGAL_UPDATED[d.page]}`}</p>
          </li>
        ))}
      </ul>
    </nav>
  );
}

const RELATED: { page: LegalPage; href: string; label: string; blurb: string }[] = [
  { page: "privacy", href: "/privacy", label: "Privacy Policy", blurb: "What we collect, why, and your rights." },
  { page: "terms", href: "/terms", label: "Terms of Service", blurb: "Plans, payment, cancellation and ownership." },
  { page: "disclaimer", href: "/disclaimer", label: "Disclaimer", blurb: "No guaranteed ranking or AI placement." },
];

export function RelatedDocuments({ current }: { current: LegalPage }) {
  return (
    <nav aria-labelledby="related-documents" style={{ marginTop: "48px", paddingTop: "20px", borderTop: "1px solid var(--color-border)" }}>
      <h2 id="related-documents" style={{ fontFamily: "var(--font-display)", fontWeight: 700, fontSize: "1.05rem", color: "var(--color-text)", marginBottom: "0.75rem" }}>
        Related legal documents
      </h2>
      <ul className="legal-related" style={{ listStyle: "none", padding: 0, margin: 0, display: "grid", gap: "12px" }}>
        {RELATED.filter((r) => r.page !== current).map((r) => (
          <li key={r.page}>
            <Link
              href={r.href}
              className="gv-card gv-card--white"
              style={{ display: "flex", flexDirection: "column", gap: "4px", padding: "1rem 1.1rem", borderRadius: "12px", textDecoration: "none", color: "var(--color-text)", height: "100%" }}
            >
              <span style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: "0.5rem", fontWeight: 700, color: "var(--color-accent-deep)" }}>
                {r.label}
                <ArrowRightIcon aria-hidden="true" size={16} />
              </span>
              <span style={{ color: "var(--color-text-muted)", fontSize: "0.9rem" }}>{r.blurb}</span>
            </Link>
          </li>
        ))}
      </ul>
    </nav>
  );
}

function ContactStrip() {
  return (
    <div
      className="gv-card"
      style={{ marginTop: "2.5rem", padding: "1rem 1.25rem", borderRadius: "12px", display: "flex", flexWrap: "wrap", alignItems: "center", gap: "0.75rem 1.5rem" }}
    >
      <a href={`mailto:${SITE.email}`} style={{ display: "inline-flex", alignItems: "center", gap: "0.5rem", ...linkStyle, minHeight: "44px" }}>
        <EnvelopeSimpleIcon aria-hidden="true" size={18} />
        {SITE.email}
      </a>
      <a href={SITE.phoneHref} style={{ display: "inline-flex", alignItems: "center", gap: "0.5rem", ...linkStyle, minHeight: "44px" }}>
        <PhoneIcon aria-hidden="true" size={18} />
        {SITE.phone}
      </a>
    </div>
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
