import ServicePage from "@/components/services/ServicePage";
import { getService } from "@/lib/services";
import { pageMetadata } from "@/lib/site";

const service = getService("websites-landing-pages")!;

export const metadata = pageMetadata({ path: service.path, title: service.title, description: service.description });

export default function WebsitesLandingPagesPage() {
  return <ServicePage service={service} />;
}
