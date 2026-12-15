/**
 * Per-guide details for the WS5 guides. Whether a guide is indexed lives in
 * GUIDE_ROUTES (src/lib/site.ts, approved: true/false); this file holds the
 * title and dates. `updated` is the date the page's facts were last checked:
 * bump it, and ROUTE_LASTMOD in site.ts for approved guides, when the page changes.
 */
export interface GuideDetails { title: string; published: string; updated: string }

export const GUIDE_DETAILS: Record<string, GuideDetails> = {
  "/battery-rebate-2027-installers": { title: "Battery Rebate Step-Down Checklist for Installers", published: "2026-12-12", updated: "2026-12-15" },
  "/shared-vs-exclusive-solar-leads": { title: "Shared vs Exclusive Solar Leads for Installers", published: "2026-12-12", updated: "2026-12-13" },
  "/leads-going-cold": { title: "Quote Follow-Up and Text-Back for Installers", published: "2026-12-12", updated: "2026-12-15" },
  "/missed-calls": { title: "Missed-Call Text-Back for Installers", published: "2026-12-12", updated: "2026-12-13" },
  "/installer-marketing-cost-australia": { title: "Installer Marketing Costs in Australia (2026)", published: "2026-12-15", updated: "2026-12-15" },
  "/google-reviews-for-installers": { title: "Google Reviews for Installers: How to Ask", published: "2026-12-12", updated: "2026-12-13" },
};
