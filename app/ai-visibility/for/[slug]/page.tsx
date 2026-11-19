import type { Metadata } from "next";
import { notFound } from "next/navigation";
import IndustryView from "@/components/landing/IndustryView";
import { INDUSTRIES, getIndustry, industryPath } from "@/lib/landing/industries";
import { pageMetadata } from "@/lib/site";
import { paidAuditEnabled } from "@/lib/tiers";

/** One static page per industry in lib/landing/industries.ts. Any other slug is a 404. */
export const dynamicParams = false;

export function generateStaticParams() {
  return INDUSTRIES.map((industry) => ({ slug: industry.slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const industry = getIndustry((await params).slug);
  if (!industry) return {};
  // The stored title already ends "| GrowVera", so skip the layout's title template.
  return { ...pageMetadata({ path: industryPath(industry.slug), title: industry.title, description: industry.metaDescription }), title: { absolute: industry.title } };
}

export default async function IndustryPage({ params }: { params: Promise<{ slug: string }> }) {
  const industry = getIndustry((await params).slug);
  if (!industry) notFound();
  return <IndustryView industry={industry} paidAudit={paidAuditEnabled()} />;
}
