import type { CSSProperties, ReactNode } from "react";
import Breadcrumbs from "@/components/Breadcrumbs";
import { BookLink, CTA, Eyebrow, RunCheck, body, h1, h2, lead } from "@/components/home/ui";
import HeroImage from "@/components/blog/HeroImage";
import { GUIDE_ROUTES, SITE } from "@/lib/site";
import { guideRoute, guideStructuredData, postStructuredData } from "./meta";
import { GUIDE_DETAILS } from "./registry";

export interface GuideSource { label: string; url: string; date: string } // date: "11 Dec 2026" style text
export interface GuideTable { caption: string; head: string[]; rows: string[][] }
export interface GuideSection { id: string; title: string; paragraphs: string[]; list?: string[]; ordered?: boolean; table?: GuideTable; note?: string; cta?: { note?: string } }
export interface GuideQuestion { q: string; a: string }
/** Optional 16:9 hero. The file lives in public/images/blog/; the page looks fine while it is missing. */
export interface GuideHero { src: string; alt: string }
/** Optional call-to-action box, shown straight after the section whose id is `afterSection`. */
export interface GuideMidCta { afterSection: string; heading: string; body: string; label?: string; href?: string }
/** Present only on blog posts (src/app/blog/posts). The 8 root guides leave it out and use GUIDE_DETAILS. */
export interface GuidePost { slug: string; title: string; topic: string; published: string; updated: string; approved: boolean }
export interface GuideContent { path: string; eyebrow: string; h1: string; lead: string; description: string; answer: string; keyPoints?: string[]; sections: GuideSection[]; questions?: GuideQuestion[]; sources: GuideSource[]; related: { href: string; label: string }[]; closing: { heading: string; body: string; cta?: string }; hero?: GuideHero; midCta?: GuideMidCta; post?: GuidePost }

export const QUESTIONS_HEADING = "Questions installers ask";
export const AUTHOR_ROLE = "Founder, GrowVera";
export const AUTHOR_CHECK_LINE = "Every figure links to a dated source. Guides are reviewed when the rules they cite change.";
export const SEO_GUIDE = { href: "/seo-vs-ai-search", title: "SEO vs AI Search for Solar and HVAC Installers" };

const MONTHS = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];

/** ISO date (YYYY-MM-DD) to "12 December 2026". Formatted by hand, no locale APIs. */
function formatIsoDate(iso: string): string {
  const [y, m, d] = iso.split("-").map(Number);
  return `${d} ${MONTHS[m - 1]} ${y}`;
}

const p: CSSProperties = { ...body, margin: "0 0 1.1rem", maxWidth: "65ch" };
const heading = (first: boolean): CSSProperties => ({ ...h2, fontSize: "var(--step-5)", margin: first ? "0 0 1rem" : "3rem 0 1rem" });
const cell: CSSProperties = { padding: "0.7rem 0.9rem", textAlign: "center", borderTop: "1px solid var(--color-border)", verticalAlign: "top", color: "var(--color-text-body)" };
const headCell: CSSProperties = { ...cell, fontWeight: 600, borderTop: 0, color: "var(--color-text)" };

/**
 * Paragraph text is plain text. The only markup is `[label](/path)` for an
 * internal link, which renders as a gv-link. Nothing else is parsed.
 */
const LINK = /\[([^\]]+)\]\((\/[^)\s]*)\)/g;
function Inline({ text }: { text: string }) {
  const nodes: ReactNode[] = [];
  let last = 0;
  for (const match of text.matchAll(LINK)) {
    const start = match.index ?? 0;
    if (start > last) nodes.push(text.slice(last, start));
    nodes.push(<a key={`${start}-${match[2]}`} href={match[2]} className="gv-link">{match[1]}</a>);
    last = start + match[0].length;
  }
  if (last < text.length) nodes.push(text.slice(last));
  return <>{nodes}</>;
}

