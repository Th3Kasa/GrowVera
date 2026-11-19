import { MagnifyingGlass } from "@phosphor-icons/react/dist/ssr";
import { SEARCH_SAMPLE, type SearchSample } from "@/lib/samplePreview";
import SampleLabel, { mockCard, mono } from "./SampleLabel";

/** A generic list of search results with made-up businesses. No search engine's branding. */
export default function SearchResultsMock({ data }: { /** Made-up data for another industry (lib/landing/industries.ts). */ data?: SearchSample } = {}) {
  const s = data ?? SEARCH_SAMPLE;
  return (
    <figure style={mockCard} aria-label="Search results style list. Example only, made-up data.">
      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: "0.5rem", flexWrap: "wrap", padding: "0.8rem 1rem", borderBottom: "1px solid var(--color-border)", background: "var(--color-bg-section)" }}>
        <span style={{ display: "inline-flex", alignItems: "center", gap: "0.45rem", flex: "1 1 12rem", minWidth: 0, background: "var(--color-bg-card)", border: "1px solid var(--color-border-strong)", borderRadius: 999, padding: "0.4rem 0.8rem", fontSize: "0.88rem", color: "var(--color-text)" }}>
          <MagnifyingGlass size={15} weight="bold" aria-hidden="true" style={{ color: "var(--color-text-muted)", flexShrink: 0 }} />
          {s.query}
        </span>
        <SampleLabel />
      </div>
      <ol style={{ listStyle: "none", margin: 0, padding: "0.6rem 1rem 0.2rem", display: "grid" }}>
        {s.results.map((r) => (
          <li key={r.url} style={{ padding: "0.6rem 0", borderBottom: "1px solid var(--color-hairline-strong)" }}>
            <p style={{ margin: 0, fontFamily: mono, fontSize: "0.72rem", color: "var(--color-text-muted)" }}>{r.url}</p>
            <p style={{ margin: "0.15rem 0 0", fontSize: "0.95rem", fontWeight: 700, color: "var(--color-accent-deep)", lineHeight: 1.35 }}>{r.title}</p>
            <p style={{ margin: "0.15rem 0 0", fontSize: "0.85rem", color: "var(--color-text-muted)", lineHeight: 1.4 }}>{r.snippet}</p>
          </li>
        ))}
      </ol>
      <figcaption style={{ padding: "0.6rem 1rem 0.9rem", fontSize: "0.78rem", color: "var(--color-text-muted)", lineHeight: 1.4 }}>
        A list of links to compare. The businesses are made up.
      </figcaption>
    </figure>
  );
}
