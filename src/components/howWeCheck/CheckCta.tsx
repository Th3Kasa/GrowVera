import CtaBand from "@/components/CtaBand";
import { SITE } from "@/lib/site";

/** Closing band: the free Scorecard form at /audit#check, or a call with the founder at /book. Uses the shared dark-green CtaBand with this page's existing copy. */
export default function CheckCta() {
  return (
    <CtaBand
      id="hwc-cta"
      title="Run these checks on your business."
      sub="Get your own Scorecard and hold it up against the list above."
      primary={{ label: "Get my free Scorecard", href: "/audit#check" }}
      secondary={{ label: `Talk to ${SITE.founderFirstName}`, href: SITE.bookPath }}
    >
      <p style={{ margin: "1.5rem auto 0", maxWidth: "38rem", fontSize: "0.95rem", color: "var(--color-on-dark-92)", lineHeight: 1.6 }}>
        Also see the Scorecard for <a href="/solar-and-battery" style={{ color: "#fff", textUnderlineOffset: "3px" }}>Solar & Battery installers</a> and <a href="/hvac" style={{ color: "#fff", textUnderlineOffset: "3px" }}>HVAC installers</a>.
      </p>
    </CtaBand>
  );
}
