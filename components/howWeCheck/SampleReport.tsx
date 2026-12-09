import { freeCheckLive } from "@/lib/freeCheck";
import ScorecardSample from "@/components/visuals/ScorecardSample";
import { h2, section } from "./styles";

/**
 * The worked example: a made-up Scorecard in the real section order (website
 * enquiry path, Google reviews next to nearby installers, bonus AI answers).
 * Every name and number comes from SCORECARD_SAMPLE in lib/samplePreview.ts.
 * The one caption sits inside ScorecardSample, below the card.
 */
export default function SampleReport() {
  return (
    <section aria-labelledby="hwc-example-intro" style={section()}>
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
        <h2 id="hwc-example-intro" style={{ ...h2, fontWeight: 700 }}>What a Scorecard looks like.</h2>
        <p style={{ fontSize: "1rem", color: "var(--color-text-muted)", lineHeight: 1.7, maxWidth: "40rem", marginBottom: "1.75rem" }}>
          This is the format, shown on a business that does not exist.
        </p>
        <div data-sample-check>
          <ScorecardSample />
        </div>
      </div>
    </section>
  );
}
