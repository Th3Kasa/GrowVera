import type { Metadata } from "next";
import { GUIDE_ROUTES, SITE, SITE_URL, pageMetadata } from "@/lib/site";
import type { GuideContent, GuidePost } from "./Guide";
import { GUIDE_DETAILS, type GuideDetails } from "./registry";

export interface GuideRoute extends GuideDetails { path: string; approved: boolean }

/** The registry entry for a WS5 guide path. Throws for a path that is not registered. */
export function guideRoute(path: string): GuideRoute {
  const route = GUIDE_ROUTES.find((guide) => guide.path === path);
  const details = GUIDE_DETAILS[path];
  if (!route || !details) throw new Error(`Guide route not registered in GUIDE_ROUTES and GUIDE_DETAILS: ${path}`);
  return { ...route, ...details };
}

/** Canonical metadata for a guide. Unapproved guides are noindex, nofollow. */
export function guideMetadata(path: string, description: string): Metadata {
  const route = guideRoute(path);
  const base = pageMetadata({ path, title: route.title, description });
  if (!route.approved) return { ...base, alternates: undefined, robots: { index: false, follow: false } };
  return base;
}

/** Article and BreadcrumbList JSON-LD for a guide. No ratings, reviews, FAQPage or address. */
export function guideStructuredData(path: string, headline: string, description: string) {
  const route = guideRoute(path);
  const orgId = `${SITE_URL}/#organization`;
  return {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "Article",
        "@id": `${SITE_URL}${path}#article`,
        headline,
        description,
        inLanguage: "en-AU",
        datePublished: route.published,
        dateModified: route.updated,
        mainEntityOfPage: `${SITE_URL}${path}`,
        image: [`${SITE_URL}/opengraph-image`],
        author: {
          "@type": "Person",
          "@id": `${SITE_URL}/about#basem`,
          name: SITE.founderFirstName,
          url: `${SITE_URL}/about`,
          jobTitle: "Founder",
          worksFor: { "@id": orgId },
        },
        publisher: { "@id": orgId },
      },
      {
        "@type": "BreadcrumbList",
        itemListElement: [
          { "@type": "ListItem", position: 1, name: "Home", item: `${SITE_URL}/` },
          { "@type": "ListItem", position: 2, name: route.title, item: `${SITE_URL}${path}` },
        ],
      },
    ],
  };
}

/** Canonical metadata for a blog post at /blog/<slug>. Posts that are not approved are noindex, nofollow. */
export function postMetadata(post: GuidePost, description: string): Metadata {
  const base = pageMetadata({ path: `/blog/${post.slug}`, title: post.title, description });
  if (!post.approved) return { ...base, alternates: undefined, robots: { index: false, follow: false } };
  return base;
}

/**
 * BlogPosting and BreadcrumbList JSON-LD for a blog post. Same real author as the guides.
 * No ratings, reviews, FAQPage or address. The hero is listed first when the post has one, with the shared social image after it.
 */
export function postStructuredData(content: GuideContent, post: GuidePost) {
  const orgId = `${SITE_URL}/#organization`;
  const url = `${SITE_URL}/blog/${post.slug}`;
  const images = [...(content.hero ? [`${SITE_URL}${content.hero.src}`] : []), `${SITE_URL}/opengraph-image`];
  return {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "BlogPosting",
        "@id": `${url}#article`,
        headline: content.h1,
        description: content.description,
        inLanguage: "en-AU",
        datePublished: post.published,
        dateModified: post.updated,
        mainEntityOfPage: url,
        image: images,
        author: {
          "@type": "Person",
          "@id": `${SITE_URL}/about#basem`,
          name: SITE.founderFirstName,
          url: `${SITE_URL}/about`,
          jobTitle: "Founder",
          worksFor: { "@id": orgId },
        },
        publisher: { "@id": orgId },
      },
      {
        "@type": "BreadcrumbList",
        itemListElement: [
          { "@type": "ListItem", position: 1, name: "Home", item: `${SITE_URL}/` },
          { "@type": "ListItem", position: 2, name: "Blog", item: `${SITE_URL}/blog` },
          { "@type": "ListItem", position: 3, name: post.title, item: url },
        ],
      },
    ],
  };
}
