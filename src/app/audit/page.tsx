import ScorecardForm from "@/components/ScorecardForm";
import ScrollReveal from "@/components/ScrollReveal";
import { pageMetadata, SITE_URL } from "@/lib/site";
import { paidAuditEnabled } from "@/lib/tiers";
import { SCORECARD_NAME, freeCheckBandLine, freeCheckLive, freeCheckMethod, scorecardTurnaroundLine } from "@/lib/freeCheck";
import ScorecardSample from "@/components/visuals/ScorecardSample";
import { h1 } from "@/components/home/ui";
import Breadcrumbs from "@/components/Breadcrumbs";

const paidAudit = paidAuditEnabled();

export const metadata = pageMetadata({
  path: "/audit",
  title: "Free Scorecard for Solar & HVAC Installers",
  description: "A free Scorecard for Solar & Battery and HVAC installers: your website enquiry path, Google reviews next to nearby installers and AI assistant answers.",
});

/** Visible breadcrumb trail; the BreadcrumbList JSON-LD below uses the same names. */
const CRUMBS = [{ name: "Home", href: "/" }, { name: "Free Scorecard" }] as const;

const BREADCRUMB_LD = {
  "@context": "https://schema.org",
  "@type": "BreadcrumbList",
  itemListElement: [
    { "@type": "ListItem", position: 1, name: CRUMBS[0].name, item: `${SITE_URL}/` },
    { "@type": "ListItem", position: 2, name: CRUMBS[1].name, item: `${SITE_URL}/audit` },
  ],
};

/** What happens next. Step 1 follows the freeCheckLive() branch, the same wording the home FAQ uses. */
function nextSteps(live: boolean): readonly string[] {
  return [
    live ? "Basem sends you every Scorecard. No fixed time." : "Basem checks every Scorecard by hand before it is emailed. No fixed time.",
    "An optional call with Basem, if you want to talk it through.",
    "Paid work only starts after a written scope you agree to.",
  ];
}

