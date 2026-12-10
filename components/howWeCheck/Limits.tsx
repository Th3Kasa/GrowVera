import { CheckCircle } from "@phosphor-icons/react/dist/ssr";
import { card, h2, section } from "./styles";

export const STRAIGHT_ANSWERS = ["Checked by Basem before it's sent", "No logins needed", "Honest scope, no guarantee of rankings or installs"] as const;

export default function Limits() {
  return (
    <section aria-labelledby="hwc-limits" className="gv-section" style={section()}>
      <div className="gv-container">
        <h2 id="hwc-limits" style={h2}>Straight answers before you request one</h2>
        <ul className="grid grid-cols-1 md:grid-cols-3 gap-5" style={{ listStyle: "none", padding: 0, margin: "1.5rem 0 0" }}>
          {STRAIGHT_ANSWERS.map((line) => (
            <li key={line} style={{ ...card, display: "flex", gap: "0.75rem", alignItems: "flex-start", fontSize: "1.02rem", fontWeight: 600, color: "var(--color-text)", lineHeight: 1.45 }}>
              <CheckCircle size={22} weight="fill" aria-hidden="true" style={{ color: "var(--color-accent)", flexShrink: 0 }} />
              {line}
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
