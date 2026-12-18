/**
 * The blog registry: every guide and post the /blog index can list, with the facts the cards need.
 *
 * Leaf module on purpose. It must not import `@/lib/site` at runtime, because `site.ts` is allowed to read
 * `BLOG_POSTS` below to add approved posts to the sitemap, and a two-way import would be a cycle.
 * Whether one of the 8 root guides is indexed stays in GUIDE_ROUTES (site.ts); see `src/app/blog/listed.ts`.
 *
 * To add a post: write `src/app/blog/posts/<slug>.ts`, then add one import and one line to POSTS below.
 * Full steps and the copy rules are in `src/app/blog/README.md`.
 */
import type { GuideContent } from "@/app/research/_guide/Guide";
import { GUIDE_DETAILS } from "@/app/research/_guide/registry";

// The 8 approved guides. They stay at their root URLs; the blog only links to them.
import { CONTENT as batteryRebate } from "@/app/battery-rebate-2027-installers/content";
import { CONTENT as sharedVsExclusive } from "@/app/shared-vs-exclusive-solar-leads/content";
import { CONTENT as leadsGoingCold } from "@/app/leads-going-cold/content";
import { CONTENT as missedCalls } from "@/app/missed-calls/content";
import { CONTENT as googleReviews } from "@/app/google-reviews-for-installers/content";
import { CONTENT as marketingCost } from "@/app/installer-marketing-cost-australia/content";
import { CONTENT as costPerVisit } from "@/app/cost-per-booked-quote-visit/content";
import { CONTENT as facebookAds } from "@/app/facebook-ads-for-solar-installers/content";

// New posts live at /blog/<slug>.
import { POST as googleAdsPost } from "@/app/blog/posts/google-ads-for-solar-installers";
import { POST as quoteFollowUpPost } from "@/app/blog/posts/solar-quote-follow-up";
import { POST as ductedPost } from "@/app/blog/posts/ducted-air-conditioning-leads";

/** Add one line per new post. Order does not matter: the index sorts by published date, newest first. */
const POSTS: GuideContent[] = [googleAdsPost, quoteFollowUpPost, ductedPost];

/** Topic label for each root guide (a post carries its own in `post.topic`). */
const GUIDE_TOPICS: Record<string, string> = {
  "/battery-rebate-2027-installers": "Rebates",
  "/shared-vs-exclusive-solar-leads": "Leads",
  "/leads-going-cold": "Follow-up",
  "/missed-calls": "Follow-up",
  "/google-reviews-for-installers": "Reviews",
  "/installer-marketing-cost-australia": "Costs",
  "/cost-per-booked-quote-visit": "Costs",
  "/facebook-ads-for-solar-installers": "Ads",
};

const GUIDES: GuideContent[] = [batteryRebate, sharedVsExclusive, leadsGoingCold, missedCalls, googleReviews, marketingCost, costPerVisit, facebookAds];

export interface BlogEntry {
  kind: "guide" | "post";
  /** Where the entry lives: a root path for a guide, /blog/<slug> for a post. */
  href: string;
  title: string;
  description: string;
  topic: string;
  /** ISO dates, YYYY-MM-DD. */
  published: string;
  updated: string;
  /** Computed from the copy, never typed by hand. */
  readingMinutes: number;
  /** Posts only. Guides take this from GUIDE_ROUTES. */
  approved?: boolean;
  hero?: GuideContent["hero"];
  content: GuideContent;
}

const WORDS_PER_MINUTE = 220;

function words(text: string): number {
  return text.trim().split(/\s+/).filter(Boolean).length;
}

/** Words a reader meets on the page: answer, key points, sections, questions and the closing box. Sources are skipped. */
export function wordCount(c: GuideContent): number {
  const parts: string[] = [c.lead, c.answer, ...(c.keyPoints ?? [])];
  for (const s of c.sections) {
    parts.push(s.title, ...s.paragraphs, ...(s.list ?? []), s.note ?? "");
    if (s.table) parts.push(s.table.caption, ...s.table.head, ...s.table.rows.flat());
  }
  for (const q of c.questions ?? []) parts.push(q.q, q.a);
  if (c.midCta) parts.push(c.midCta.heading, c.midCta.body);
  parts.push(c.closing.heading, c.closing.body);
  return words(parts.join(" "));
}

export function readingMinutes(c: GuideContent): number {
  return Math.max(1, Math.ceil(wordCount(c) / WORDS_PER_MINUTE));
}

function guideEntry(c: GuideContent): BlogEntry {
  const d = GUIDE_DETAILS[c.path];
  if (!d) throw new Error(`Guide missing from GUIDE_DETAILS: ${c.path}`);
  return { kind: "guide", href: c.path, title: d.title, description: c.description, topic: GUIDE_TOPICS[c.path] ?? "Guide", published: d.published, updated: d.updated, readingMinutes: readingMinutes(c), hero: c.hero, content: c };
}

function postEntry(c: GuideContent): BlogEntry {
  const p = c.post;
  if (!p) throw new Error(`Blog post is missing its "post" block: ${c.path}`);
  if (c.path !== `/blog/${p.slug}`) throw new Error(`Blog post path must be /blog/<slug>: ${c.path} vs ${p.slug}`);
  return { kind: "post", href: c.path, title: p.title, description: c.description, topic: p.topic, published: p.published, updated: p.updated, readingMinutes: readingMinutes(c), approved: p.approved, hero: c.hero, content: c };
}

/** Every guide and post, newest published first. Equal dates keep their list order (guides, then posts). */
export const BLOG_ENTRIES: BlogEntry[] = [...GUIDES.map(guideEntry), ...POSTS.map(postEntry)]
  .map((entry, i) => ({ entry, i }))
  .sort((a, b) => b.entry.published.localeCompare(a.entry.published) || a.i - b.i)
  .map(({ entry }) => entry);

/** The new posts only (not the root guides). */
export const BLOG_POSTS: BlogEntry[] = BLOG_ENTRIES.filter((e) => e.kind === "post");

/** True once any new post is approved. Until then /blog is noindex and out of the sitemap (it would list only the older guides). */
export const HAS_APPROVED_POST: boolean = BLOG_POSTS.some((e) => e.approved === true);

/**
 * Local development only: unapproved posts are shown on /blog with a "Draft" label so the owner can see the full index.
 * NODE_ENV is "production" in `next build` and in the deployed Worker, so this is false there and no draft card or label is rendered.
 */
export function showDrafts(): boolean {
  return process.env.NODE_ENV !== "production";
}

export function findPost(slug: string): BlogEntry | undefined {
  return BLOG_POSTS.find((e) => e.href === `/blog/${slug}`);
}

/** "5 min read". The number comes from the copy. */
export function readingLabel(minutes: number): string {
  return `${minutes} min read`;
}