/** The free Scorecard page: what it checks, the form, and what happens next. */
export default function AuditPage() {
  const turnaround = scorecardTurnaroundLine();
  const steps = nextSteps(freeCheckLive());
  return (
    <div style={{ background: "var(--color-bg)" }}>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(BREADCRUMB_LD) }} />
      <section style={{ background: "var(--color-bg-section)" }}>
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 lg:grid-cols-[1fr_minmax(0,30rem)] gap-10 lg:gap-x-14 lg:gap-y-0 items-center" style={{ paddingTop: "clamp(6.5rem, 12vw, 9rem)", paddingBottom: "clamp(3rem, 7vw, 6rem)" }}>
          <ScrollReveal className="lg:self-end">
            <Breadcrumbs items={CRUMBS} />
            <h1 style={{ ...h1, marginBottom: "1.1rem" }}>Get your free Scorecard</h1>
            <p style={{ color: "var(--color-text-muted)", fontSize: "1.0625rem", lineHeight: 1.65, maxWidth: "32rem", marginBottom: "1.5rem" }}>
              Homeowners look you up before they call back. The Scorecard checks your website on a phone, your Google reviews next to nearby installers and, as a bonus, AI assistant answers. {freeCheckBandLine()}
            </p>
            <h2 style={{ fontFamily: "var(--font-display), system-ui, sans-serif", fontSize: "1.1rem", fontWeight: 700, color: "var(--color-text)", marginBottom: "0.6rem" }}>What do I need to send?</h2>
            <p style={{ color: "var(--color-text-muted)", fontSize: "0.98rem", lineHeight: 1.55, marginBottom: "1.5rem" }}>
              Send your business name, your trade (Solar & Battery or HVAC), your suburb, your name and your email. You do not need to give us any logins. We ask for your website after you send the form, as an optional question.
            </p>
            <h2 style={{ fontFamily: "var(--font-display), system-ui, sans-serif", fontSize: "1.1rem", fontWeight: 700, color: "var(--color-text)", marginBottom: "0.6rem" }}>What happens next</h2>
            <ol style={{ margin: 0, paddingLeft: "1.25rem", display: "grid", gap: "0.45rem" }}>
              {steps.map((line, i) => (
                <li key={line} style={{ color: "var(--color-text-muted)", fontSize: "0.98rem", lineHeight: 1.5 }}>
                  {i === 1 ? <a href="/book" className="gv-link">{line}</a> : line}
                </li>
              ))}
            </ol>
            {turnaround ? <p style={{ color: "var(--color-text-muted)", fontSize: "0.98rem", lineHeight: 1.5, marginTop: "0.6rem" }}>{turnaround}</p> : null}
          </ScrollReveal>
          <ScrollReveal delay={0.08} className="lg:col-start-2 lg:row-start-1">
            <ScorecardForm id="check" paidAudit={paidAudit} />
            <p style={{ color: "var(--color-text-muted)", fontSize: "0.875rem", lineHeight: 1.5, marginTop: "0.9rem" }}>
              We use your details only to prepare your Scorecard and reply to you. See our <a href="/privacy" className="gv-link">Privacy Policy</a>.
            </p>
          </ScrollReveal>
        </div>
      </section>
      <section style={{ paddingTop: "clamp(2.5rem, 5vw, 4rem)" }}>
        <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8">
          <h2 style={{ fontFamily: "var(--font-display), system-ui, sans-serif", fontSize: "1.4rem", fontWeight: 700, color: "var(--color-text)", marginBottom: "0.8rem" }}>What is the free Scorecard?</h2>
          <p style={{ color: "var(--color-text-muted)", fontSize: "1rem", lineHeight: 1.6, marginBottom: "2rem" }}>
            The free Scorecard from GrowVera, a Sydney-based service for Australian installers, shows what a homeowner sees when they look up your business as a solar, battery or HVAC installer. It checks your enquiry path: how a homeowner gets from your site to a quote request. It also checks your Google reviews beside nearby installers, and whether AI assistants name you.
          </p>
          <h2 style={{ fontFamily: "var(--font-display), system-ui, sans-serif", fontSize: "1.4rem", fontWeight: 700, color: "var(--color-text)", marginBottom: "0.8rem" }}>{`What the ${SCORECARD_NAME} checks`}</h2>
          <ol style={{ margin: 0, paddingLeft: "1.25rem", display: "grid", gap: "0.5rem" }}>
            {freeCheckMethod().map((item) => (
              <li key={item} style={{ color: "var(--color-text-muted)", fontSize: "1rem", lineHeight: 1.55 }}>{item}</li>
            ))}
          </ol>
          <p style={{ color: "var(--color-text-muted)", fontSize: "1rem", lineHeight: 1.6, marginTop: "1rem" }}>
            <a href="/how-we-check" className="gv-link">See how the Scorecard is checked</a>
          </p>
        </div>
        <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8" style={{ marginTop: "2rem" }}>
          <ScorecardSample />
        </div>
      </section>
      <section style={{ paddingTop: "clamp(1.5rem, 3vw, 2rem)", paddingBottom: "clamp(3rem, 7vw, 5rem)" }}>
        <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8">
          <p style={{ fontSize: "1rem", color: "var(--color-text)", lineHeight: 1.6, marginBottom: "1rem" }}>
            For each trade, see the <a href="/solar-and-battery" className="gv-link">Scorecard for Solar & Battery installers</a> or the <a href="/hvac" className="gv-link">Scorecard for HVAC installers</a>.
          </p>
          <p style={{ fontSize: "1rem", color: "var(--color-text)", lineHeight: 1.6 }}>
            Paid plans are listed with their prices on the pricing page.{" "}
            <a href="/pricing" style={{ color: "var(--color-accent)", fontWeight: 700 }}>See pricing</a>
          </p>
        </div>
      </section>
    </div>
  );
}
