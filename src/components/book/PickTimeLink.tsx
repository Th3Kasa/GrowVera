"use client";

import type { MouseEvent, ReactNode } from "react";

/** Smooth-scrolls to the calendar on the same page. Falls back to the plain anchor without JavaScript. */
export default function PickTimeLink({ targetId, className, children }: { targetId: string; className?: string; children: ReactNode }) {
  function onClick(event: MouseEvent<HTMLAnchorElement>) {
    const target = document.getElementById(targetId);
    if (!target) return;
    event.preventDefault();
    target.scrollIntoView({ behavior: "smooth", block: "start" });
  }
  return (
    <a href={`#${targetId}`} className={className} onClick={onClick}>
      {children}
    </a>
  );
}
