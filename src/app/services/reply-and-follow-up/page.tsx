import ServicePage from "@/components/services/ServicePage";
import { getService } from "@/lib/services";
import { pageMetadata } from "@/lib/site";

const service = getService("reply-and-follow-up")!;

export const metadata = pageMetadata({ path: service.path, title: service.title, description: service.description });

export default function ReplyAndFollowUpPage() {
  return <ServicePage service={service} />;
}
