import { BLOG_ENTRIES, BLOG_POSTS, type BlogEntry } from "@/lib/blog";
import { GUIDE_ROUTES } from "@/lib/site";

/**
 * What the /blog index shows: the approved root guides and the approved posts, newest first.
 * An unapproved post stays reachable by its URL (noindex) but is not listed or linked from here.
 */
export function listedEntries(): BlogEntry[] {
  return BLOG_ENTRIES.filter((e) => (e.kind === "guide" ? GUIDE_ROUTES.some((g) => g.path === e.href && g.approved) : e.approved === true));
}

/** Other things to read at the foot of a post: the listed entries, newest first, minus this one. */
export function moreEntries(href: string): BlogEntry[] {
  return listedEntries().filter((e) => e.href !== href);
}

export { BLOG_POSTS };
