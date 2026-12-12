import Image from "next/image";
import { MagnifyingGlass } from "@phosphor-icons/react/dist/ssr";
import { SEARCH_SAMPLE, type SearchSample } from "@/lib/samplePreview";
import SampleLabel, { mockCard, mockWrap } from "./SampleLabel";

const sans = "system-ui, -apple-system, 'Segoe UI', Roboto, sans-serif";

/**
 * A generic list of three search results with made-up businesses. No search engine's branding.
 * There is no favicon slot (no logos of any kind); the small photo on the right is decorative (MUAPI-generated,
 * no people, logos or text) and lazy-loads, so it is never the largest paint.
 */
export default function SearchResultsMock({ data }: { /** Made-up data for another industry (src/lib/landing/industries.ts). */ data?: SearchSample } = {}) {
  const s = data ?? SEARCH_SAMPLE;
  return (
    <figure style={mockWrap} aria-label={`Search results style list. ${s.query}.`}>
      <div style={{ ...mockCard, fontFamily: sans }}>
        <div style={{ padding: "0.9rem 1rem 0.6rem" }}>
          <p
            style={{
              display: "flex",
              alignItems: "center",
              gap: "0.6rem",
              margin: 0,
              padding: "0.5rem 0.9rem",
              background: "var(--color-bg)",
              border: "1px solid var(--color-border-strong)",
              borderRadius: "var(--radius-inner)",
              fontSize: "0.9rem",
              color: "var(--color-text)",
            }}
          >
            <MagnifyingGlass size={16} weight="bold" aria-hidden="true" style={{ color: "var(--color-text-muted)", flexShrink: 0 }} />
            <span style={{ flex: 1, minWidth: 0 }}>{s.query}</span>
          </p>
        </div>
        <ol style={{ listStyle: "none", margin: 0, padding: "0.2rem 1rem 0.8rem", display: "grid" }}>
          {s.results.slice(0, 3).map((r) => {
            const site = r.site ?? r.title.split(" | ")[0];
            return (
              <li key={r.url} style={{ display: "grid", gridTemplateColumns: r.photo ? "minmax(0, 1fr) auto" : "minmax(0, 1fr)", columnGap: "0.85rem", alignItems: "start", padding: "0.75rem 0", borderTop: "1px solid var(--color-border)" }}>
                <span style={{ display: "grid", gap: "0.2rem", minWidth: 0 }}>
                <span style={{ display: "flex", alignItems: "center", gap: "0.5rem", minWidth: 0 }}>
                  <span style={{ fontSize: "0.75rem", color: "var(--color-text-muted)", lineHeight: 1.3, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
                    {site} <span aria-hidden="true">›</span> {r.url}
                  </span>
                </span>
                <span style={{ fontSize: "1rem", fontWeight: 600, color: "var(--color-accent-deep)", lineHeight: 1.3 }}>{r.title}</span>
                <span style={{ fontSize: "0.875rem", color: "var(--color-text-body)", lineHeight: 1.45 }}>{r.snippet}</span>
                {r.rating ? (
                  <span style={{ fontSize: "0.8rem", color: "var(--color-text-muted)", lineHeight: 1.3 }}>
                    <span style={{ color: "#b45309" }} aria-hidden="true">★</span> {r.rating.score.toFixed(1)} ({r.rating.count})
                  </span>
                ) : null}
                </span>
                {r.photo ? (
                  <Image
                    src={r.photo}
                    alt=""
                    width={64}
                    height={64}
                    sizes="64px"
                    loading="lazy"
                    style={{ width: 64, height: 64, borderRadius: "var(--radius-inner)", objectFit: "cover", marginTop: "0.15rem", background: "var(--paper-300)" }}
                  />
                ) : null}
              </li>
            );
          })}
        </ol>
      </div>
      <SampleLabel />
    </figure>
  );
}
