import type { BlogEntry } from "@/lib/blog";
import { readingLabel, showDrafts } from "@/lib/blog";
import { display } from "@/components/home/ui";
import HeroImage from "./HeroImage";
import { formatDate } from "./format";

/**
 * One card in the /blog grid: picture box (16:9, brand tint), topic, date and reading time, title, description.
 * The picture is decorative here (alt is empty), the title carries the meaning. A card without a hero shows the tint and the topic.
 */
export default function PostCard({ entry }: { entry: BlogEntry }) {
  // Draft label: an unapproved post, and only in local development. In production this is always false.
  const draft = entry.kind === "post" && entry.approved !== true && showDrafts();
  return (
    <li style={{ display: "flex" }}>
      <a
        href={entry.href}
        style={{ display: "flex", flexDirection: "column", gap: "1rem", width: "100%", padding: "0.75rem 0.75rem 1.25rem", border: "1px solid var(--color-border)", borderRadius: "var(--radius-1)", background: "var(--color-bg-card)", textDecoration: "none", color: "inherit" }}
      >
        <HeroImage src={entry.hero?.src} alt="" label={entry.topic} />
        <div style={{ padding: "0 0.5rem", display: "flex", flexDirection: "column", gap: "0.55rem", flex: 1 }}>
          <p style={{ margin: 0, fontSize: "0.85rem", color: "var(--color-text-muted)" }}>
            {draft && <span style={{ fontWeight: 700, color: "var(--color-text)", background: "var(--color-bg-section)", border: "1px solid var(--color-border)", borderRadius: "var(--radius-1)", padding: "0.05rem 0.45rem", marginRight: "0.5rem" }}>Draft</span>}
            <span style={{ fontWeight: 600, color: "var(--accent-brand)" }}>{entry.topic}</span>
            <span aria-hidden="true"> · </span>
            <time dateTime={entry.published}>{formatDate(entry.published)}</time>
            <span aria-hidden="true"> · </span>
            {readingLabel(entry.readingMinutes)}
          </p>
          <h2 style={{ margin: 0, fontFamily: display, fontSize: "var(--step-4)", fontWeight: 700, letterSpacing: "-0.01em", lineHeight: 1.2, color: "var(--color-text)" }}>{entry.title}</h2>
          <p style={{ margin: 0, fontSize: "var(--step-2)", lineHeight: 1.55, color: "var(--color-text-body)" }}>{entry.description}</p>
        </div>
      </a>
    </li>
  );
}
