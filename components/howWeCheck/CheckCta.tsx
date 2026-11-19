import { ArrowRight } from "@phosphor-icons/react/dist/ssr";
import { SITE } from "@/lib/site";
import { display } from "./styles";

/** Closing band: the free-check form at /#check, or a call with the founder at /book. Flat accent-900, no gradient. */
export default function CheckCta() {
  return (
    <section aria-labelledby="hwc-cta" className="gv-on-dark" style={{ background: "var(--color-accent-deepest)", paddingTop: "var(--space-section)", paddingBottom: "var(--space-section)" }}>
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8" style={{ display: "flex", flexWrap: "wrap", gap: "1.5rem", alignItems: "center", justifyContent: "space-between" }}>
        <div style={{ maxWidth: "34rem" }}>
          <h2 id="hwc-cta" style={{ fontFamily: display, fontSize: "var(--h2)", fontWeight: 700, color: "#fff", letterSpacing: "-0.025em", lineHeight: 1.1 }}>
            Send a request for your trade and suburb.
          </h2>
          <p style={{ color: "var(--color-on-dark-92)", fontSize: "var(--step-2)", lineHeight: 1.6, marginTop: "0.75rem" }}>
            It is free and needs no logins. We follow up by email, and there is no promised turnaround.
          </p>
        </div>
        <div style={{ display: "flex", flexDirection: "column", gap: "0.75rem", alignItems: "flex-start" }}>
          <a href="/#check" className="gv-btn gv-btn--light">
            Request my free check <ArrowRight size={15} weight="bold" aria-hidden="true" />
          </a>
          <a href={SITE.bookPath} className="gv-link gv-link--light">
            Or talk to {SITE.founderFirstName} first
          </a>
        </div>
      </div>
    </section>
  );
}
