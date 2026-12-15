import { SAMPLE_CHECK, formatSampleDate } from "@/lib/sampleCheck";
import { Eyebrow, h1, lead } from "@/components/home/ui";
import Breadcrumbs from "@/components/Breadcrumbs";
import FounderNote from "@/components/FounderNote";
import { PrimaryCta } from "@/components/trust/TrustButtons";
import TrustStyles from "@/components/trust/TrustStyles";

/** The definition a search or AI answer can quote: 40 to 60 words, plain, no claims. */
export const SCORECARD_ANSWER =
  "The free Scorecard is a one-page check of how an Australian solar, battery or ducted air conditioning (HVAC) installer looks to a homeowner. It looks at three things: the website enquiry path on a phone, Google reviews next to nearby installers, and whether AI assistants name the business.";

export default function MethodHero() {
  return (
    <section aria-labelledby="hwc-title" style={{ paddingTop: "clamp(6.5rem, 12vw, 9rem)", paddingBottom: "clamp(2.5rem, 5vw, 4rem)" }}>
      <TrustStyles />
      <div className="gv-container grid grid-cols-1 lg:grid-cols-12 gap-x-10 gap-y-8 items-end">
        <div className="lg:col-span-7">
          <Breadcrumbs items={[{ name: "Home", href: "/" }, { name: "What the Scorecard checks" }]} />
          <Eyebrow>Open method</Eyebrow>
          <h1 id="hwc-title" style={h1}>What the installer Scorecard checks, and what it does not</h1>
          <p style={{ ...lead, margin: "1.1rem 0 0", maxWidth: "38rem" }}>
            The free Scorecard is for Australian solar, battery and HVAC installers. It checks three public things. First, your website on a phone. Second, your Google reviews beside nearby installers. Third, as a bonus, what AI assistants say about you. It is free and needs no logins. Basem reads it before he emails it to you.
          </p>
          <div style={{ marginTop: "1.25rem" }}><PrimaryCta href="/audit#check">Get my free Scorecard</PrimaryCta></div>
          <small style={{ display: "block", fontSize: "0.95rem", color: "var(--color-text-muted)", marginTop: "1rem" }}>
            Method {SAMPLE_CHECK.methodVersion}. Last updated <time dateTime={SAMPLE_CHECK.updated}>{formatSampleDate(SAMPLE_CHECK.updated)}</time>.
          </small>
          <div style={{ marginTop: "1.5rem" }}><FounderNote compact href="/about" /></div>
        </div>
        <div className="lg:col-span-5">
          <div data-answer-block="" style={{ borderLeft: "3px solid var(--color-accent)", paddingLeft: "1.25rem" }}>
            <h2 style={{ margin: "0 0 0.5rem", fontFamily: "var(--font-display)", fontSize: "1.15rem", fontWeight: 700, color: "var(--color-text)" }}>What is an installer Scorecard?</h2>
            <p style={{ margin: 0, fontSize: "var(--step-2)", lineHeight: 1.6, color: "var(--color-text-body)" }}>{SCORECARD_ANSWER}</p>
          </div>
        </div>
      </div>
    </section>
  );
}
