import type { CSSProperties } from "react";
import type { Metadata } from "next";
import Breadcrumbs from "@/components/Breadcrumbs";
import { BookLink, CTA, Eyebrow, RunCheck, body, h1, h2, lead } from "@/components/home/ui";
import { SITE, SITE_URL, pageMetadata } from "@/lib/site";
import { freeCheckLive } from "@/lib/freeCheck";

const PATH = "/seo-vs-ai-search";

export const metadata: Metadata = pageMetadata({
  path: PATH,
  title: "SEO vs AI Search for Solar and HVAC Installers",
  description: "How homeowners choose a solar or HVAC installer: search results, Google reviews and AI answers, and what each needs from your business.",
});

/** The short answer a search result or AI assistant can quote: 40 to 60 words. */
const ANSWER =
  "SEO helps a solar or HVAC installer's pages rank in a list of search results. AI search is the short answer an AI assistant writes, and it draws on the same public information: your website, your Google Business Profile, directory listings and reviews, so the same clear details help with both.";

const SECTIONS = [
  { id: "search-results", title: "How do homeowners use Google search?" },
  { id: "reviews", title: "Google reviews beside each name" },
  { id: "ai-answers", title: "What do AI assistants say about local installers?" },
  { id: "how-they-fit-together", title: "How the three fit together" },
  { id: "search-console-ai", title: "Search Console now shows AI clicks" },
] as const;

