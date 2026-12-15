import { FREE_CHECK_METHOD } from "@/lib/freeCheck";
import { FREE_CHECK_METHOD as LIMITS, SAMPLE_CHECK, formatSampleDate } from "@/lib/sampleCheck";
import SourceLine from "@/components/trust/SourceLine";
import Reveal from "@/components/motion/Reveal";
import { Eyebrow } from "@/components/home/ui";
import { card, h2, section } from "./styles";

const TITLES = ["Website enquiry path", "Google reviews next to nearby installers", "Bonus: AI assistant answers"] as const;

/** The three checks the free Scorecard runs, one sentence each, in order. */
export default function ThreeChecks() {
  return (
    <section aria-labelledby="hwc-checks" className="gv-section" style={section()}>
      <div className="gv-container">
        <Eyebrow>What is checked</Eyebrow>
        <h2 id="hwc-checks" style={h2}>What does the Scorecard check?</h2>
        <ol className="grid grid-cols-1 md:grid-cols-3 gap-5" style={{ listStyle: "none", padding: 0, margin: "1.5rem 0 0" }}>
          {TITLES.map((title, i) => (
            <Reveal as="li" key={title} delay={i * 80} style={card}>
              <span aria-hidden="true" className="gv-timeline-node" style={{ marginBottom: "0.9rem" }}>{i + 1}</span>
              {/* Two lines reserved on desktop so every card's text starts at the same height. */}
              <h3 className="md:min-h-[2.4em]" style={{ fontFamily: "var(--font-display)", fontSize: "1.2rem", fontWeight: 700, color: "var(--color-text)", lineHeight: 1.2, margin: "0 0 0.4rem" }}>
                <span className="sr-only">{i + 1}. </span>
                {title}
              </h3>
              <p style={{ fontSize: "var(--step-2)", color: "var(--color-text-body)", lineHeight: 1.6, margin: 0 }}>{FREE_CHECK_METHOD[i]}</p>
            </Reveal>
          ))}
        </ol>
        <SourceLine>Source: Scorecard method {SAMPLE_CHECK.methodVersion}, last updated {formatSampleDate(SAMPLE_CHECK.updated)}.</SourceLine>
        <h2 id="hwc-how" style={{ ...h2, marginTop: "2.5rem" }}>How is each check done?</h2>
        <ul style={{ margin: 0, paddingLeft: "1.25rem", display: "grid", gap: "0.6rem", fontSize: "var(--step-2)", color: "var(--color-text-body)", lineHeight: 1.6, maxWidth: "46rem" }}>
          <li>The website check reads your public pages and records which parts of the enquiry path are present and which are missing.</li>
          <li>The Google check puts your rating and review count beside the same figures for nearby installers.</li>
          <li>The AI check asks {LIMITS.questions} questions a homeowner would ask, once each, and counts the answers that name you out of the answers received.</li>
        </ul>
        <SourceLine>Source: Scorecard method {SAMPLE_CHECK.methodVersion}, last updated {formatSampleDate(SAMPLE_CHECK.updated)}.</SourceLine>
        <p style={{ fontSize: "var(--step-2)", color: "var(--color-text-body)", lineHeight: 1.6, margin: "1.5rem 0 0" }}>
          The bonus check looks at AI answers. Read <a href="/seo-vs-ai-search" style={{ color: "var(--color-accent)", textUnderlineOffset: "3px" }}>How AI answers differ from search results</a> for the wider picture.
        </p>
      </div>
    </section>
  );
}
