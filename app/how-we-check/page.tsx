import MethodHero from "@/components/howWeCheck/MethodHero";
import MethodSteps from "@/components/howWeCheck/MethodSteps";
import SampleReport from "@/components/howWeCheck/SampleReport";
import Limits from "@/components/howWeCheck/Limits";
import CheckCta from "@/components/howWeCheck/CheckCta";
import { pageMetadata } from "@/lib/site";

export const metadata = pageMetadata({
  path: "/how-we-check",
  title: "How we check",
  description: "How GrowVera checks which businesses AI assistants name for a trade and suburb, with a worked example on a made-up business.",
});

/** The open method, with a worked example on a made-up business. Static and server-rendered. */
export default function HowWeCheckPage() {
  return (
    <div style={{ background: "var(--color-bg)" }}>
      <MethodHero />
      <MethodSteps />
      <SampleReport />
      <Limits />
      <CheckCta />
    </div>
  );
}
