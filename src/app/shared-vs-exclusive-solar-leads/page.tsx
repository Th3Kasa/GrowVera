import type { Metadata } from "next";
import Guide from "@/app/research/_guide/Guide";
import { guideMetadata } from "@/app/research/_guide/meta";
import { CONTENT } from "./content";

// Canonical comes from pageMetadata() inside guideMetadata (src/app/research/_guide/meta.ts).
// Draft: noindex until Basem approves. To publish, set approved: true in GUIDE_ROUTES (src/lib/site.ts),
// add a ROUTE_LASTMOD entry, and drop the alternates/robots overrides below (no canonical on a noindex page:
// scripts/robots-guard.mjs treats any page with a canonical as public).
export const metadata: Metadata = { ...guideMetadata(CONTENT.path, CONTENT.description), alternates: undefined, robots: { index: false, follow: false } };

/** /shared-vs-exclusive-solar-leads: draft guide, noindex until approved in GUIDE_ROUTES. Static. */
export default function SharedVsExclusiveSolarLeadsPage() {
  return <Guide content={CONTENT} />;
}
