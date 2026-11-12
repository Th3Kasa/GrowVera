import type { MetadataRoute } from "next";
import { CANONICAL_HOST, SITE_URL } from "@/lib/site";

/** Crawlable by search engines AND AI assistants: we sell AI visibility, so we
 * never block GPTBot, OAI-SearchBot, PerplexityBot, ClaudeBot or Google-Extended.
 * Private and transactional paths stay out of the index. */
export default function robots(): MetadataRoute.Robots {
  return {
    rules: [{ userAgent: "*", allow: "/", disallow: ["/admin", "/api/", "/report/", "/buy/", "/demo/", "/unsubscribe"] }],
    sitemap: `${SITE_URL}/sitemap.xml`,
    host: CANONICAL_HOST,
  };
}
