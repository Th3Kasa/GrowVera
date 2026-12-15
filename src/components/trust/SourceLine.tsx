import type { ReactNode } from "react";

/** A dated source line for the number above it. A small element, never a p. */
export default function SourceLine({ children }: { children: ReactNode }) {
  return <small style={{ display: "block", marginTop: "0.4rem", fontSize: "0.95rem", lineHeight: 1.5, color: "var(--color-text-muted)" }}>{children}</small>;
}
