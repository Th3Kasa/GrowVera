import ServicePage from "@/components/services/ServicePage";
import { requireService } from "@/lib/services";
import { pageMetadata } from "@/lib/site";

const service = requireService("lead-generation-system");

export const metadata = pageMetadata({ path: service.path, title: service.title, description: service.description });

export default function Page() {
  return <ServicePage service={service} />;
}
