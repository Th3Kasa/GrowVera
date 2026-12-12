import type { Metadata } from "next";
import Guide from "@/app/research/_guide/Guide";
import { guideMetadata } from "@/app/research/_guide/meta";
import { CONTENT } from "./content";

// Canonical comes from pageMetadata() inside guideMetadata (src/app/research/_guide/meta.ts).
export const metadata: Metadata = guideMetadata(CONTENT.path, CONTENT.description);

/** /battery-rebate-2027-installers: dated explainer of the 2027 Cheaper Home Batteries step-downs for installers. Static. */
export default function BatteryRebate2027Page() {
  return <Guide content={CONTENT} />;
}