/** A call-to-action box in the middle of an article. Plain text only, one button. */
function MidCta({ cta }: { cta: GuideMidCta }) {
  return (
    <aside aria-label={cta.heading} style={{ margin: "2.5rem 0 0", padding: "clamp(1.25rem, 3vw, 1.75rem)", border: "1px solid var(--color-border-strong)", borderLeft: "4px solid var(--accent-brand)", borderRadius: "var(--radius-1)", background: "var(--color-bg-card)", maxWidth: "65ch" }}>
      <p style={{ ...h2, fontSize: "var(--step-3)", margin: "0 0 0.5rem" }}>{cta.heading}</p>
      <p style={{ ...body, margin: "0 0 1.1rem" }}><Inline text={cta.body} /></p>
      <RunCheck href={cta.href ?? "/audit#check"}>{cta.label ?? CTA.hero}</RunCheck>
    </aside>
  );
}

/**
 * A guide page: one article column, a contents list, a short answer, dated sources and the free Scorecard CTA.
 * Blog posts use the same template: `content.post` swaps the route details and breadcrumbs, `content.hero`
 * adds the 16:9 picture and `content.midCta` adds the box. `more` replaces the "More guides" list.
 */
export default function Guide({ content, more }: { content: GuideContent; more?: { href: string; title: string }[] }) {
  const post = content.post;
  const route = post ? { title: post.title, updated: post.updated, approved: post.approved } : guideRoute(content.path);
  const ld = post ? postStructuredData(content, post) : guideStructuredData(content.path, content.h1, content.description);
  const hasQuestions = (content.questions?.length ?? 0) > 0;
  const sectionsWithSources = [
    ...content.sections.map((s) => ({ id: s.id, title: s.title })),
    ...(hasQuestions ? [{ id: "questions", title: QUESTIONS_HEADING }] : []),
    { id: "sources", title: "Sources" },
  ];
  // Indexed pages link only approved guides; a draft page may list every guide.
  const moreGuides = more ?? [
    ...GUIDE_ROUTES.filter((g) => g.path !== content.path && (route.approved ? g.approved : true)).map((g) => ({ href: g.path, title: GUIDE_DETAILS[g.path]?.title ?? g.path })),
    SEO_GUIDE,
  ];

  return (
    <div style={{ background: "var(--color-bg)" }}>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(ld) }} />
      <section aria-labelledby="guide-title" style={{ paddingTop: "clamp(6rem, 10vw, 8rem)", paddingBottom: "clamp(2.5rem, 5vw, 3.5rem)", borderBottom: "1px solid var(--color-border)" }}>
        <div className="gv-container">
          <Breadcrumbs items={post ? [{ name: "Home", href: "/" }, { name: "Blog", href: "/blog" }, { name: route.title }] : [{ name: "Home", href: "/" }, { name: route.title }]} />
          <Eyebrow>{content.eyebrow}</Eyebrow>
          <h1 id="guide-title" style={{ ...h1, maxWidth: "48rem" }}>{content.h1}</h1>
          <p style={{ ...lead, margin: "1.1rem 0 0", maxWidth: "42rem" }}>{content.lead}</p>
          <p style={{ margin: "1rem 0 0", fontSize: "0.92rem", color: "var(--color-text-muted)" }}>
            By <a href="/about" className="gv-link">{SITE.founderFirstName}</a>, GrowVera · Updated <time dateTime={route.updated}>{formatIsoDate(route.updated)}</time>
          </p>
          {content.hero && (
            <div style={{ margin: "1.75rem 0 0", maxWidth: "48rem" }}>
              <HeroImage src={content.hero.src} alt={content.hero.alt} priority />
            </div>
          )}
        </div>
      </section>

      <div className="gv-container gv-section grid grid-cols-1 lg:grid-cols-12 gap-x-10 gap-y-8">
        <aside className="lg:col-span-3" aria-label="On this page">
          <nav className="lg:sticky" style={{ top: "6rem" }}>
            <p style={{ margin: "0 0 0.6rem", fontSize: "0.85rem", fontWeight: 600, color: "var(--color-text-muted)" }}>On this page</p>
            <ol style={{ listStyle: "none", margin: 0, padding: 0, display: "grid", gap: "0.45rem", borderLeft: "1px solid var(--color-border-strong)" }}>
              {sectionsWithSources.map((sec) => (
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
            <p style={{ ...body, margin: 0 }}>{content.answer}</p>
            {content.keyPoints && content.keyPoints.length > 0 && (
              <ul style={{ ...body, margin: "0.9rem 0 0", paddingLeft: "1.25rem", listStyle: "disc" }}>
                {content.keyPoints.map((point, i) => (
                  <li key={i} style={{ marginBottom: "0.35rem" }}><Inline text={point} /></li>
                ))}
              </ul>
            )}
          </div>

          {content.sections.map((sec, index) => {
            const titleId = `${sec.id}-title`;
            return (
              <section key={sec.id} id={sec.id} aria-labelledby={titleId} style={{ scrollMarginTop: "6rem" }}>
                <h2 id={titleId} style={heading(index === 0)}>{sec.title}</h2>
                {sec.paragraphs.map((text, i) => (
                  <p key={i} style={p}><Inline text={text} /></p>
                ))}
                {sec.list && sec.list.length > 0 && (
                  (() => {
                    const List = sec.ordered ? "ol" : "ul";
                    return (
                      <List style={{ ...p, paddingLeft: "1.25rem", listStyle: sec.ordered ? "decimal" : "disc" }}>
                        {sec.list.map((item, i) => (
                          <li key={i} style={{ marginBottom: "0.4rem" }}><Inline text={item} /></li>
                        ))}
                      </List>
                    );
                  })()
                )}
                {sec.table && (
                  <figure style={{ margin: "0 0 0.75rem" }}>
                    <figcaption style={{ textAlign: "left", fontSize: "0.9375rem", color: "var(--color-text-muted)", padding: "0 0 0.6rem" }}>{sec.table.caption}</figcaption>
                    <div className="grid gap-3 sm:hidden">
                      {sec.table.rows.map((row, r) => (
                        <dl key={r} style={{ margin: 0, padding: "0.9rem 1rem", border: "1px solid var(--color-border)", borderRadius: "var(--radius-1)", background: "var(--color-bg-card)", fontSize: "0.9375rem", lineHeight: 1.5, color: "var(--color-text-body)" }}>
                          <dt style={{ fontWeight: 700, color: "var(--color-text)", marginBottom: "0.4rem", overflowWrap: "anywhere" }}>{row[0]}</dt>
                          {row.slice(1).map((value, c) => (
                            <dd key={c} style={{ margin: "0 0 0.25rem", overflowWrap: "anywhere" }}>
                              <span style={{ color: "var(--color-text-muted)" }}>{sec.table!.head[c + 1]}: </span>{value}
                            </dd>
                          ))}
                        </dl>
                      ))}
                    </div>
                    <div className="hidden sm:block" style={{ overflowX: "auto", maxWidth: "100%" }}>
                      <table style={{ width: "100%", borderCollapse: "collapse", fontSize: "0.9375rem" }}>
                        <thead>
                          <tr>
                            {sec.table.head.map((h) => (
                              <th key={h} scope="col" style={{ ...headCell, whiteSpace: "nowrap" }}>{h}</th>
                            ))}
                          </tr>
                        </thead>
                        <tbody>
                          {sec.table.rows.map((row, r) => (
                            <tr key={r}>
                              {row.map((value, c) => (
                                <td key={c} style={cell}>{value}</td>
                              ))}
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  </figure>
                )}
                {sec.note && <p style={{ ...p, color: "var(--color-text-muted)" }}><Inline text={sec.note} /></p>}
                {sec.cta && (
                  <div style={{ margin: "1.5rem 0 0" }}>
                    <RunCheck href="/audit#check">{CTA.hero}</RunCheck>
                    {sec.cta.note && <p style={{ margin: "0.6rem 0 0", fontSize: "0.92rem", color: "var(--color-text-muted)" }}>{sec.cta.note}</p>}
                  </div>
                )}
                {content.midCta?.afterSection === sec.id && <MidCta cta={content.midCta} />}
              </section>
            );
          })}

          {hasQuestions && (
            <section id="questions" aria-labelledby="questions-title" style={{ scrollMarginTop: "6rem" }}>
              <h2 id="questions-title" style={heading(false)}>{QUESTIONS_HEADING}</h2>
              {content.questions!.map((item) => (
                <div key={item.q}>
                  <h3 style={{ ...h2, fontSize: "var(--step-3)", margin: "1.75rem 0 0.6rem" }}>{item.q}</h3>
                  <p style={p}><Inline text={item.a} /></p>
                </div>
              ))}
            </section>
          )}

          <section id="sources" aria-labelledby="sources-title" style={{ scrollMarginTop: "6rem" }}>
            <h2 id="sources-title" style={heading(false)}>Sources</h2>
            <ol style={{ ...p, paddingLeft: "1.25rem", listStyle: "decimal" }}>
              {content.sources.map((src) => (
                <li key={src.url} style={{ marginBottom: "0.5rem" }}>
                  <a href={src.url} className="gv-link" rel="noopener">{src.label}</a>
                  <span>, {src.date}</span>
                </li>
              ))}
            </ol>
          </section>

          {content.related.length > 0 && (
            <p style={{ ...p, marginTop: "2.5rem" }}>
              Related:{" "}
              {content.related.map((rel, i) => (
                <span key={rel.href}>
                  {i > 0 && ", "}
                  <a href={rel.href} className="gv-link">{rel.label}</a>
                </span>
              ))}
            </p>
          )}

          <section aria-label="About the author" style={{ display: "flex", gap: "1rem", alignItems: "flex-start", marginTop: "2.5rem", maxWidth: "65ch" }}>
            <img src="/founder/basem-2026-12-v2-320.webp" alt="Basem, founder of GrowVera" width={136} height={136} loading="lazy" style={{ width: 136, height: 136, minWidth: 136, borderRadius: "50%", objectFit: "cover" }} />
            <div style={{ fontSize: "0.95rem", color: "var(--color-text-body)", lineHeight: 1.55 }}>
              <p style={{ margin: 0, fontWeight: 600, color: "var(--color-text)" }}>
                <a href="/about" className="gv-link">{SITE.founderFirstName}</a>
              </p>
              <p style={{ margin: "0.1rem 0 0.4rem", color: "var(--color-text-muted)" }}>{AUTHOR_ROLE}</p>
              <p style={{ margin: 0 }}>{AUTHOR_CHECK_LINE}</p>
            </div>
          </section>

          <section id="next" aria-labelledby="next-title" style={{ marginTop: "3rem", padding: "clamp(1.5rem, 3vw, 2rem)", border: "1px solid var(--color-border-strong)", borderRadius: "var(--radius-1)", background: "var(--color-bg-card)" }}>
            <h2 id="next-title" style={{ ...h2, fontSize: "var(--step-5)", margin: "0 0 0.75rem" }}>{content.closing.heading}</h2>
            <p style={{ ...body, margin: 0 }}>{content.closing.body}</p>
            <div style={{ display: "flex", flexWrap: "wrap", gap: "1rem 1.5rem", alignItems: "center", marginTop: "1.5rem" }}>
              <RunCheck href="/audit#check">{content.closing.cta ?? CTA.hero}</RunCheck>
              <BookLink label={CTA.talkShort} />
            </div>
          </section>

          <nav id="more-guides" aria-labelledby="more-guides-title" style={{ marginTop: "2.5rem" }}>
            <h2 id="more-guides-title" style={{ ...h2, fontSize: "var(--step-3)", margin: "0 0 0.75rem" }}>More guides</h2>
            <ul style={{ ...p, paddingLeft: "1.25rem", margin: 0, listStyle: "disc" }}>
              {moreGuides.map((g) => (
                <li key={g.href} style={{ marginBottom: "0.4rem" }}><a href={g.href} className="gv-link">{g.title}</a></li>
              ))}
            </ul>
          </nav>
        </article>
      </div>
    </div>
  );
}
