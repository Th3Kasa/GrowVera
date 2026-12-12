import type { MetadataRoute } from "next";
import { INDEXABLE_ROUTES, ROUTE_LASTMOD, absoluteUrl } from "@/lib/site";

export default function sitemap(): MetadataRoute.Sitemap {
  return INDEXABLE_ROUTES.map((route) => ({
    url: absoluteUrl(route.path),
    lastModified: ROUTE_LASTMOD[route.path],
    changeFrequency: route.changeFrequency,
    priority: route.priority,
  }));
}
