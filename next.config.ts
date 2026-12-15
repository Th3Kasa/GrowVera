import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Retired voice-agent and older package pages → the free AI check, so old
  // outreach links and search results never 404.
  async redirects() {
    return ["/receptionist", "/speed-to-lead", "/quoting", "/demo/advanced-strata", "/presence", "/engine", "/growth-partner", "/free-sample", "/offer/:id"]
      .map((source) => ({ source, destination: "/audit", permanent: true }))
      .concat([{ source: "/services", destination: "/", permanent: true }])
      // Industry pages moved to their installer routes (308). Specific moves first.
      .concat([
        { source: "/ai-visibility/for/solar-battery", destination: "/solar-and-battery", permanent: true },
        { source: "/ai-visibility/for/hvac", destination: "/hvac", permanent: true },
        { source: "/ducted-air-con", destination: "/hvac", permanent: true },
        // The retired industry index and every other removed industry page go home.
        { source: "/ai-visibility/industries", destination: "/", permanent: true },
        { source: "/ai-visibility/for/:slug", destination: "/", permanent: true },
        { source: "/ai-visibility", destination: "/", permanent: true },
        // Folded guides moved (308). Hash targets keep the reader on the section.
        { source: "/missed-calls", destination: "/leads-going-cold#missed-call-text-back", permanent: true },
        { source: "/shared-vs-exclusive-solar-leads", destination: "/installer-marketing-cost-australia#shared-vs-exclusive-leads", permanent: true },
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
    ];
  },
};

export default nextConfig;
