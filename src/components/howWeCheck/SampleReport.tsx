import ScorecardSample from "@/components/visuals/ScorecardSample";
import { Eyebrow } from "@/components/home/ui";
import { h2, section } from "./styles";

/**
 * The worked example: a made-up Scorecard in the real section order (website
 * enquiry path, Google reviews next to nearby installers, fixes).
 * Every name and number comes from SCORECARD_SAMPLE in src/lib/samplePreview.ts.
 * The one caption sits inside ScorecardSample, below the card.
 * V1 mockup: a centred heading over the card, on the grey band.
 */
export default function SampleReport() {
  return (
    <section aria-labelledby="hwc-example-intro" className="gv-section" style={{ ...section("var(--color-bg-section)") }}>
      <div className="gv-container" style={{ textAlign: "center" }}>
        <div style={{ display: "flex", flexDirection: "column", alignItems: "center" }}>
          <Eyebrow>Worked example</Eyebrow>
          <h2 id="hwc-example-intro" style={{ ...h2, marginBottom: "0.6rem" }}>What a Scorecard looks like.</h2>
          <p style={{ fontSize: "1rem", color: "var(--color-text-body)", lineHeight: 1.7, margin: "0 0 2rem" }}>
            This is the format, shown on a business that does not exist.
          </p>
        </div>
        <div data-sample-check style={{ maxWidth: "46rem", margin: "0 auto", textAlign: "left" }}>
          <ScorecardSample />
        </div>
      </div>
    </section>
  );
}
