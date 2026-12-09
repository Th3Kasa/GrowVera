import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Retired voice-agent and older package pages → the free AI check, so old
  // outreach links and search results never 404.
  async redirects() {
    return ["/receptionist", "/speed-to-lead", "/quoting", "/demo/advanced-strata", "/presence", "/engine", "/growth-partner", "/free-sample", "/offer/:id"]
      .map((source) => ({ source, destination: "/audit", permanent: true }))
      .concat([{ source: "/services", destination: "/", permanent: true }])
      // Industry pages retired in the solar and ducted air conditioning repositioning.
      .concat(
        ["accountants", "builders", "chiropractors", "cleaners", "dentists", "electricians", "financial-advisers", "hair-salons", "landscapers", "law-firms", "mechanics", "med-spas", "mortgage-brokers", "painters", "physiotherapists", "plumbers", "real-estate-agents", "roofers", "vets"].map((slug) => ({
          source: `/ai-visibility/for/${slug}`,
          destination: "/",
          permanent: true,
        })),
      );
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
        ],
      },
    ];
  },
};

export default nextConfig;
