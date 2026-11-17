import HomeView from "@/components/home/HomeView";
import { pageMetadata, SITE } from "@/lib/site";
import { paidAuditEnabled } from "@/lib/tiers";

export const metadata = pageMetadata({ path: "/", description: SITE.description });

export default function HomePage() {
  return <HomeView paidAudit={paidAuditEnabled()} />;
}
