import Breadcrumbs from "@/components/Breadcrumbs";
import { RunCheck, Section, body, h1, h2, lead, muted } from "@/components/home/ui";
import { SITE, pageMetadata } from "@/lib/site";

export const metadata = pageMetadata({
  path: "/contact",
  title: "Contact GrowVera",
  description: "Contact GrowVera, run by Basem from Sydney. Call, email, or book a free call. Works across Australia.",
});

const CRUMBS = [{ name: "Home", href: "/" }, { name: "Contact" }] as const;

export default function ContactPage() {
  return (
    <div style={{ background: "var(--color-bg)" }}>
      <section aria-labelledby="contact-title" style={{ paddingTop: "clamp(6.5rem, 11vw, 8.5rem)", paddingBottom: "var(--space-section)" }}>
        <div className="gv-container">
          <div style={{ maxWidth: "48rem" }}>
            <Breadcrumbs items={CRUMBS} />
            <h1 id="contact-title" style={h1}>Contact GrowVera</h1>
            <p style={{ ...lead, margin: "0 0 var(--space-4)" }}>
              GrowVera is run by Basem from Sydney and works with solar, battery and HVAC installers across Australia. Call, email, or book a free call.
            </p>
          </div>
        </div>
      </section>

      <Section id="ways" labelledBy="ways-title" tint width="narrow">
        <h2 id="ways-title" style={h2}>Ways to reach us</h2>
        <ul style={{ listStyle: "none", margin: "var(--space-3) 0 0", padding: 0, display: "grid", gap: "1rem" }}>
          <li>
            <p style={{ ...body, margin: 0 }}>Phone: <a href={SITE.phoneHref} className="gv-link">{SITE.phone}</a></p>
          </li>
          <li>
            <p style={{ ...body, margin: 0 }}>Email: <a href={`mailto:${SITE.email}`} className="gv-link">{SITE.email}</a></p>
          </li>
        </ul>
        <p style={{ ...muted, marginTop: "var(--space-3)" }}>Sydney, works across Australia.</p>
      </Section>

      <Section id="book" labelledBy="book-title" width="narrow">
        <h2 id="book-title" style={h2}>Book a free call</h2>
        <p style={{ ...body, margin: "var(--space-3) 0 0", maxWidth: "36rem" }}>
          Book a free call and we will see if it is a fit. Not ready yet? Get a free Scorecard first.
        </p>
        <div style={{ display: "flex", flexWrap: "wrap", gap: "1rem 1.5rem", alignItems: "center", marginTop: "var(--space-4)" }}>
          <RunCheck href={SITE.bookPath}>Book a free call</RunCheck>
          <a href="/audit#check" className="gv-link">Or get a free Scorecard</a>
        </div>
      </Section>
    </div>
  );
}
