import Breadcrumbs from "@/components/Breadcrumbs";
import { Section, body, h1, h3, lead } from "@/components/home/ui";
import { CONTENT as batteryRebate } from "@/app/battery-rebate-2027-installers/content";
import { CONTENT as googleReviews } from "@/app/google-reviews-for-installers/content";
import { CONTENT as leadsGoingCold } from "@/app/leads-going-cold/content";
import { CONTENT as missedCalls } from "@/app/missed-calls/content";
import { CONTENT as sharedVsExclusive } from "@/app/shared-vs-exclusive-solar-leads/content";
import { GUIDE_DETAILS } from "@/app/research/_guide/registry";
import { SITE_URL, pageMetadata } from "@/lib/site";

const PATH = "/blog";

export const metadata = pageMetadata({
  path: PATH,
  title: "Blog: Guides for Solar, Battery & HVAC Installers",
  description: "Plain guides for Australian solar, battery and HVAC installers: following up quotes, missed-call text-back, reviews, lead sources, the 2027 battery rebate and AI search.",
});

interface Article { href: string; title: string; summary: string }

/** Guide titles come from the guide registry and summaries from each guide's own description, so they cannot drift. */
function guide(content: { path: string; description: string }): Article {
  return { href: content.path, title: GUIDE_DETAILS[content.path].title, summary: content.description };
}

const ARTICLES: readonly Article[] = [
  guide(leadsGoingCold),
  guide(missedCalls),
  {
    href: "/seo-vs-ai-search",
    title: "SEO vs AI Search for Solar and HVAC Installers",
    summary: "How homeowners choose a solar or HVAC installer: search results, Google reviews and AI answers, and what each needs from your business.",
  },
  guide(sharedVsExclusive),
  guide(googleReviews),
  guide(batteryRebate),
];

function ld() {
  const url = `${SITE_URL}${PATH}`;
  return {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "CollectionPage",
        "@id": `${url}#webpage`,
        url,
        name: "GrowVera blog",
        inLanguage: "en-AU",
        isPartOf: { "@id": `${SITE_URL}/#website` },
        mainEntity: {
          "@type": "ItemList",
          itemListElement: ARTICLES.map((a, i) => ({ "@type": "ListItem", position: i + 1, name: a.title, url: `${SITE_URL}${a.href}` })),
        },
      },
      {
        "@type": "BreadcrumbList",
        itemListElement: [
          { "@type": "ListItem", position: 1, name: "Home", item: `${SITE_URL}/` },
          { "@type": "ListItem", position: 2, name: "Blog", item: url },
        ],
      },
    ],
  };
}

/** /blog: an index of the existing articles. Articles keep their own URLs. */
export default function BlogIndexPage() {
  return (
    <div style={{ background: "var(--color-bg)" }}>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(ld()) }} />

      <section id="hero" aria-labelledby="blog-title" style={{ paddingTop: "clamp(6.5rem, 11vw, 8.5rem)", paddingBottom: "var(--space-section)" }}>
        <div className="gv-container">
          <div style={{ maxWidth: "48rem" }}>
            <Breadcrumbs items={[{ name: "Home", href: "/" }, { name: "Blog" }]} />
            <h1 id="blog-title" style={h1}>Guides for installers</h1>
            <p style={lead}>Plain guides on following up quotes, missed-call text-back, reviews, lead sources and the 2027 battery rebate.</p>
          </div>
        </div>
      </section>

      <Section id="articles" labelledBy="articles-title" tint>
        <h2 id="articles-title" className="sr-only">All articles</h2>
        <ul className="grid grid-cols-1 md:grid-cols-2 gap-5" style={{ listStyle: "none", margin: 0, padding: 0 }}>
          {ARTICLES.map((a) => (
            <li key={a.href} style={{ display: "flex" }}>
              <a href={a.href} className="gv-e1" style={{ display: "block", width: "100%", textDecoration: "none", color: "inherit" }}>
                <h3 style={{ ...h3, fontFamily: "var(--font-display), system-ui, sans-serif", fontSize: "var(--step-4)", fontWeight: 700 }}>{a.title}</h3>
                <p style={body}>{a.summary}</p>
                <span className="gv-link" style={{ display: "inline-block", marginTop: "0.9rem" }}>Read the guide</span>
              </a>
            </li>
          ))}
        </ul>
      </Section>
    </div>
  );
}