const p: CSSProperties = { ...body, margin: "0 0 1.1rem", maxWidth: "65ch" };
const heading = (id: string): CSSProperties => ({ ...h2, fontSize: "var(--step-5)", margin: id === "search-results" ? "0 0 1rem" : "3rem 0 1rem" });
const cell: CSSProperties = { padding: "0.7rem 0.8rem", borderBottom: "1px solid var(--color-border)", verticalAlign: "top", textAlign: "left", fontSize: "0.95rem", lineHeight: 1.5 };
const headCell: CSSProperties = { ...cell, fontWeight: 700, color: "var(--color-text)", borderBottom: "1px solid var(--color-border-strong)" };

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
        author: { "@type": "Person", "@id": `${SITE_URL}/about#basem`, name: SITE.founderFirstName, url: `${SITE_URL}/about`, jobTitle: "Founder", worksFor: { "@id": `${SITE_URL}/#organization` } },
        publisher: { "@id": `${SITE_URL}/#organization` },
        datePublished: "2026-12-12",
        dateModified: "2026-12-13",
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
          <Breadcrumbs items={[{ name: "Home", href: "/" }, { name: "SEO vs AI search" }]} />
          <Eyebrow>Guide</Eyebrow>
          <h1 id="seo-title" style={{ ...h1, maxWidth: "48rem" }}>How homeowners find an installer: search, reviews and AI answers</h1>
          <p style={{ ...lead, margin: "1.1rem 0 0", maxWidth: "42rem" }}>SEO and AI search are two ways a homeowner finds you, and Google reviews sit between them. A homeowner may look at search results, then reviews, then ask an AI assistant. Here is what each one needs from you.</p>
          <p style={{ fontSize: "0.9rem", color: "var(--color-text-muted)", margin: "1rem 0 0" }}>By <a href="/about" className="gv-link">{SITE.founderFirstName}</a>, founder of GrowVera · Updated <time dateTime="2026-12-13">13 December 2026</time></p>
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
            <h2 id="search-title" style={heading("search-results")}>How do homeowners use Google search?</h2>
            <p style={p}>A homeowner searches for something like &ldquo;battery installers Penrith&rdquo; and gets a list of businesses near that suburb. Each one links to a website and a map listing.</p>
            <p style={p}>Your website and map listing need the same business details, so the homeowner can find you quickly and trust what they see.</p>
          </section>

          <section id="reviews" aria-labelledby="reviews-title" style={{ scrollMarginTop: "6rem" }}>
            <h2 id="reviews-title" style={heading("reviews")}>Google reviews beside each name</h2>
            <p style={p}>On the map listing, the rating and review count sit next to your name. A homeowner comparing panel installers in Western Sydney often reads those numbers before opening a single website.</p>
            <p style={p}>Recent, specific reviews tell a homeowner more than an old star rating alone. For how to ask for them, see <a href="/google-reviews-for-installers" className="gv-link">how installers ask for Google reviews</a>.</p>
          </section>

          <section id="ai-answers" aria-labelledby="ai-title" style={{ scrollMarginTop: "6rem" }}>
            <h2 id="ai-title" style={heading("ai-answers")}>What do AI assistants say about local installers?</h2>
            <p style={p}>Some homeowners ask an AI assistant directly, such as who installs ducted air conditioning around Castle Hill. The assistant writes a short answer that names only a few businesses.</p>
            <p style={p}>That answer draws on public pages, directories and reviews, so it depends on the same information as the other two.</p>
            <p style={p}>
              <a href="https://www.brightlocal.com/research/local-ai-visibility-study/" target="_blank" rel="noopener noreferrer" className="gv-link">A BrightLocal study<span className="sr-only"> (opens in a new tab)</span></a> of about 200,000 local AI searches in the US, published 13 November 2026, found business websites made up 42% of the sources AI assistants cited, and Google Business Profiles about 28.5%. It is a US study with no industry breakdown, so read it as a direction, not an Australian number.
            </p>
          </section>

          <section id="how-they-fit-together" aria-labelledby="fit-title" style={{ scrollMarginTop: "6rem" }}>
            <h2 id="fit-title" style={heading("how-they-fit-together")}>How the three fit together</h2>
            <p style={p}>SEO helps your pages rank in a list of results. AEO and GEO aim at the short answers AI assistants write. They rest on the same public facts: your website, your Google Business Profile and your reviews. Search gives the list, reviews help a homeowner choose from it, and AI answers add a short summary on top. No single switch controls any of them.</p>
            <table aria-label="SEO, AEO and GEO compared" style={{ width: "100%", maxWidth: "65ch", borderCollapse: "collapse", margin: "0 0 1.6rem" }}>
              <thead>
                <tr>
                  <th scope="col" style={headCell}>Approach</th>
                  <th scope="col" style={headCell}>What it aims at</th>
                  <th scope="col" style={headCell}>What it needs from you</th>
                </tr>
              </thead>
              <tbody>
                <tr>
                  <th scope="row" style={{ ...cell, fontWeight: 700 }}>SEO (search engine optimisation)</th>
                  <td style={cell}>Your pages ranking in the list of search results.</td>
                  <td style={cell}>Pages that answer what a homeowner searches for, and a Google Business Profile with the same details as your website.</td>
                </tr>
                <tr>
                  <th scope="row" style={{ ...cell, fontWeight: 700 }}>AEO (answer engine optimisation)</th>
                  <td style={cell}>The short answers AI assistants write.</td>
                  <td style={cell}>Public pages and directory listings that state your trade, suburbs and contact details in plain words.</td>
                </tr>
                <tr>
                  <th scope="row" style={{ ...cell, fontWeight: 700 }}>GEO (generative engine optimisation)</th>
                  <td style={cell}>The same short answers, drawn from public sources across the web.</td>
                  <td style={cell}>The same accurate details everywhere: your website, Google Business Profile, directories and reviews.</td>
                </tr>
              </tbody>
            </table>
            <p style={p}>The <a href="/audit#check" className="gv-link">free Scorecard</a> checks the first two in order: your website&apos;s enquiry path (how a homeowner gets from your site to a quote request), then your Google reviews next to nearby installers. As a bonus, it records what AI assistants say when asked about your work. {freeCheckLive() ? "Basem sends each Scorecard to you by email." : "Basem checks every Scorecard by hand before it is emailed."} <a href="/how-we-check" className="gv-link">See how the Scorecard is checked</a>.</p>
            <p style={p}>
              For your trade: <a href="/solar-and-battery" className="gv-link">marketing for solar and battery installers</a> and <a href="/hvac" className="gv-link">marketing for ducted air conditioning and HVAC installers</a>.
            </p>
          </section>

          <section id="search-console-ai" aria-labelledby="console-title" style={{ scrollMarginTop: "6rem" }}>
            <h2 id="console-title" style={heading("search-console-ai")}>Search Console now shows AI clicks</h2>
            <p style={p}>If you use Google Search Console, its generative AI report has shown clicks and click-through rate since 1 December 2026, not only impressions. Since 9 December the same numbers are in the Search Console API. AI Overviews and AI Mode are counted together, and there is no position or query data yet.</p>
            <p style={{ ...p, color: "var(--color-text-muted)" }}>Source: Search Engine Roundtable, December 2026.</p>
          </section>

          <section id="next" aria-labelledby="next-title" style={{ marginTop: "3rem", padding: "clamp(1.5rem, 3vw, 2rem)", border: "1px solid var(--color-border-strong)", borderRadius: "var(--radius-1)", background: "var(--color-bg-card)" }}>
            <h2 id="next-title" style={{ ...h2, fontSize: "var(--step-5)", margin: "0 0 0.75rem" }}>See where your business stands</h2>
            <p style={{ ...body, margin: 0 }}>Send your business name, trade and suburb. It is free and needs no logins. It is not instant: Basem checks it and emails it to you.</p>
            <div style={{ display: "flex", flexWrap: "wrap", gap: "1rem 1.5rem", alignItems: "center", marginTop: "1.5rem" }}>
              <RunCheck href="/audit#check">{CTA.hero}</RunCheck>
              <BookLink label={CTA.talkShort} />
            </div>
          </section>
        </article>
      </div>
    </div>
  );
}
