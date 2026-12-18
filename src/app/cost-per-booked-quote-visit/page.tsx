import type { Metadata } from "next";
import Guide from "@/app/research/_guide/Guide";
import { guideMetadata } from "@/app/research/_guide/meta";
import { CONTENT } from "./content";

// Canonical comes from pageMetadata() inside guideMetadata (src/app/research/_guide/meta.ts).
export const metadata: Metadata = guideMetadata(CONTENT.path, CONTENT.description);

/** /cost-per-booked-quote-visit: guide (month-1 content batch, 16 Dec 2026). Static. */
export default function CostPerBookedQuoteVisitPage() {
  return <Guide content={CONTENT} />;
}
