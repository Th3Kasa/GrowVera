import type { Metadata } from "next";
import { BookLink, CTA, RunCheck, Section, body, display, h1, h2, h3, lead, muted } from "@/components/home/ui";
import { pageMetadata } from "@/lib/site";

const PATH = "/seo-vs-ai-search";

export const metadata: Metadata = pageMetadata({
  path: PATH,
  title: "SEO vs AI search: SEO, AEO and GEO explained",
  description: "How SEO differs from answer engine optimisation (AEO) and generative engine optimisation (GEO), in plain words, for Australian local businesses.",
});

const TERMS = [
  {
    name: "SEO",
    long: "Search engine optimisation",
    aim: "Help your pages rank in a list of search results.",
    where: "Links and map listings on a search results page.",
    looks: "Your pages, your map listing, links from other sites.",
  },
  {
    name: "AEO",
    long: "Answer engine optimisation",
    aim: "Make your business a clear, accurate answer to a direct question.",
    where: "Direct answers from AI assistants and answer boxes.",
    looks: "Whether you are named for the questions customers ask, and what is said about you.",
  },
  {
    name: "GEO",
    long: "Generative engine optimisation",
    aim: "Have your business described accurately, and cited, in AI-written answers.",
    where: "Answers that AI assistants write from many sources.",
    looks: "Which sources the answers cite: directories, review sites, industry bodies, your own pages.",
  },
];

const PILLARS = [
  { title: "Answers to real questions", text: "Your own pages answering the questions customers ask an assistant before they call." },
  { title: "What others say", text: "Reviews, local news, industry bodies and directories that mention your business." },
  { title: "Your business details", text: "Your name, services, hours and contact details, matching across your website, map listing and directories." },
  { title: "Your website", text: "Clear pages for each service and area you cover, with your contact details, in plain words." },
];

/** The SEO / AEO / GEO explainer, moved off the homepage so the homepage stays on the offer. */
export default function SeoVsAiSearchPage() {
  return (
    <div className="home-pad" style={{ background: "var(--color-bg)" }}>
      <section aria-labelledby="seo-title" style={{ paddingTop: "clamp(6rem, 10vw, 8rem)", paddingBottom: "var(--space-4)" }}>
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <h1 id="seo-title" style={{ ...h1, maxWidth: "44rem" }}>SEO, AEO and GEO: what is the difference?</h1>
          <p style={lead}>Three names for related work. The words are used loosely and they overlap. Here is what each one aims at, in plain words.</p>
        </div>
      </section>

      <Section id="seo-aeo-geo" labelledBy="compare-title" width="wide" style={{ paddingTop: "var(--space-4)" }}>
        <h2 id="compare-title" className="sr-only">The three terms compared</h2>
        <div role="region" aria-label="SEO, AEO and GEO compared" tabIndex={0} style={{ overflowX: "auto" }}>
          <table style={{ width: "100%", minWidth: "40rem", borderCollapse: "collapse", textAlign: "left" }}>
            <caption className="sr-only">What SEO, AEO and GEO each aim at, where they show up, and what is looked at.</caption>
            <thead>
              <tr>
                <th scope="col" style={{ padding: "0.75rem 1rem 0.75rem 0", borderBottom: "2px solid var(--color-text)", width: "22%" }}><span className="sr-only">Term</span></th>
                <th scope="col" style={{ padding: "0.75rem 1rem", borderBottom: "2px solid var(--color-text)", fontSize: "var(--step-1)", color: "var(--color-text-muted)" }}>Aims to</th>
                <th scope="col" style={{ padding: "0.75rem 1rem", borderBottom: "2px solid var(--color-text)", fontSize: "var(--step-1)", color: "var(--color-text-muted)" }}>Shows up in</th>
                <th scope="col" style={{ padding: "0.75rem 1rem", borderBottom: "2px solid var(--color-text)", fontSize: "var(--step-1)", color: "var(--color-text-muted)" }}>What is looked at</th>
              </tr>
            </thead>
            <tbody>
              {TERMS.map((t) => (
                <tr key={t.name}>
                  <th scope="row" style={{ padding: "1rem 1rem 1rem 0", borderBottom: "1px solid var(--color-border-strong)", verticalAlign: "top" }}>
                    <span style={{ display: "block", fontFamily: display, fontSize: "var(--step-5)", fontWeight: 800, letterSpacing: "-0.02em", lineHeight: 1 }}>{t.name}</span>
                    <span style={{ display: "block", fontSize: "0.9rem", fontWeight: 500, color: "var(--color-text-muted)", marginTop: "0.35rem" }}>{t.long}</span>
                  </th>
                  <td style={{ ...body, color: "var(--color-text)", padding: "1rem", borderBottom: "1px solid var(--color-border-strong)", verticalAlign: "top" }}>{t.aim}</td>
                  <td style={{ ...body, padding: "1rem", borderBottom: "1px solid var(--color-border-strong)", verticalAlign: "top" }}>{t.where}</td>
                  <td style={{ ...body, padding: "1rem", borderBottom: "1px solid var(--color-border-strong)", verticalAlign: "top" }}>{t.looks}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <p style={{ ...muted, marginTop: "var(--space-3)" }}>AEO and GEO build on the same public information as SEO. GrowVera works on the AEO and GEO side, and can work alongside an SEO agency.</p>
      </Section>

      <Section id="what-assistants-use" labelledBy="pillars-title" tint width="wide">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-x-6 gap-y-8">
          <div className="lg:col-span-4">
            <h2 id="pillars-title" style={h2}>Four kinds of public information AI assistants may use</h2>
            <p style={muted}>None of these is a switch. Clear, consistent information across all four is what we check and work on.</p>
          </div>
          <ul className="lg:col-span-7 lg:col-start-6" style={{ listStyle: "none", padding: 0, margin: 0 }}>
            {PILLARS.map((p) => (
              <li key={p.title} style={{ padding: "var(--space-2) 0", borderTop: "1px solid var(--color-border-strong)" }}>
                <h3 style={h3}>{p.title}</h3>
                <p style={body}>{p.text}</p>
              </li>
            ))}
          </ul>
        </div>
      </Section>

      <Section id="next" labelledBy="next-title" width="wide">
        <h2 id="next-title" style={h2}>See where your business stands</h2>
        <p style={muted}>The free check is the first step. With Top 3 Work, you pay only once a dated screenshot shows you in the first 3 businesses named.</p>
        <div style={{ display: "flex", flexWrap: "wrap", gap: "1rem 1.5rem", alignItems: "center", marginTop: "var(--space-4)" }}>
          <RunCheck href="/#check">{CTA.hero}</RunCheck>
          <BookLink />
        </div>
      </Section>
    </div>
  );
}
