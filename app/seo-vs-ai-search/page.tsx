import type { Metadata } from "next";
import { BookLink, CTA, RunCheck, Section, body, h1, h2, lead, muted } from "@/components/home/ui";
import { pageMetadata } from "@/lib/site";

const PATH = "/seo-vs-ai-search";

export const metadata: Metadata = pageMetadata({
  path: PATH,
  title: "SEO vs AI search for Solar & Battery and HVAC installers",
  description: "How homeowners research a Solar & Battery or HVAC installer: Google results, Google reviews and AI assistant answers, and how they fit together.",
});

/** How a homeowner researches an installer, and where SEO, AEO and GEO fit. Short, static. */
export default function SeoVsAiSearchPage() {
  return (
    <div className="home-pad" style={{ background: "var(--color-bg)" }}>
      <section aria-labelledby="seo-title" style={{ paddingTop: "clamp(6rem, 10vw, 8rem)", paddingBottom: "var(--space-4)" }}>
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <h1 id="seo-title" style={{ ...h1, maxWidth: "44rem" }}>How homeowners find an installer: search, reviews and AI answers</h1>
          <p style={lead}>A homeowner looking for solar, a battery or ducted air conditioning often uses all three, sometimes in the same evening. Here is how they fit together.</p>
        </div>
      </section>

      <Section id="search-results" labelledBy="search-title" width="base">
        <h2 id="search-title" style={h2}>Google search results</h2>
        <p style={body}>A homeowner searches for something like &ldquo;battery installers Penrith&rdquo; and gets a list of businesses near that suburb. Each one links to a website and a map listing.</p>
        <p style={body}>Your website and map listing need the same business details, so the homeowner can find you quickly and trust what they see.</p>
      </Section>

      <Section id="reviews" labelledBy="reviews-title" tint width="base">
        <h2 id="reviews-title" style={h2}>Google reviews beside each name</h2>
        <p style={body}>On the map listing, the rating and review count sit next to your name. A homeowner comparing panel installers in Western Sydney often reads those numbers before opening a single website.</p>
        <p style={body}>Recent, specific reviews tell a homeowner more than an old star rating alone.</p>
      </Section>

      <Section id="ai-answers" labelledBy="ai-title" width="base">
        <h2 id="ai-title" style={h2}>AI assistant answers</h2>
        <p style={body}>Some homeowners ask an AI assistant directly, such as who installs ducted air conditioning in Brisbane&apos;s south-east. The assistant writes a short answer that names only a few businesses.</p>
        <p style={body}>That answer draws on public pages, directories and reviews, so it depends on the same information as the other two.</p>
      </Section>

      <Section id="aeo-geo" labelledBy="aeo-geo-title" tint width="base">
        <h2 id="aeo-geo-title" style={h2}>SEO, AEO and GEO in plain words</h2>
        <p style={body}>SEO is the work that helps your pages rank in a list of search results. AEO and GEO aim at the answers an assistant writes, so they rest on the same public information.</p>
        <p style={muted}>No single switch controls any of them. Clear, consistent details across your website, listings and reviews are the work.</p>
      </Section>

      <Section id="how-they-work-together" labelledBy="together-title" width="base">
        <h2 id="together-title" style={h2}>How they work together</h2>
        <p style={body}>Search gives the list. Reviews help a homeowner choose from it. AI assistant answers add a short summary on top.</p>
        <p style={body}>The free Scorecard checks the first two in order: your website&apos;s enquiry path, then your Google reviews next to nearby installers. As a bonus, it records what AI assistants say when asked about your work. Basem checks every Scorecard by hand before it is emailed.</p>
      </Section>

      <Section id="next" labelledBy="next-title" tint width="base">
        <h2 id="next-title" style={h2}>See where your business stands</h2>
        <p style={body}>Send your business name, trade and suburb. It is free and needs no logins. It is not instant: Basem checks it and emails it to you.</p>
        <div style={{ display: "flex", flexWrap: "wrap", gap: "1rem 1.5rem", alignItems: "center", marginTop: "var(--space-4)" }}>
          <RunCheck href="/#check">{CTA.hero}</RunCheck>
          <BookLink label={CTA.talkShort} />
        </div>
      </Section>
    </div>
  );
}
