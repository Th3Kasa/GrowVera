import { ArrowRight } from "@phosphor-icons/react/dist/ssr";
import { SITE } from "@/lib/site";
import { display } from "./styles";

/** The home page's closing CTA band. Both actions go to the form at /#check, which ends in the booking step. */
export default function CheckCta() {
  return (
    <section aria-labelledby="hwc-cta" style={{ paddingTop: "clamp(3rem, 7vw, 5rem)", paddingBottom: "clamp(4rem, 9vw, 7rem)" }}>
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
        <div style={{ background: "var(--gradient-cta)", borderRadius: "1.5rem", padding: "clamp(2rem, 5vw, 3.5rem)", display: "flex", flexWrap: "wrap", gap: "1.5rem", alignItems: "center", justifyContent: "space-between" }}>
          <div style={{ maxWidth: "34rem" }}>
            <h2 id="hwc-cta" style={{ fontFamily: display, fontSize: "clamp(1.75rem, 4vw, 2.6rem)", fontWeight: 900, color: "#fff", letterSpacing: "-0.03em", lineHeight: 1.05 }}>
              Send a request for your trade and suburb.
            </h2>
            <p style={{ color: "rgba(255,255,255,0.88)", fontSize: "0.95rem", lineHeight: 1.6, marginTop: "0.75rem" }}>
              The form stores the request. It does not ask an assistant. It is not a finished report, and we don&apos;t promise a turnaround time.
            </p>
          </div>
          <div style={{ display: "flex", flexDirection: "column", gap: "0.75rem", alignItems: "flex-start" }}>
            <a href="/#check" className="inline-flex items-center gap-2 rounded-full text-sm font-bold" style={{ background: "#fff", color: "var(--color-accent-deepest)", padding: "1rem 2rem", textDecoration: "none" }}>
              Run my free check <ArrowRight size={15} weight="bold" aria-hidden="true" />
            </a>
            <a href="/#check" className="text-sm font-semibold" style={{ color: "#fff", textDecoration: "underline", textUnderlineOffset: "3px" }}>
              Or book a call with {SITE.founderFirstName}
            </a>
          </div>
        </div>
      </div>
    </section>
  );
}
