import type { Metadata } from "next";
import { notFound } from "next/navigation";
import IndustryView from "@/components/landing/IndustryView";
import { getIndustry } from "@/lib/landing/industries";
import { pageMetadata } from "@/lib/site";
import { paidAuditEnabled } from "@/lib/tiers";

const industry = getIndustry("solar-battery");

export const metadata: Metadata = industry
  ? {
      ...pageMetadata({ path: industry.path, title: industry.title, description: industry.metaDescription }),
      // The stored title already ends "| GrowVera", so skip the layout's title template.
      title: { absolute: industry.title },
    }
  : {};

/** /solar-and-battery: static. */
export default function SolarAndBatteryPage() {
  if (!industry) notFound();
  return <IndustryView industry={industry} paidAudit={paidAuditEnabled()} />;
}
