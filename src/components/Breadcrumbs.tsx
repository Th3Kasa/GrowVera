import type { CSSProperties } from "react";

export interface Crumb { name: string; href?: string }

const crumbLink: CSSProperties = { color: "var(--color-text-muted)", textUnderlineOffset: "3px" };

/** Visible breadcrumb trail. The page's BreadcrumbList JSON-LD must list the same items. The last item is the current page. */
export default function Breadcrumbs({ items, style }: { items: readonly Crumb[]; style?: CSSProperties }) {
  return (
    <nav aria-label="Breadcrumb" style={{ marginBottom: "var(--space-3)", ...style }}>
      <ol style={{ listStyle: "none", margin: 0, padding: 0, display: "flex", flexWrap: "wrap", gap: "0.4rem", fontSize: "0.9rem", color: "var(--color-text-muted)" }}>
        {items.map((item, i) => {
          const isLast = i === items.length - 1;
          if (isLast) {
            return (
              <li key={`${i}-${item.name}`} aria-current="page" style={{ color: "var(--color-text)", fontWeight: 600 }}>{item.name}</li>
            );
          }
          return (
            <li key={`${i}-${item.name}`}>
              <a href={item.href} style={crumbLink}>{item.name}</a>
              <span aria-hidden="true"> ›</span>
            </li>
          );
        })}
      </ol>
    </nav>
  );
}
