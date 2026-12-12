"use client";

import type { ReactNode } from "react";
import { usePathname } from "next/navigation";

/** Pages with no site navigation: one job, no leaks (the /book conversion page). */
export const FOCUS_PATHS = ["/book"] as const;

export function isFocusPath(pathname: string | null): boolean {
  return FOCUS_PATHS.some((p) => pathname === p || pathname?.startsWith(`${p}/`));
}

/** Renders its children everywhere except the focus pages. Lets a server component (the footer) be hidden by path. */
export default function HideOnFocusPages({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  return isFocusPath(pathname) ? null : <>{children}</>;
}
