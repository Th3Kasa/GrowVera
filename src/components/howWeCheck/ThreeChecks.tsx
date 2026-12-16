import { FREE_CHECK_METHOD } from "@/lib/freeCheck";
import Reveal from "@/components/motion/Reveal";
import { Eyebrow } from "@/components/home/ui";
import { card, h2, section } from "./styles";

/** The two checks the free Scorecard runs, one sentence each, in order. Each is matched to FREE_CHECK_METHOD by its explicit index. */
const CHECKS = [
  { title: "Website enquiry path", text: FREE_CHECK_METHOD[0] },
  { title: "Google reviews next to nearby installers", text: FREE_CHECK_METHOD[1] },
] as const;

export default function ThreeChecks() {
  return (
    <section aria-labelledby="hwc-checks" className="gv-section" style={section()}>
      <div className="gv-container">
        <Eyebrow>What is checked</Eyebrow>
        <h2 id="hwc-checks" style={h2}>What does the Scorecard check?</h2>
        <ol className="grid grid-cols-1 md:grid-cols-2 gap-5" style={{ listStyle: "none", padding: 0, margin: "1.5rem 0 0" }}>
          {CHECKS.map(({ title, text }, i) => (
            <Reveal as="li" key={title} delay={i * 80} style={card}>
              <span aria-hidden="true" className="gv-timeline-node" style={{ marginBottom: "0.9rem" }}>{i + 1}</span>
              {/* Two lines reserved on desktop so every card's text starts at the same height. */}
              <h3 className="md:min-h-[2.4em]" style={{ fontFamily: "var(--font-display)", fontSize: "1.2rem", fontWeight: 700, color: "var(--color-text)", lineHeight: 1.2, margin: "0 0 0.4rem" }}>
                <span className="sr-only">{i + 1}. </span>
                {title}
              </h3>
              <p style={{ fontSize: "0.95rem", color: "var(--color-text-body)", lineHeight: 1.6, margin: 0 }}>{text}</p>
            </Reveal>
          ))}
        </ol>
        <h2 id="hwc-how" style={{ ...h2, marginTop: "2.5rem" }}>How is each check done?</h2>
        <ul style={{ margin: 0, paddingLeft: "1.25rem", display: "grid", gap: "0.6rem", fontSize: "0.98rem", color: "var(--color-text-body)", lineHeight: 1.6, maxWidth: "46rem" }}>
          <li>The website check reads your public pages and records which parts of the enquiry path are present and which are missing.</li>
          <li>The Google check puts your rating and review count beside the same figures for nearby installers.</li>
        </ul>
      </div>
    </section>
  );
}
