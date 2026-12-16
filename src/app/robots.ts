import type { MetadataRoute } from "next";
import { SITE_URL } from "@/lib/site";

/** Crawlable by search engines AND AI assistants: we sell AI visibility, so we
 * never block GPTBot, OAI-SearchBot, PerplexityBot, ClaudeBot or Google-Extended.
 * Private and transactional paths stay out of the index. */
export default function robots(): MetadataRoute.Robots {
  return {
    rules: [{ userAgent: "*", allow: "/", disallow: ["/admin", "/api/", "/report/", "/buy/", "/demo/", "/unsubscribe", "/count/"] }],
    sitemap: `${SITE_URL}/sitemap.xml`,
  };
}
