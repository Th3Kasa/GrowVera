import { DeviceMobile, Star } from "@phosphor-icons/react/dist/ssr";
import type { Icon } from "@phosphor-icons/react";
import { FREE_CHECK_METHOD } from "@/lib/freeCheck";
import { Eyebrow } from "@/components/home/ui";
import { card, h2, section } from "./styles";

/** The two checks the free Scorecard runs, one sentence each, in order. Each is matched to FREE_CHECK_METHOD by its explicit index. */
const CHECKS: readonly { title: string; text: string; Icon: Icon }[] = [
  { title: "Website enquiry path", text: FREE_CHECK_METHOD[0], Icon: DeviceMobile },
  { title: "Google reviews next to nearby installers", text: FREE_CHECK_METHOD[1], Icon: Star },
];

/** V1 "The public checks": a card per check with a tinted icon square, then how each one is done. */
export default function ThreeChecks() {
  return (
    <section aria-labelledby="hwc-checks" className="gv-section" style={section()}>
      <div className="gv-container">
        <Eyebrow>What is checked</Eyebrow>
        <h2 id="hwc-checks" style={h2}>What does the Scorecard check?</h2>
        <ol className="grid grid-cols-1 md:grid-cols-2 gap-5" style={{ listStyle: "none", padding: 0, margin: "1.5rem 0 0" }}>
          {CHECKS.map(({ title, text, Icon: CheckIcon }, i) => (
            <li key={title} style={{ ...card, display: "flex", gap: "1.1rem", alignItems: "flex-start" }}>
              <span aria-hidden="true" style={{ flexShrink: 0, display: "grid", placeItems: "center", width: "3.25rem", height: "3.25rem", borderRadius: "0.9rem", background: "var(--color-accent-tint)", color: "var(--accent-800)" }}>
                <CheckIcon size={26} weight="duotone" aria-hidden="true" />
              </span>
              <div>
                <h3 style={{ fontFamily: "var(--font-display)", fontSize: "1.2rem", fontWeight: 700, color: "var(--color-text)", lineHeight: 1.2, margin: "0 0 0.4rem" }}>
                  <span className="sr-only">{i + 1}. </span>
                  {title}
                </h3>
                <p style={{ fontSize: "0.95rem", color: "var(--color-text-body)", lineHeight: 1.6, margin: 0 }}>{text}</p>
              </div>
            </li>
          ))}
        </ol>
        <div style={{ ...card, marginTop: "1.5rem", maxWidth: "48rem" }}>
          <h2 id="hwc-how" style={{ ...h2, fontSize: "1.25rem", marginBottom: "0.75rem" }}>How is each check done?</h2>
          <ul style={{ margin: 0, listStyle: "disc", paddingLeft: "1.25rem", display: "grid", gap: "0.6rem", fontSize: "0.98rem", color: "var(--color-text-body)", lineHeight: 1.6 }}>
            <li>The website check reads your public pages and records which parts of the enquiry path are present and which are missing.</li>
            <li>The Google check puts your rating and review count beside the same figures for nearby installers.</li>
          </ul>
        </div>
      </div>
    </section>
  );
}
