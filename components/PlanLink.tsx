import type { CSSProperties } from "react";
import type { PublicPlan } from "@/lib/plans";
import { planCta } from "@/lib/plans";

/** Free-check form, the existing Cal.com booking link, or /audit#check while the paid audit is on. Never a checkout control. */
export default function PlanLink({ plan, style, paidAudit, className }: { plan: PublicPlan; style?: CSSProperties; paidAudit?: boolean; className?: string }) {
  const cta = planCta(plan, paidAudit);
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
