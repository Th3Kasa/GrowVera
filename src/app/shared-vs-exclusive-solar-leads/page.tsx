import type { Metadata } from "next";
import Guide from "@/app/research/_guide/Guide";
import { guideMetadata } from "@/app/research/_guide/meta";
import { CONTENT } from "./content";

// Canonical comes from pageMetadata() inside guideMetadata (src/app/research/_guide/meta.ts).
export const metadata: Metadata = guideMetadata(CONTENT.path, CONTENT.description);

/** /shared-vs-exclusive-solar-leads: draft guide, noindex until approved in GUIDE_ROUTES. Static. */
export default function SharedVsExclusiveSolarLeadsPage() {
  return <Guide content={CONTENT} />;
}
