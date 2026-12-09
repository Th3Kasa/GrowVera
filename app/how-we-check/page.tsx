import MethodHero from "@/components/howWeCheck/MethodHero";
import MethodSteps from "@/components/howWeCheck/MethodSteps";
import ThreeChecks from "@/components/howWeCheck/ThreeChecks";
import SampleReport from "@/components/howWeCheck/SampleReport";
import Limits from "@/components/howWeCheck/Limits";
import CheckCta from "@/components/howWeCheck/CheckCta";
import { pageMetadata } from "@/lib/site";

export const metadata = pageMetadata({
  path: "/how-we-check",
  title: "How it works",
  description: "How the free Scorecard works: three checks, a worked example on a fictional business, and the paid plans if you want them.",
});

/** How it works: the steps, the three checks, a worked example and the closing band. Static and server-rendered. */
export default function HowWeCheckPage() {
  return (
    <div style={{ background: "var(--color-bg)" }}>
      <MethodHero />
      <MethodSteps />
      <ThreeChecks />
      <SampleReport />
      <Limits />
      <CheckCta />
    </div>
  );
}
