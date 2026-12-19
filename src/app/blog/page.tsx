import Breadcrumbs from "@/components/Breadcrumbs";
import PostCard from "@/components/blog/PostCard";
import { BookLink, CTA, Eyebrow, RunCheck, h1, h2, lead, muted } from "@/components/home/ui";
import { HAS_APPROVED_POST } from "@/lib/blog";
import { SITE_URL, pageMetadata } from "@/lib/site";
import { listedEntries } from "./listed";

const base = pageMetadata({
  path: "/blog",
  title: "Blog for Solar, Battery and HVAC Installers",
  description: "Plain guides for Australian solar, battery and ducted air conditioning installers on enquiries, follow-up, ads and the rules that apply, each with dated sources.",
});

// Until the first new post is approved, /blog lists only the older guides: noindex here and out of the sitemap (src/lib/site.ts).
// It switches to indexable on its own once any post in src/lib/blog.ts has approved: true.
export const metadata = HAS_APPROVED_POST ? base : { ...base, alternates: undefined, robots: { index: false, follow: false } };

const PAGE_URL = `${SITE_URL}/blog`;

/** /blog: the card grid. Lists approved guides (root URLs) and approved posts (/blog/<slug>), newest first. Static. */
export default function BlogIndexPage() {
  const entries = listedEntries();
  const ld = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "CollectionPage",
        "@id": `${PAGE_URL}#webpage`,
        url: PAGE_URL,
        name: "Blog for Solar, Battery and HVAC Installers",
        inLanguage: "en-AU",
        mainEntity: {
          "@type": "ItemList",
          itemListElement: entries.map((e, i) => ({ "@type": "ListItem", position: i + 1, url: `${SITE_URL}${e.href}`, name: e.title })),
        },
      },
      {
        "@type": "BreadcrumbList",
        itemListElement: [
          { "@type": "ListItem", position: 1, name: "Home", item: `${SITE_URL}/` },
          { "@type": "ListItem", position: 2, name: "Blog", item: PAGE_URL },
        ],
      },
    ],
  };

  return (
    <div style={{ background: "var(--color-bg)" }}>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(ld) }} />
      <section aria-labelledby="blog-title" style={{ paddingTop: "clamp(6rem, 10vw, 8rem)", paddingBottom: "clamp(2rem, 4vw, 3rem)", borderBottom: "1px solid var(--color-border)" }}>
        <div className="gv-container">
          <Breadcrumbs items={[{ name: "Home", href: "/" }, { name: "Blog" }]} />
          <Eyebrow>Blog</Eyebrow>
          <h1 id="blog-title" style={{ ...h1, maxWidth: "48rem" }}>Guides for solar, battery and HVAC installers</h1>
          <p style={{ ...lead, margin: "1.1rem 0 0", maxWidth: "42rem" }}>
            Plain-English notes on enquiries, follow-up, ads and the rules that apply. Every figure links to a dated source, and where we have no source we say so.
          </p>
        </div>
      </section>

      <section className="gv-container gv-section" aria-label="All posts">
        {!HAS_APPROVED_POST && (
          <p style={{ ...muted, margin: "0 0 1.5rem", maxWidth: "42rem" }}>
            No new posts have been published yet. The guides below are the ones we have so far, and new posts will appear here as we publish them.
          </p>
        )}
        <ul style={{ listStyle: "none", margin: 0, padding: 0, display: "grid", gap: "1.5rem", gridTemplateColumns: "repeat(auto-fill, minmax(min(100%, 20rem), 1fr))" }}>
          {entries.map((entry) => (
            <PostCard key={entry.href} entry={entry} />
          ))}
        </ul>
      </section>

      <section aria-labelledby="blog-cta" style={{ background: "var(--color-bg-section)", borderTop: "1px solid var(--color-border)" }} className="gv-section">
        <div className="gv-container">
          <h2 id="blog-cta" style={{ ...h2, maxWidth: "36rem" }}>See what a homeowner sees when they look you up</h2>
          <p style={{ ...muted, margin: "0 0 1.25rem" }}>The free Scorecard checks your enquiry path, your Google reviews and, as a bonus, what AI assistants say about you.</p>
          <div style={{ display: "flex", flexWrap: "wrap", gap: "1rem 1.5rem", alignItems: "center" }}>
            <RunCheck href="/audit#check">{CTA.hero}</RunCheck>
            <BookLink />
          </div>
        </div>
      </section>
    </div>
  );
}
