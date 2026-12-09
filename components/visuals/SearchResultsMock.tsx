import { MagnifyingGlass, Microphone, X } from "@phosphor-icons/react/dist/ssr";
import { SEARCH_SAMPLE, type SearchSample } from "@/lib/samplePreview";
import SampleLabel, { mockCard, mockWrap } from "./SampleLabel";

const sans = "system-ui, -apple-system, 'Segoe UI', Roboto, sans-serif";

/** A generic list of three search results with made-up businesses. No search engine's branding. */
export default function SearchResultsMock({ data }: { /** Made-up data for another industry (lib/landing/industries.ts). */ data?: SearchSample } = {}) {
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
              background: "#ffffff",
              border: "1px solid #dfe1e5",
              borderRadius: 999,
              boxShadow: "0 1px 6px rgba(32, 33, 36, 0.12)",
              fontSize: "0.9rem",
              color: "#171717",
            }}
          >
            <MagnifyingGlass size={16} weight="bold" aria-hidden="true" style={{ color: "#525252", flexShrink: 0 }} />
            <span style={{ flex: 1, minWidth: 0 }}>{s.query}</span>
            <X size={14} aria-hidden="true" style={{ color: "#737373", flexShrink: 0 }} />
            <Microphone size={16} aria-hidden="true" style={{ color: "#737373", flexShrink: 0 }} />
          </p>
        </div>
        <ol style={{ listStyle: "none", margin: 0, padding: "0.2rem 1rem 0.8rem", display: "grid" }}>
          {s.results.slice(0, 3).map((r) => {
            const site = r.site ?? r.title.split(" | ")[0];
            return (
              <li key={r.url} style={{ display: "grid", gap: "0.2rem", padding: "0.75rem 0", borderTop: "1px solid #ededed" }}>
                <span style={{ display: "flex", alignItems: "center", gap: "0.5rem", minWidth: 0 }}>
                  <span aria-hidden="true" style={{ width: 16, height: 16, borderRadius: 999, background: "#e8eef9", flexShrink: 0 }} />
                  <span style={{ fontSize: "0.75rem", color: "#525252", lineHeight: 1.3, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
                    {site} <span aria-hidden="true">›</span> {r.url}
                  </span>
                </span>
                <span style={{ fontSize: "1rem", fontWeight: 500, color: "#1a0dab", lineHeight: 1.3 }}>{r.title}</span>
                <span style={{ fontSize: "0.875rem", color: "#4d5156", lineHeight: 1.45 }}>{r.snippet}</span>
                {r.rating ? (
                  <span style={{ fontSize: "0.8rem", color: "#525252", lineHeight: 1.3 }}>
                    <span style={{ color: "#b45309" }} aria-hidden="true">★</span> {r.rating.score.toFixed(1)} ({r.rating.count})
                  </span>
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
