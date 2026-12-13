import { ArrowRight } from "@phosphor-icons/react/dist/ssr";
import { SITE } from "@/lib/site";
import { display } from "./styles";

/** Closing band: the free Scorecard form at /audit#check, or a call with the founder at /book, as an even pair of buttons. Flat brand green, no gradient. */
export default function CheckCta() {
  return (
    <section aria-labelledby="hwc-cta" className="gv-on-dark gv-section" style={{ background: "var(--color-accent)" }}>
      <div className="gv-container" style={{ display: "flex", flexWrap: "wrap", gap: "1.5rem 2.5rem", alignItems: "center", justifyContent: "space-between" }}>
        <div style={{ maxWidth: "34rem" }}>
          <h2 id="hwc-cta" style={{ fontFamily: display, fontSize: "var(--h2)", fontWeight: 700, color: "#fff", letterSpacing: "-0.01em", lineHeight: 1.08 }}>
            Run these checks on your business.
          </h2>
          <p style={{ color: "var(--color-on-dark-92)", fontSize: "var(--step-2)", lineHeight: 1.6, marginTop: "0.75rem" }}>
            Send your business name, trade and suburb, and see what a homeowner sees when they look you up.
          </p>
        </div>
        <div className="flex flex-wrap items-center" style={{ gap: "0.75rem" }}>
          <a href="/audit#check" className="gv-btn gv-btn--light">
            Get my free Scorecard <ArrowRight size={15} weight="bold" aria-hidden="true" />
          </a>
          <a href={SITE.bookPath} className="gv-btn gv-btn--outline-light">
            {`Talk to ${SITE.founderFirstName}`}
          </a>
        </div>
        <p style={{ width: "100%", margin: 0, fontSize: "0.95rem", color: "var(--color-on-dark-92)", lineHeight: 1.6 }}>
          Also see how we work with <a href="/solar-and-battery" style={{ color: "#fff", textUnderlineOffset: "3px" }}>Solar & Battery installers</a> and <a href="/hvac" style={{ color: "#fff", textUnderlineOffset: "3px" }}>HVAC installers</a>.
        </p>
      </div>
    </section>
  );
}
