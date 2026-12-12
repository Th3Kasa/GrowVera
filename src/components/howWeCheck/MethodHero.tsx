import { SAMPLE_CHECK, formatSampleDate } from "@/lib/sampleCheck";
import { freeCheckLive } from "@/lib/freeCheck";
import { Eyebrow, h1, lead } from "@/components/home/ui";
import LoopVideo from "@/components/motion/LoopVideo";
import Breadcrumbs from "@/components/Breadcrumbs";
import FounderNote from "@/components/FounderNote";

/** The definition a search or AI answer can quote: 40 to 60 words, plain, no claims. */
export const SCORECARD_ANSWER =
  "The free Scorecard is a one-page check of how a solar, battery or HVAC installer looks to a homeowner: the website enquiry path on a phone, Google reviews next to nearby installers, and whether AI assistants name the business. " + (freeCheckLive() ? "Basem sends each one by email." : "Basem checks each one by hand and emails it.") + " No logins are needed.";

export default function MethodHero() {
  return (
    <section aria-labelledby="hwc-title" style={{ paddingTop: "clamp(6.5rem, 12vw, 9rem)", paddingBottom: "clamp(2.5rem, 5vw, 4rem)" }}>
      <div className="gv-container grid grid-cols-1 lg:grid-cols-12 gap-x-10 gap-y-8 items-end">
        <div className="lg:col-span-7">
          <Breadcrumbs items={[{ name: "Home", href: "/" }, { name: "How it works" }]} />
          <Eyebrow>The method</Eyebrow>
          <h1 id="hwc-title" style={h1}>How the free installer Scorecard works</h1>
          <p style={{ ...lead, margin: "1.1rem 0 0", maxWidth: "38rem" }}>
            Two checks plus a bonus AI check: your website’s enquiry path on a phone, your Google reviews next to nearby installers, and whether AI assistants name you. Ask for a free Scorecard. {freeCheckLive() ? "It checks your website, Google reviews and AI answers, then Basem sends it to you by email." : "Basem checks your website, Google reviews and AI answers by hand, then emails it to you."} That is the only step you need. Paid work is optional and starts only after a written scope you agree to.
          </p>
          <p style={{ fontSize: "0.85rem", color: "var(--color-text-muted)", marginTop: "1rem" }}>
            Method {SAMPLE_CHECK.methodVersion}. Last updated <time dateTime={SAMPLE_CHECK.updated}>{formatSampleDate(SAMPLE_CHECK.updated)}</time>.
          </p>
          <div style={{ marginTop: "1.5rem" }}><FounderNote compact /></div>
        </div>
        <div className="lg:col-span-5">
          <LoopVideo name="starla" ratio="1 / 1" className="gv-loop-soft" style={{ width: "10rem", margin: "0 0 0.75rem" }} />
          <div data-answer-block="" style={{ borderLeft: "3px solid var(--color-accent)", paddingLeft: "1.25rem" }}>
            <h2 style={{ margin: "0 0 0.5rem", fontFamily: "var(--font-display)", fontSize: "1.15rem", fontWeight: 700, color: "var(--color-text)" }}>What is the free Scorecard?</h2>
            <p style={{ margin: 0, fontSize: "1rem", lineHeight: 1.6, color: "var(--color-text-body)" }}>{SCORECARD_ANSWER}</p>
          </div>
        </div>
      </div>
    </section>
  );
}
