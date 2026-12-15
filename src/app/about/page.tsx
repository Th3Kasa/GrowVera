import Breadcrumbs from "@/components/Breadcrumbs";
import FounderNote from "@/components/FounderNote";
import { Section, body, h1, h2, h3, lead, muted } from "@/components/home/ui";
import FounderPortrait from "@/components/trust/FounderPortrait";
import FounderVideo from "@/components/trust/FounderVideo";
import JobPhotos from "@/components/trust/JobPhotos";
import NextSteps, { SCORECARD_STEPS } from "@/components/trust/NextSteps";
import SourceLine from "@/components/trust/SourceLine";
import { PrimaryCta, SecondaryCta } from "@/components/trust/TrustButtons";
import TrustStyles from "@/components/trust/TrustStyles";
import { PROOF } from "@/content/proof";
import { SITE, SITE_URL, pageMetadata } from "@/lib/site";

export const metadata = pageMetadata({
  path: "/about",
  title: "About Basem, Founder",
  description: "Meet Basem, the Sydney founder of GrowVera. Why he checks what homeowners see when they look up a solar, battery or HVAC installer, and how he works.",
});

const PAGE_URL = `${SITE_URL}/about`;
const CRUMBS = [{ name: "Home", href: "/" }, { name: "About" }] as const;

const STORY = [
  "Before GrowVera, Basem was a relationship manager at a Sydney financial advice practice. He looked after 450 clients across four advisers. He answered 60 to 80 client questions a week, each by the next business day.",
  "Most questions were small: a form, a date, a worry about a letter. But each answer weighed a lot. A client who got a clear reply felt looked after. A client who got a vague one, or waited, began to wonder who was running things.",
  "Installers face the same moment before anyone has spoken to them. Say you run a solar business. A homeowner sends you a quote request, and two more to your rivals. Before anyone replies, they open each site on their phone and read the reviews. In seconds they decide who looks easy to trust and easy to reach.",
  "So Basem built GrowVera to show you that moment from the homeowner's side. Then you choose what to fix.",
];

const DOES = [
  { title: "Your website on a phone", text: "Can a homeowner find the quote button and tap to call?" },
  { title: "Your name on Google", text: "How your star rating and review count read beside the rivals a homeowner is also comparing." },
  { title: "A bonus AI check", text: "Whether AI assistants name you for your area." },
] as const;

const NOT_FOR = [
  "Fake reviews, paid links or link swaps",
  "Buying or selling leads",
  "Businesses that are not Australian solar, battery or ducted-HVAC installers",
] as const;

const WORKS = [
  { title: "Plain-English handover", text: "Since January 2026 Basem has built automation for small businesses, a children's charity and community groups. Each job comes with plain-English guides, so you do not need technical knowledge." },
  { title: "Your written approval first", text: "Nothing goes on your website or Google profile until you approve the exact wording in writing." },
  { title: "Installers only", text: "Basem works only with Australian solar, battery and ducted-HVAC installers, and builds GrowVera's checks himself. He speaks English and Arabic." },
] as const;

function ld() {
  const photo = PROOF.founderPhoto;
  return {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "AboutPage",
        "@id": `${PAGE_URL}#webpage`,
        url: PAGE_URL,
        name: "About Basem, Founder",
        inLanguage: "en-AU",
        isPartOf: { "@id": `${SITE_URL}/#website` },
        mainEntity: { "@id": `${PAGE_URL}#basem` },
      },
      {
        "@type": "Person",
        "@id": `${PAGE_URL}#basem`,
        name: SITE.founderFirstName,
        jobTitle: "Founder",
        worksFor: { "@id": `${SITE_URL}/#organization` },
        ...(photo ? { image: `${SITE_URL}${photo.src}` } : {}),
        sameAs: PROOF.socialLinks.map((l) => l.href),
      },
      {
        "@type": "BreadcrumbList",
        itemListElement: CRUMBS.map((c, i) => ({
          "@type": "ListItem",
          position: i + 1,
          name: c.name,
          item: i === CRUMBS.length - 1 ? PAGE_URL : `${SITE_URL}/`,
        })),
      },
    ],
  };
}

function Points({ items }: { items: readonly { title: string; text: string }[] }) {
  return (
    <ul style={{ listStyle: "none", margin: "var(--space-3) 0 0", padding: 0, display: "grid", gap: "1.25rem" }}>
      {items.map((item) => (
        <li key={item.title}>
          <h3 style={h3}>{item.title}</h3>
          <p style={{ ...body, maxWidth: "38rem" }}>{item.text}</p>
        </li>
      ))}
    </ul>
  );
}

