import { freeCheckLive } from "@/lib/freeCheck";
import ScorecardSample from "@/components/visuals/ScorecardSample";
import { Eyebrow } from "@/components/home/ui";
import { h2, section } from "./styles";

/**
 * The worked example: a made-up Scorecard in the real section order (website
 * enquiry path, Google reviews next to nearby installers, bonus AI answers).
 * Every name and number comes from SCORECARD_SAMPLE in src/lib/samplePreview.ts.
 * The one caption sits inside ScorecardSample, below the card.
 */
export default function SampleReport() {
  return (
    <section aria-labelledby="hwc-example-intro" className="gv-section" style={{ ...section("var(--color-bg-section)") }}>
      <div className="gv-container grid grid-cols-1 lg:grid-cols-12 gap-x-10 gap-y-8 items-start">
        <div className="lg:col-span-4 lg:sticky" style={{ top: "6rem" }}>
          <Eyebrow>Worked example</Eyebrow>
          <h2 id="hwc-example-intro" style={h2}>What a Scorecard looks like.</h2>
          <p style={{ fontSize: "var(--step-2)", color: "var(--color-text-body)", lineHeight: 1.7, margin: 0 }}>
            This is the format, shown on a business that does not exist.
          </p>
        </div>
        <div data-sample-check className="lg:col-span-8">
          <ScorecardSample />
        </div>
      </div>
    </section>
  );
}
