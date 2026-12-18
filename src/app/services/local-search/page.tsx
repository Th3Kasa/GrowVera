import ServicePage from "@/components/services/ServicePage";
import { getService } from "@/lib/services";
import { pageMetadata } from "@/lib/site";

const service = getService("local-search")!;

export const metadata = pageMetadata({ path: service.path, title: service.title, description: service.description });

export default function LocalSearchPage() {
  return <ServicePage service={service} />;
}
