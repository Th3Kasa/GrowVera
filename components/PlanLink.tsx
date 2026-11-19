import type { CSSProperties } from "react";
import type { PublicPlan } from "@/lib/plans";
import { planCta } from "@/lib/plans";

/** Free-check form or the on-site booking page. Never a checkout control. */
export default function PlanLink({ plan, style, className }: { plan: PublicPlan; style?: CSSProperties; paidAudit?: boolean; className?: string }) {
  const cta = planCta(plan);
  return (
    <a
      href={cta.href}
      style={style}
      className={className}
      {...(cta.external ? { target: "_blank", rel: "noopener noreferrer" } : {})}
    >
      {cta.label}
    </a>
  );
}
