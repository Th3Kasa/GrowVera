import type { ReactNode } from "react";

interface ScrollRevealProps {
  children: ReactNode;
  className?: string;
  delay?: number;
  y?: number;
}

/**
 * The previous motion wrapper rendered content at full opacity already, but
 * still mounted a client animation runtime. This keeps the same layout slot
 * and leaves the content in the HTML before JavaScript runs.
 */
export default function ScrollReveal({ children, className }: ScrollRevealProps) {
  return <div className={className}>{children}</div>;
}
