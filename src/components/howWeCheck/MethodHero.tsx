import { SAMPLE_CHECK, formatSampleDate } from "@/lib/sampleCheck";
import { Eyebrow, h1, lead } from "@/components/home/ui";
import Breadcrumbs from "@/components/Breadcrumbs";
import FounderNote from "@/components/FounderNote";

/** The definition a search or AI answer can quote: 40 to 60 words, plain, no claims. */
export const SCORECARD_ANSWER =
  "The free Scorecard is a one-page check of how an Australian solar, battery or ducted air conditioning (HVAC) installer looks to a homeowner. It looks at three things: the website enquiry path on a phone, Google reviews next to nearby installers, and whether AI assistants name the business.";

/** V2 hero: breadcrumb row with the method pill, H1 with the mint underline on the left, the "In short" card on the right. */
export default function MethodHero() {
  return (
    <section aria-labelledby="hwc-title" style={{ paddingTop: "clamp(6.5rem, 12vw, 8.5rem)", paddingBottom: "clamp(2.5rem, 5vw, 4rem)" }}>
      <div className="gv-container">
        <div style={{ display: "flex", flexWrap: "wrap", justifyContent: "space-between", alignItems: "center", gap: "0.75rem 1.5rem", marginBottom: "clamp(2rem, 4vw, 3rem)" }}>
          <Breadcrumbs items={[{ name: "Home", href: "/" }, { name: "What the Scorecard checks" }]} style={{ marginBottom: 0 }} />
          <span className="gv-pill gv-pill--dot" style={{ fontSize: "0.85rem" }}>
            Method {SAMPLE_CHECK.methodVersion} · Updated <time dateTime={SAMPLE_CHECK.updated}>{formatSampleDate(SAMPLE_CHECK.updated)}</time>
          </span>
        </div>
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-x-10 gap-y-8 items-center">
          <div className="lg:col-span-7">
            <Eyebrow>Open method</Eyebrow>
            <h1 id="hwc-title" style={h1}>
              What the installer Scorecard <span className="gv-mark">checks</span>, and what it does not
            </h1>
            <p style={{ ...lead, margin: "1.1rem 0 0", maxWidth: "38rem" }}>
              The free Scorecard is for Australian solar, battery and HVAC installers. It checks three public things. First, your website on a phone. Second, your Google reviews beside nearby installers. Third, as a bonus, what AI assistants say about you. It is free and needs no logins. Basem reads it before he emails it to you.
            </p>
          </div>
          <div className="lg:col-span-5">
            <div className="gv-card" style={{ borderLeft: "4px solid var(--color-accent)", padding: "clamp(1.25rem, 3vw, 1.75rem)" }}>
              <div data-answer-block="">
                <h2 style={{ margin: "0 0 0.5rem", fontFamily: "var(--font-display)", fontSize: "1.15rem", fontWeight: 700, color: "var(--color-text)" }}>What is an installer Scorecard?</h2>
                <p style={{ margin: 0, fontSize: "1rem", lineHeight: 1.6, color: "var(--color-text-body)" }}>{SCORECARD_ANSWER}</p>
              </div>
              <div style={{ marginTop: "1.25rem", paddingTop: "1.1rem", borderTop: "1px solid var(--color-border)" }}>
                <FounderNote compact href="/about" />
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
