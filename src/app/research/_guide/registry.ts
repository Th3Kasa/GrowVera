/**
 * Per-guide details for the WS5 guides. Whether a guide is indexed lives in
 * GUIDE_ROUTES (src/lib/site.ts, approved: true/false); this file holds the
 * title and dates. `updated` is the date the page's facts were last checked:
 * bump it, and ROUTE_LASTMOD in site.ts for approved guides, when the page changes.
 */
export interface GuideDetails { title: string; published: string; updated: string }

export const GUIDE_DETAILS: Record<string, GuideDetails> = {
  "/battery-rebate-2027-installers": { title: "Battery Rebate Changes 2027 for Installers", published: "2026-12-12", updated: "2026-12-13" },
  "/shared-vs-exclusive-solar-leads": { title: "Shared vs Exclusive Solar Leads for Installers", published: "2026-12-12", updated: "2026-12-13" },
  "/leads-going-cold": { title: "Why Solar and HVAC Leads Go Cold",published: "2026-12-12", updated: "2026-12-13" },
  "/missed-calls": { title: "Missed-Call Text-Back for Installers", published: "2026-12-12", updated: "2026-12-13" },
  "/google-reviews-for-installers": { title: "Google Reviews for Installers: How to Ask", published: "2026-12-12", updated: "2026-12-13" },
  "/installer-marketing-cost-australia": { title: "What Installer Marketing Costs in Australia", published: "2026-12-16", updated: "2026-12-16" },
  "/cost-per-booked-quote-visit": { title: "Cost per Booked Quote Visit for Installers", published: "2026-12-16", updated: "2026-12-16" },
  "/facebook-ads-for-solar-installers": { title: "Facebook Ads for Solar, Battery and HVAC Installers", published: "2026-12-16", updated: "2026-12-16" },
};
