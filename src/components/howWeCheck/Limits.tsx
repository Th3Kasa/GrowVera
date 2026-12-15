import { CheckCircle } from "@phosphor-icons/react/dist/ssr";
import { card, h2, section } from "./styles";

export const STRAIGHT_ANSWERS = ["Checked by Basem before it's sent", "No logins needed", "Honest scope, no guarantee of rankings or installs"] as const;

/** What the Scorecard leaves out. Every item is true of the checks in pipeline/aeo. */
const NOT_CHECKED = [
  "Your search rankings. It does not say where your pages show in a list of results.",
  "Your ads, social media posts or email campaigns.",
  "Your enquiries, sales or jobs won. It cannot see your numbers.",
  "Anything private. It reads public pages and what AI assistants say.",
] as const;

/** The sceptic's sentence as the heading, a short true answer under it (teardown section 2, formula 8). */
const OBJECTIONS = [
  { q: "Do you need my passwords?", a: "No. The Scorecard reads public pages and what AI assistants say. The form asks for no password." },
  { q: "What if my website is fine?", a: "Then the Scorecard says so. It is free, so a clean result costs you nothing." },
  { q: "Will this lock me in?", a: "No. The Scorecard is free and ends there. Paid work starts only after a written scope you agree to." },
] as const;

export default function Limits() {
  return (
    <section aria-labelledby="hwc-limits" className="gv-section" style={section()}>
      <div className="gv-container">
        <h2 id="hwc-not" style={h2}>What does the Scorecard not check?</h2>
        <ul style={{ margin: "0 0 3rem", paddingLeft: "1.25rem", display: "grid", gap: "0.6rem", fontSize: "var(--step-2)", color: "var(--color-text-body)", lineHeight: 1.6, maxWidth: "46rem" }}>
          {NOT_CHECKED.map((line) => (
            <li key={line}>{line}</li>
          ))}
        </ul>
        <div style={{ display: "grid", gap: "1.5rem", maxWidth: "46rem", margin: "0 0 3rem" }}>
          {OBJECTIONS.map((o) => (
            <div key={o.q}>
              <h2 style={{ ...h2, marginBottom: "0.4rem" }}>{o.q}</h2>
              <p style={{ margin: 0, fontSize: "var(--step-2)", color: "var(--color-text-body)", lineHeight: 1.6 }}>{o.a}</p>
            </div>
          ))}
        </div>
        <h2 id="hwc-limits" style={h2}>Straight answers before you request one</h2>
        <ul className="grid grid-cols-1 md:grid-cols-3 gap-5" style={{ listStyle: "none", padding: 0, margin: "1.5rem 0 0" }}>
          {STRAIGHT_ANSWERS.map((line) => (
            <li key={line} style={{ ...card, display: "flex", gap: "0.75rem", alignItems: "flex-start", fontSize: "var(--step-2)", fontWeight: 600, color: "var(--color-text)", lineHeight: 1.45 }}>
              <CheckCircle size={22} weight="fill" aria-hidden="true" style={{ color: "var(--color-accent)", flexShrink: 0 }} />
              {line}
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
