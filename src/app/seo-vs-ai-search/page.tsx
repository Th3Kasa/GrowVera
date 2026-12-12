import type { CSSProperties } from "react";
import type { Metadata } from "next";
import { BookLink, CTA, Eyebrow, RunCheck, body, h1, h2, lead } from "@/components/home/ui";
import { SITE_URL, pageMetadata } from "@/lib/site";
import { freeCheckLive } from "@/lib/freeCheck";

const PATH = "/seo-vs-ai-search";

export const metadata: Metadata = pageMetadata({
  path: PATH,
  title: "SEO vs AI Search for Solar and HVAC Installers",
  description: "How homeowners research a Solar & Battery or HVAC installer across Google results, Google reviews and AI assistant answers, and how the three fit together.",
});

/** The short answer a search result or AI assistant can quote: 40 to 60 words. */
const ANSWER =
  "Search engine optimisation (SEO) helps your pages rank in a list of results. Answer engine optimisation (AEO) and generative engine optimisation (GEO) aim at the short answers AI assistants write. All three rest on the same public information: your website, your Google Business Profile, directory listings and reviews. Keeping those clear and consistent is the work.";

const SECTIONS = [
  { id: "search-results", title: "Google search results" },
  { id: "reviews", title: "Google reviews beside each name" },
  { id: "ai-answers", title: "AI assistant answers" },
  { id: "aeo-geo", title: "SEO, AEO and GEO in plain words" },
  { id: "how-they-work-together", title: "How they work together" },
] as const;

const p: CSSProperties = { ...body, margin: "0 0 1.1rem", maxWidth: "65ch" };
const heading = (id: string): CSSProperties => ({ ...h2, fontSize: "var(--step-5)", margin: id === "search-results" ? "0 0 1rem" : "3rem 0 1rem" });

function ld() {
  return {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "Article",
        "@id": `${SITE_URL}${PATH}#article`,
        headline: "How homeowners find an installer: search, reviews and AI answers",
        description: ANSWER,
        inLanguage: "en-AU",
        mainEntityOfPage: `${SITE_URL}${PATH}`,
        author: { "@id": `${SITE_URL}/#organization` },
        publisher: { "@id": `${SITE_URL}/#organization` },
      },
      {
        "@type": "BreadcrumbList",
        itemListElement: [
          { "@type": "ListItem", position: 1, name: "Home", item: `${SITE_URL}/` },
          { "@type": "ListItem", position: 2, name: "SEO vs AI search", item: `${SITE_URL}${PATH}` },
        ],
      },
    ],
  };
}

