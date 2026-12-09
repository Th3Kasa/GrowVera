import { FREE_CHECK_METHOD } from "@/lib/freeCheck";
import { h2, section } from "./styles";

const TITLES = ["Website enquiry path", "Google reviews next to nearby installers", "Bonus: AI assistant answers"] as const;

/** The three checks the free Scorecard runs, one sentence each, in order. */
export default function ThreeChecks() {
  return (
    <section aria-labelledby="hwc-checks" style={section()}>
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
        <h2 id="hwc-checks" style={h2}>The three checks</h2>
        <ol style={{ listStyle: "none", padding: 0, margin: "1.25rem 0 0", display: "grid", gap: "0.9rem" }}>
          {TITLES.map((title, i) => (
            <li key={title} style={{ borderTop: "1px solid #e5e5e5", paddingTop: "0.9rem" }}>
              <h3 style={{ fontSize: "1.05rem", fontWeight: 700, color: "var(--color-text)", margin: "0 0 0.3rem" }}>
                {i + 1}. {title}
              </h3>
              <p style={{ fontSize: "0.95rem", color: "var(--color-text-muted)", lineHeight: 1.6, margin: 0 }}>{FREE_CHECK_METHOD[i]}</p>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
