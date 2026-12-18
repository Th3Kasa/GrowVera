import { BLOG_ENTRIES, BLOG_POSTS, showDrafts, type BlogEntry } from "@/lib/blog";
import { GUIDE_ROUTES } from "@/lib/site";

/**
 * What the /blog index shows: the approved root guides and the approved posts, newest first.
 * An unapproved post stays reachable by its URL (noindex) but is not listed or linked from here in production.
 * In local development only (`showDrafts()`), unapproved posts are listed too, each marked "Draft" by PostCard.
 */
export function listedEntries(): BlogEntry[] {
  const drafts = showDrafts();
  return BLOG_ENTRIES.filter((e) => (e.kind === "guide" ? GUIDE_ROUTES.some((g) => g.path === e.href && g.approved) : e.approved === true || drafts));
}

/** Other things to read at the foot of a post: approved entries only (never a draft, even in development), newest first, minus this one. */
export function moreEntries(href: string): BlogEntry[] {
  return listedEntries().filter((e) => e.href !== href && (e.kind === "guide" || e.approved === true));
}

export { BLOG_POSTS };
