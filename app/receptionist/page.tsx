import type { Metadata } from "next";
import PackageLanding from "@/components/PackageLanding";
import ReceptionistCallDemo from "@/components/demo/ReceptionistCallDemo";
import { getTierBySlug } from "@/lib/tiers";

const tier = getTierBySlug("receptionist")!;

export const metadata: Metadata = {
  title: "AI Receptionist for Tradies: Every Call Captured | GrowVera",
  description:
    "SEO & AEO agency that wins jobs through phone visibility, voice search, and AI answers. We help Australian plumbers, electricians, and tradies capture every call, rank in Google, and win from voice assistants. Free strategic audit available.",
};

export default function ReceptionistPage() {
  return <PackageLanding tier={tier} demo={<ReceptionistCallDemo />} />;
}
