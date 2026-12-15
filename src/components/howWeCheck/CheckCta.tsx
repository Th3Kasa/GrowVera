import { SITE } from "@/lib/site";
import { display } from "./styles";
import { PrimaryCta, SecondaryCta } from "@/components/trust/TrustButtons";

/** Closing band: the free Scorecard form at /audit#check, or a call with the founder at /book, as an even pair of buttons. Flat paper band, amber primary, outlined secondary. */
export default function CheckCta() {
  return (
    <section aria-labelledby="hwc-cta" className="gv-section" style={{ background: "var(--color-bg-section)" }}>
      <div className="gv-container" style={{ display: "flex", flexWrap: "wrap", gap: "1.5rem 2.5rem", alignItems: "center", justifyContent: "space-between" }}>
        <div style={{ maxWidth: "34rem" }}>
          <h2 id="hwc-cta" style={{ fontFamily: display, fontSize: "var(--h2)", fontWeight: 700, color: "var(--color-text)", letterSpacing: "-0.01em", lineHeight: 1.08 }}>
            Run these checks on your business.
          </h2>
          <p style={{ color: "var(--color-text-body)", fontSize: "var(--step-2)", lineHeight: 1.6, marginTop: "0.75rem" }}>
            Get your own Scorecard and hold it up against the list above.
          </p>
        </div>
        <div className="flex flex-wrap items-center" style={{ gap: "0.75rem" }}>
          <PrimaryCta href="/audit#check">Get my free Scorecard</PrimaryCta>
          <SecondaryCta href={SITE.bookPath}>{`Talk to ${SITE.founderFirstName}`}</SecondaryCta>
        </div>
        <p style={{ width: "100%", margin: 0, fontSize: "var(--step-2)", color: "var(--color-text-body)", lineHeight: 1.6 }}>
          Also see the Scorecard for <a href="/solar-and-battery" className="gv-link">Solar & Battery installers</a> and <a href="/hvac" className="gv-link">HVAC installers</a>.
        </p>
      </div>
    </section>
  );
}
