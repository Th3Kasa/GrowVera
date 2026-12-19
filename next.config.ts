import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // 90 is for the founder photo (FounderNote), so the face and the polo logo stay sharp.
  images: { qualities: [75, 90] },
  // Retired voice-agent and older package pages → the free AI check, so old
  // outreach links and search results never 404.
  async redirects() {
    return ["/receptionist", "/speed-to-lead", "/quoting", "/demo/advanced-strata", "/presence", "/engine", "/growth-partner", "/free-sample", "/offer/:id"]
      .map((source) => ({ source, destination: "/audit", permanent: true }))
      // /services is now the services hub, so it no longer redirects. The old pricing page and the
      // short-lived /packages page both go to /services in one permanent (308) hop.
      .concat([
        { source: "/pricing", destination: "/services", permanent: true },
        { source: "/packages", destination: "/services", permanent: true },
      ])
      // Industry pages moved to their installer routes (308). Specific moves first.
      .concat([
        { source: "/ai-visibility/for/solar-battery", destination: "/solar-and-battery", permanent: true },
        { source: "/ai-visibility/for/hvac", destination: "/hvac", permanent: true },
        { source: "/ducted-air-con", destination: "/hvac", permanent: true },
        // The retired industry index and every other removed industry page go home.
        { source: "/ai-visibility/industries", destination: "/", permanent: true },
        { source: "/ai-visibility/for/:slug", destination: "/", permanent: true },
        { source: "/ai-visibility", destination: "/", permanent: true },
      ]);
  },
  async headers() {
    return [
      {
        source: "/(.*)",
        headers: [
          { key: "X-Frame-Options", value: "DENY" },
          { key: "X-Content-Type-Options", value: "nosniff" },
          { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
          { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=()" },
          // HSTS: merge only after Cloudflare "Always Use HTTPS" is on (http://www currently serves 200). No includeSubDomains/preload until every subdomain is HTTPS-only.
          { key: "Strict-Transport-Security", value: "max-age=31536000" },
        ],
      },
      // The client portal guide is for invited clients only: keep it out of search results.
      { source: "/guides/:path*", headers: [{ key: "X-Robots-Tag", value: "noindex, nofollow" }] },
    ];
  },
};

export default nextConfig;
