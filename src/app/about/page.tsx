import Breadcrumbs from "@/components/Breadcrumbs";
import FounderNote from "@/components/FounderNote";
import { RunCheck, Section, body, h1, h2, h3, lead, muted } from "@/components/home/ui";
import { PROOF } from "@/content/proof";
import { SITE, SITE_URL, pageMetadata } from "@/lib/site";

export const metadata = pageMetadata({
  path: "/about",
  title: "About Basem, Founder",
  description: "Meet Basem, the Sydney founder of GrowVera. Why he is taking on 3 solar, battery and HVAC businesses and charging nothing until they have 10 booked quote visits.",
});

const PAGE_URL = `${SITE_URL}/about`;
const CRUMBS = [{ name: "Home", href: "/" }, { name: "About" }] as const;

/** The owner's story (16 Dec 2026), in his own words. */
const STORY = [
  "I'm Basem. I've spent this year deep in AI, and now I want to use it to help local businesses get more work.",
  "I'm looking for 3 solar or HVAC businesses that want more jobs. My offer: I'll get you 10 booked quote visits in 60 days, and you don't pay me a cent until we hit 10.",
  "I run your Facebook and Instagram ads (you cover the ad budget, paid straight to Meta). As part of the work, I set up instant replies to your enquiries, booking into your calendar, and reminders so the customer turns up.",
  "We agree my price in our first meeting. If I get you to 10, you become a paying client at that price. If I don't, you owe me nothing.",
  "I'm doing it this way because I'm building my first case studies, so I'm putting my time on the line to prove it works. All I ask in return is an honest video about how it went.",
];

const DOES = [
  { title: "Your Facebook and Instagram ads", text: "Built and run for your business. You approve every ad before it goes live, and you pay Meta for the ad budget from your own account." },
  { title: "Instant replies and booking, set up for you", text: "As part of the work, I set up an instant reply to each enquiry, booking into your calendar, and a reminder so the customer turns up." },
  { title: "A count you can see", text: "Every booked quote visit is counted, so you both know where you are on the way to 10." },
] as const;

const BEFORE = [
  { title: "450 clients, every question answered", text: "Before GrowVera, Basem was a relationship manager at a Sydney financial advice practice. He looked after 450 clients across four advisers and answered 60 to 80 of their questions a week." },
  { title: "A year building with AI", text: "Since January 2026 Basem has built automation for small businesses, a children's charity and community groups. Each job comes with plain-English guides, so you don't need technical knowledge." },
  { title: "Your written approval first", text: "Nothing goes live for your business, ads included, until you approve the exact wording in writing. Basem speaks English and Arabic." },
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

      <section aria-labelledby="about-title" style={{ paddingTop: "clamp(6.5rem, 11vw, 8.5rem)", paddingBottom: "var(--space-section)" }}>
        <div className="gv-container">
          <div style={{ maxWidth: "48rem" }}>
            <Breadcrumbs items={CRUMBS} />
            <h1 id="about-title" style={h1}>Meet Basem, the founder behind GrowVera</h1>
            <p style={{ ...lead, margin: "0 0 var(--space-4)" }}>
              GrowVera is a Sydney business run by Basem. He is taking on 3 solar, battery and HVAC businesses and aiming to get each one 10 booked quote visits in 60 days. They pay him nothing until they hit 10.
            </p>
            <FounderNote />
          </div>
        </div>
      </section>

      <Section id="story" labelledBy="story-title" tint width="narrow">
        <h2 id="story-title" style={h2}>In Basem&apos;s words</h2>
        <div style={{ display: "grid", gap: "1.1rem", marginTop: "var(--space-3)" }}>
          {STORY.map((p) => (
            <p key={p.slice(0, 24)} style={body}>{p}</p>
          ))}
        </div>
      </Section>

      <Section id="what" labelledBy="what-title" width="narrow">
        <h2 id="what-title" style={h2}>What GrowVera does</h2>
        <p style={{ ...muted, marginTop: "0.5rem" }}>More booked quote visits for your business. More quotes give you more chances to win jobs.</p>
        <Points items={DOES} />
      </Section>

      <Section id="how" labelledBy="how-title" tint width="narrow">
        <h2 id="how-title" style={h2}>Before GrowVera</h2>
        <p style={{ ...muted, marginTop: "0.5rem" }}>Basem has a Bachelor of Commerce (Finance) from Macquarie University.</p>
        <Points items={BEFORE} />
      </Section>

      <Section id="limit" labelledBy="limit-title" width="narrow">
        <h2 id="limit-title" style={h2}>What can GrowVera not show you yet?</h2>
        <p style={{ ...body, margin: "var(--space-3) 0 0", maxWidth: "38rem" }}>
          GrowVera is new. There are no installer results to show yet, and this site does not pretend otherwise. That is why the first 3 businesses pay nothing until they have had 10 booked quote visits. The proof gets built with you, and you only pay once it's there.
        </p>
      </Section>

      <Section id="yours" labelledBy="yours-title" tint width="narrow">
        <h2 id="yours-title" style={h2}>What stays yours?</h2>
        <p style={{ ...body, margin: "var(--space-3) 0 0", maxWidth: "38rem" }}>
          The ads run for your business, and every enquiry they bring in comes to you. Your Facebook page, your website, your Google Business Profile and your tools stay yours, in your name.
        </p>
        <h2 style={{ ...h2, marginTop: "var(--space-4)" }}>Do you need my passwords?</h2>
        <p style={{ ...body, margin: "var(--space-3) 0 0", maxWidth: "38rem" }}>
          No. You add GrowVera to your accounts as a user or partner, by email, and you can remove it any time. You never share a password.
        </p>
      </Section>

      <Section id="next" labelledBy="next-title" width="narrow">
        <h2 id="next-title" style={h2}>Want one of the 3 places?</h2>
        <p style={{ ...body, margin: 0, maxWidth: "36rem" }}>
          Book a free call and we&apos;ll see if it&apos;s a fit. Not ready yet? Get a free Scorecard first. You can also write to <a href={`mailto:${SITE.email}`} className="gv-link">{SITE.email}</a>.
        </p>
        <div style={{ display: "flex", flexWrap: "wrap", gap: "1rem 1.5rem", alignItems: "center", marginTop: "var(--space-4)" }}>
          <RunCheck href={SITE.bookPath}>Apply for one of the 3 places</RunCheck>
          <a href="/audit#check" className="gv-link">Or get a free Scorecard</a>
        </div>
      </Section>
    </div>
  );
}
