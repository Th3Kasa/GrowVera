import { freeCheckLive } from "@/lib/freeCheck";
import { SAMPLE_LABEL } from "@/lib/samplePreview";
import ScorecardSample from "@/components/visuals/ScorecardSample";
import { h2, section } from "./styles";

/**
 * The worked example: a made-up Scorecard in the real section order (website
 * enquiry path, Google reviews next to nearby installers, bonus AI answers).
 * Every name and number comes from SCORECARD_SAMPLE in lib/samplePreview.ts.
 */
export default function SampleReport() {
  return (
    <section aria-labelledby="hwc-example-intro" style={section()}>
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
        <h2 id="hwc-example-intro" style={h2}>What a Scorecard looks like.</h2>
        <p style={{ fontSize: "1rem", color: "var(--color-text-muted)", lineHeight: 1.7, maxWidth: "40rem", marginBottom: "1.75rem" }}>
          This is the format, shown on a business that does not exist.
        </p>

        <div data-sample-check role="region" aria-label="Sample Scorecard" style={{ background: "var(--color-bg-card)", border: "2px solid var(--color-text)", borderRadius: "1.25rem", overflow: "hidden" }}>
          <p data-sample-ribbon style={{ background: "var(--color-text)", color: "#fff", padding: "0.8rem 1.25rem", fontSize: "0.9rem", lineHeight: 1.5, margin: 0 }}>
            <strong style={{ textTransform: "uppercase", letterSpacing: "0.08em" }}>Made-up example.</strong> {SAMPLE_LABEL}. Not a real business or result.
          </p>
          <div style={{ padding: "clamp(0.75rem, 2vw, 1.25rem)" }}>
            <ScorecardSample />
          </div>
        </div>

        <p style={{ fontSize: "0.88rem", color: "var(--color-text-faint)", lineHeight: 1.6, marginTop: "1.25rem" }}>
          {freeCheckLive()
            ? "Made-up example. It is not a result. Your Scorecard records what your own website and Google profile show, and who the assistants name for your trade and suburb. This sample is not one."
            : "Made-up example. It is not a result. A request does not produce a Scorecard by itself, so this sample does not produce one either."}
        </p>
      </div>
    </section>
  );
}
