import ServicePage from "@/components/services/ServicePage";
import { getService } from "@/lib/services";
import { pageMetadata } from "@/lib/site";

const service = getService("google-meta-ads")!;

export const metadata = pageMetadata({ path: service.path, title: service.title, description: service.description });

export default function GoogleMetaAdsPage() {
  return <ServicePage service={service} />;
}
