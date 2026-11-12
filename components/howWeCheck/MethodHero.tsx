import { SAMPLE_CHECK, formatSampleDate } from "@/lib/sampleCheck";
import { display, eyebrow } from "./styles";

export default function MethodHero() {
  return (
    <section aria-labelledby="hwc-title" style={{ paddingTop: "clamp(6.5rem, 12vw, 9rem)", paddingBottom: "clamp(2rem, 5vw, 3.5rem)" }}>
      <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8">
        <p style={eyebrow}>How we check</p>
        <h1
          id="hwc-title"
          style={{ fontFamily: display, fontSize: "clamp(2.3rem, 5vw, 3.6rem)", fontWeight: 900, lineHeight: 1.02, letterSpacing: "-0.04em", color: "var(--color-text)", marginBottom: "1.25rem" }}
        >
          See what a check looks like before you ask for one.
        </h1>
        <p style={{ fontSize: "1.125rem", color: "var(--color-text-muted)", lineHeight: 1.6, maxWidth: "38rem" }}>
          No black box. This page shows the questions we ask, how we record the answers and what the write-up looks like. The example further down uses a made-up business, so you can see the format without anyone&apos;s real name in it.
        </p>
        <p style={{ fontSize: "0.85rem", color: "var(--color-text-faint)", marginTop: "1rem" }}>
          Method {SAMPLE_CHECK.methodVersion}. Last updated <time dateTime={SAMPLE_CHECK.updated}>{formatSampleDate(SAMPLE_CHECK.updated)}</time>.
        </p>
      </div>
    </section>
  );
}