/** How a homeowner researches an installer, and where SEO, AEO and GEO fit. One article column with a contents list. */
export default function SeoVsAiSearchPage() {
  return (
    <div style={{ background: "var(--color-bg)" }}>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(ld()) }} />
      <section aria-labelledby="seo-title" style={{ paddingTop: "clamp(6rem, 10vw, 8rem)", paddingBottom: "clamp(2.5rem, 5vw, 3.5rem)", borderBottom: "1px solid var(--color-border)" }}>
        <div className="gv-container">
          <Eyebrow>Guide</Eyebrow>
          <h1 id="seo-title" style={{ ...h1, maxWidth: "48rem" }}>How homeowners find an installer: search, reviews and AI answers</h1>
          <p style={{ ...lead, margin: "1.1rem 0 0", maxWidth: "42rem" }}>If homeowners can’t find you in search results, reviews or AI answers, they can call someone they did find. Here is how the three fit together, and what each one needs from you.</p>
        </div>
      </section>

      <div className="gv-container gv-section grid grid-cols-1 lg:grid-cols-12 gap-x-10 gap-y-8">
        <aside className="lg:col-span-3" aria-label="On this page">
          <nav className="lg:sticky" style={{ top: "6rem" }}>
            <p style={{ margin: "0 0 0.6rem", fontSize: "0.85rem", fontWeight: 600, color: "var(--color-text-muted)" }}>On this page</p>
            <ol style={{ listStyle: "none", margin: 0, padding: 0, display: "grid", gap: "0.45rem", borderLeft: "1px solid var(--color-border-strong)" }}>
              {SECTIONS.map((sec) => (
                <li key={sec.id}>
                  <a href={`#${sec.id}`} style={{ display: "block", padding: "0.15rem 0 0.15rem 0.9rem", fontSize: "0.92rem", color: "var(--color-text-body)", textDecoration: "none" }}>{sec.title}</a>
                </li>
              ))}
            </ol>
          </nav>
        </aside>

        <article className="lg:col-span-8 lg:col-start-5">
          <div data-answer-block="" style={{ background: "var(--color-bg-section)", border: "1px solid var(--color-border-strong)", borderRadius: "var(--radius-1)", padding: "1.25rem 1.4rem", marginBottom: "2.5rem", maxWidth: "65ch" }}>
            <h2 style={{ margin: "0 0 0.5rem", fontFamily: "var(--font-display)", fontSize: "1.15rem", fontWeight: 700, color: "var(--color-text)" }}>In short</h2>
            <p style={{ ...body, margin: 0 }}>{ANSWER}</p>
          </div>

          <section id="search-results" aria-labelledby="search-title" style={{ scrollMarginTop: "6rem" }}>
            <h2 id="search-title" style={heading("search-results")}>Google search results</h2>
            <p style={p}>A homeowner searches for something like &ldquo;battery installers Penrith&rdquo; and gets a list of businesses near that suburb. Each one links to a website and a map listing.</p>
            <p style={p}>Your website and map listing need the same business details, so the homeowner can find you quickly and trust what they see.</p>
          </section>

          <section id="reviews" aria-labelledby="reviews-title" style={{ scrollMarginTop: "6rem" }}>
            <h2 id="reviews-title" style={heading("reviews")}>Google reviews beside each name</h2>
            <p style={p}>On the map listing, the rating and review count sit next to your name. A homeowner comparing panel installers in Western Sydney often reads those numbers before opening a single website.</p>
            <p style={p}>Recent, specific reviews tell a homeowner more than an old star rating alone.</p>
          </section>

          <section id="ai-answers" aria-labelledby="ai-title" style={{ scrollMarginTop: "6rem" }}>
            <h2 id="ai-title" style={heading("ai-answers")}>AI assistant answers</h2>
            <p style={p}>Some homeowners ask an AI assistant directly, such as who installs ducted air conditioning in Brisbane&apos;s south-east. The assistant writes a short answer that names only a few businesses.</p>
            <p style={p}>That answer draws on public pages, directories and reviews, so it depends on the same information as the other two.</p>
          </section>

          <section id="aeo-geo" aria-labelledby="aeo-geo-title" style={{ scrollMarginTop: "6rem" }}>
            <h2 id="aeo-geo-title" style={heading("aeo-geo")}>SEO, AEO and GEO in plain words</h2>
            <p style={p}>SEO is the work that helps your pages rank in a list of search results. AEO and GEO aim at the answers an assistant writes, so they rest on the same public information.</p>
            <p style={{ ...p, color: "var(--color-text-muted)" }}>No single switch controls any of them. Clear, consistent details across your website, listings and reviews are the work.</p>
          </section>

          <section id="how-they-work-together" aria-labelledby="together-title" style={{ scrollMarginTop: "6rem" }}>
            <h2 id="together-title" style={heading("how-they-work-together")}>How they work together</h2>
            <p style={p}>Search gives the list. Reviews help a homeowner choose from it. AI assistant answers add a short summary on top.</p>
            <p style={p}>The free Scorecard checks the first two in order: your website&apos;s enquiry path, then your Google reviews next to nearby installers. As a bonus, it records what AI assistants say when asked about your work. {freeCheckLive() ? "Basem sends each Scorecard to you by email." : "Basem checks every Scorecard by hand before it is emailed."} <a href="/how-we-check" className="gv-link">See how the Scorecard is checked</a>.</p>
            <p style={p}>
              For your trade: <a href="/solar-and-battery" className="gv-link">marketing for solar and battery installers</a> and <a href="/hvac" className="gv-link">marketing for ducted air conditioning and HVAC installers</a>.
            </p>
          </section>

          <section id="next" aria-labelledby="next-title" style={{ marginTop: "3rem", padding: "clamp(1.5rem, 3vw, 2rem)", border: "1px solid var(--color-border-strong)", borderRadius: "var(--radius-1)", background: "var(--color-bg-card)" }}>
            <h2 id="next-title" style={{ ...h2, fontSize: "var(--step-5)", margin: "0 0 0.75rem" }}>See where your business stands</h2>
            <p style={{ ...body, margin: 0 }}>Send your business name, trade and suburb. It is free and needs no logins. It is not instant: Basem checks it and emails it to you.</p>
            <div style={{ display: "flex", flexWrap: "wrap", gap: "1rem 1.5rem", alignItems: "center", marginTop: "1.5rem" }}>
              <RunCheck href="/#check">{CTA.hero}</RunCheck>
              <BookLink label={CTA.talkShort} />
            </div>
          </section>
        </article>
      </div>
    </div>
  );
}
