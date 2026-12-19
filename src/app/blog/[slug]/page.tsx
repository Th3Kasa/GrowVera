import type { Metadata } from "next";
import { notFound } from "next/navigation";
import Guide from "@/app/research/_guide/Guide";
import { postMetadata } from "@/app/research/_guide/meta";
import { BLOG_POSTS, findPost } from "@/lib/blog";
import { moreEntries } from "../listed";

// Only the slugs in BLOG_POSTS exist. Anything else is a 404.
export const dynamicParams = false;

export function generateStaticParams() {
  return BLOG_POSTS.map((e) => ({ slug: e.content.post!.slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const entry = findPost(slug);
  if (!entry?.content.post) return {};
  return postMetadata(entry.content.post, entry.content.description);
}

/** /blog/<slug>: a post, rendered by the guide template. Unapproved posts are noindex, out of the sitemap and off the index. */
export default async function BlogPostPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const entry = findPost(slug);
  if (!entry) notFound();
  const more = moreEntries(entry.href).map((e) => ({ href: e.href, title: e.title }));
  return <Guide content={entry.content} more={more} />;
}
