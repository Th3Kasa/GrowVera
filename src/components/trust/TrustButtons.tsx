import type { ReactNode } from "react";
import { ArrowRight } from "@phosphor-icons/react/dist/ssr";

/** The one primary action: amber fill, ink text. Pass the label from the caller; the Scorecard label is "Get my free Scorecard". */
export function PrimaryCta({ href, children, className = "" }: { href: string; children: ReactNode; className?: string }) {
  return (
    <a href={href} className={`gv-btn ${className}`.trim()}>
      {children}
      <ArrowRight size={15} weight="bold" aria-hidden="true" />
    </a>
  );
}

/** A secondary action: outlined, green border and green text. */
export function SecondaryCta({ href, children }: { href: string; children: ReactNode }) {
  return (
    <a href={href} className="gv-btn gv-btn--ghost">
      {children}
    </a>
  );
}
