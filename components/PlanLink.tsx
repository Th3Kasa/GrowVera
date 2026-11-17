import type { CSSProperties } from "react";
import type { PublicPlan } from "@/lib/plans";
import { planCta } from "@/lib/plans";

/** Free-check form, or the existing Cal.com booking link. Never a checkout control. */
export default function PlanLink({ plan, style }: { plan: PublicPlan; style?: CSSProperties }) {
  const cta = planCta(plan);
  return (
    <a
      href={cta.href}
      style={style}
      {...(cta.external ? { target: "_blank", rel: "noopener noreferrer" } : {})}
    >
      {cta.label}
    </a>
  );
}
