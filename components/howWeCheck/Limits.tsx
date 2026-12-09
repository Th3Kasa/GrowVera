import { CheckCircle } from "@phosphor-icons/react/dist/ssr";
import { h2, section } from "./styles";

export const STRAIGHT_ANSWERS = ["Checked by Basem before it's sent", "No logins needed", "Honest scope, no guarantees of rankings or installs"] as const;

export default function Limits() {
  return (
    <section aria-labelledby="hwc-limits" style={section("var(--color-bg-section)")}>
      <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8">
        <h2 id="hwc-limits" style={h2}>Straight answers before you request one</h2>
        <ul style={{ listStyle: "none", padding: "1.25rem 1.4rem", margin: "1.25rem 0 0", background: "#ffffff", border: "1px solid #e5e5e5", borderRadius: "1rem", display: "grid", gap: "0.75rem" }}>
          {STRAIGHT_ANSWERS.map((line) => (
            <li key={line} style={{ display: "flex", gap: "0.6rem", fontSize: "1rem", color: "var(--color-text)", lineHeight: 1.5 }}>
              <CheckCircle size={18} weight="fill" aria-hidden="true" style={{ color: "#047857", flexShrink: 0, marginTop: "0.1rem" }} />
              {line}
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
