import type { Metadata } from "next";
import Guide from "@/app/research/_guide/Guide";
import { guideMetadata } from "@/app/research/_guide/meta";
import { CONTENT } from "./content";

// Canonical comes from pageMetadata() inside guideMetadata (src/app/research/_guide/meta.ts).
export const metadata: Metadata = guideMetadata(CONTENT.path, CONTENT.description);

/** /installer-marketing-cost-australia: guide (WS5 month-1 batch). Static. */
export default function InstallerMarketingCostPage() {
  return <Guide content={CONTENT} />;
}
