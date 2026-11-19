import { freeCheckLive } from "@/lib/freeCheck";
import { SAMPLE_CHECK, formatSampleDate } from "@/lib/sampleCheck";
import { display } from "./styles";

export default function MethodHero() {
  return (
    <section aria-labelledby="hwc-title" style={{ paddingTop: "clamp(6.5rem, 12vw, 9rem)", paddingBottom: "clamp(2rem, 5vw, 3.5rem)" }}>
      <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8">
        <h1
          id="hwc-title"
          style={{ fontFamily: display, fontSize: "clamp(2.3rem, 5vw, 3.6rem)", fontWeight: 900, lineHeight: 1.02, letterSpacing: "-0.04em", color: "var(--color-text)", marginBottom: "1.25rem" }}
        >
          The defined method, and a made-up example.
        </h1>
        <p style={{ fontSize: "1.125rem", color: "var(--color-text-muted)", lineHeight: 1.6, maxWidth: "38rem" }}>
          {freeCheckLive()
            ? "This page states how a free check is defined, and shows the format on a business that does not exist. Your own report is a shorter version of this write-up."
            : "This page states how a free check is defined, and shows the format on a business that does not exist. Sending a request does not produce this write-up."}
        </p>
        <p style={{ fontSize: "0.85rem", color: "var(--color-text-faint)", marginTop: "1rem" }}>
          Method {SAMPLE_CHECK.methodVersion}. Last updated <time dateTime={SAMPLE_CHECK.updated}>{formatSampleDate(SAMPLE_CHECK.updated)}</time>.
        </p>
      </div>
    </section>
  );
}
