import { SAMPLE_CHECK, formatSampleDate } from "@/lib/sampleCheck";
import { h1 } from "@/components/home/ui";

export default function MethodHero() {
  return (
    <section aria-labelledby="hwc-title" style={{ paddingTop: "clamp(6.5rem, 12vw, 9rem)", paddingBottom: "clamp(2rem, 5vw, 3.5rem)" }}>
      <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8">
        <h1 id="hwc-title" style={{ ...h1, marginBottom: "1.25rem" }}>
          How it works
        </h1>
        <p style={{ fontSize: "1.125rem", color: "var(--color-text-muted)", lineHeight: 1.6, maxWidth: "38rem" }}>
          Start with a free Scorecard. Basem checks it by hand and emails it to you. Paid work is optional, and it only starts after a written scope.
        </p>
        <p style={{ fontSize: "0.85rem", color: "var(--color-text-faint)", marginTop: "1rem" }}>
          Method {SAMPLE_CHECK.methodVersion}. Last updated <time dateTime={SAMPLE_CHECK.updated}>{formatSampleDate(SAMPLE_CHECK.updated)}</time>.
        </p>
      </div>
    </section>
  );
}