export default function AboutPage() {
  return (
    <div style={{ background: "var(--color-bg)" }}>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(ld()) }} />

      <TrustStyles />
      <section aria-labelledby="about-title" style={{ paddingTop: "clamp(6.5rem, 11vw, 8.5rem)", paddingBottom: "var(--space-section)" }}>
        <div className="gv-container">
          <div style={{ maxWidth: "48rem" }}>
            <Breadcrumbs items={CRUMBS} />
            <h1 id="about-title" style={h1}>About GrowVera and its founder, Basem</h1>
            <p style={{ ...lead, margin: "0 0 var(--space-3)" }}>
              Basem built GrowVera to show installers what a homeowner sees before they reply.
            </p>
            <div style={{ display: "flex", flexWrap: "wrap", gap: "1.25rem 1.5rem", alignItems: "center" }}>
              <FounderPortrait />
              <PrimaryCta href="/audit#check">Get my free Scorecard</PrimaryCta>
            </div>
          </div>
        </div>
      </section>

      <FounderVideo />

      <Section id="story" labelledBy="story-title" tint width="narrow">
        <h2 id="story-title" style={h2}>Trust is won or lost in the answer</h2>
        <div style={{ display: "grid", gap: "1.1rem", marginTop: "var(--space-3)" }}>
          {STORY.map((p, i) => (
            <div key={p.slice(0, 24)}>
              <p style={body}>{p}</p>
              {i === 0 ? <SourceLine>Source: Basem&rsquo;s own account of his previous role, as at 15 December 2026.</SourceLine> : null}
            </div>
          ))}
        </div>
      </Section>

      <Section id="what" labelledBy="what-title" width="narrow">
        <h2 id="what-title" style={h2}>What GrowVera does</h2>
        <p style={{ ...muted, marginTop: "0.5rem" }}>The free Scorecard looks at what a homeowner sees before they reply. Fixes are paid, and you choose which ones.</p>
        <Points items={DOES} />
      </Section>

      <Section id="how" labelledBy="how-title" tint width="narrow">
        <h2 id="how-title" style={h2}>How Basem works</h2>
        <p style={{ ...muted, marginTop: "0.5rem" }}>Basem has a Bachelor of Commerce (Finance) from Macquarie University.</p>
        <Points items={WORKS} />
        <SourceLine>Source: Basem&rsquo;s own work record, as at 15 December 2026.</SourceLine>
      </Section>

      <JobPhotos />

      <Section id="limit" labelledBy="limit-title" width="narrow">
        <h2 id="limit-title" style={h2}>What can GrowVera not show you yet?</h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-6" style={{ marginTop: "var(--space-3)" }}>
          <div style={{ borderTop: "2px solid var(--color-text)", paddingTop: "var(--space-2)" }}>
            <h3 style={h3}>Upside</h3>
            <p style={body}>The Scorecard comes first. It shows you the evidence for your own business, and you decide what to do with it.</p>
          </div>
          <div style={{ borderTop: "1px solid var(--color-border-strong)", paddingTop: "var(--space-2)" }}>
            <h3 style={h3}>Downside</h3>
            <p style={body}>GrowVera is new. There are no installer results to show yet, and this site does not pretend otherwise.</p>
          </div>
        </div>
      </Section>

      <Section id="not-for" labelledBy="notfor-title" tint width="narrow">
        <h2 id="notfor-title" style={h2}>Who we&rsquo;re probably not right for</h2>
        <ul style={{ margin: "var(--space-3) 0 0", paddingLeft: "1.25rem", display: "grid", gap: "0.65rem", ...body }}>
          {NOT_FOR.map((item) => (
            <li key={item}>{item}</li>
          ))}
        </ul>
      </Section>

      <Section id="yours" labelledBy="yours-title" width="narrow">
        <h2 id="yours-title" style={h2}>What stays yours?</h2>
        <p style={{ ...body, margin: "var(--space-3) 0 0", maxWidth: "38rem" }}>
          GrowVera checks what homeowners see and does the fixes you choose. Your website, your Google Business Profile, your review links and your tools stay yours, in your name.
        </p>
        <h2 style={{ ...h2, marginTop: "var(--space-4)" }}>Do you need my passwords?</h2>
        <p style={{ ...body, margin: "var(--space-3) 0 0", maxWidth: "38rem" }}>
          No. If you hire GrowVera for fixes, you invite GrowVera to your accounts as a user, by email. You never share a password.
        </p>
      </Section>

      <Section id="next" labelledBy="next-title" tint width="narrow">
        <h2 id="next-title" style={h2}>Start with a Scorecard, or a conversation</h2>
        <p style={{ ...body, margin: "0 0 var(--space-3)", maxWidth: "36rem" }}>
          Get the Scorecard to see your business the way a homeowner does. Or talk to Basem first. You can also write to <a href={`mailto:${SITE.email}`} className="gv-link">{SITE.email}</a>.
        </p>
        <FounderNote />
        <div style={{ display: "flex", flexWrap: "wrap", gap: "1rem 1.5rem", alignItems: "center", marginTop: "var(--space-3)" }}>
          <PrimaryCta href="/audit#check">Get my free Scorecard</PrimaryCta>
          <SecondaryCta href={SITE.bookPath}>Book a short call with Basem</SecondaryCta>
        </div>
        <NextSteps steps={SCORECARD_STEPS} />
      </Section>
    </div>
  );
}
