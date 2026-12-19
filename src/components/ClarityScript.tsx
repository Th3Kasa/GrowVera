"use client";

import { useEffect } from "react";
import { usePathname } from "next/navigation";

/** Microsoft Clarity project for growvera.com.au (public id, set up through Bing Webmaster Tools). */
const CLARITY_ID = "zsr555a6sq";

/**
 * Pages Clarity never records: staff pages, token links (unsubscribe), private reports and
 * demos for one business, and checkout. Keep in step with section 6 of /privacy.
 */
<<<<<<< HEAD
const PRIVATE_PREFIXES = ["/admin", "/portal", "/unsubscribe", "/report", "/demo", "/buy"];
=======
const PRIVATE_PREFIXES = ["/admin", "/unsubscribe", "/report", "/demo", "/buy", "/pay-invoice"];
>>>>>>> origin/main

export function isClarityPath(pathname: string): boolean {
  return !PRIVATE_PREFIXES.some((prefix) => pathname === prefix || pathname.startsWith(`${prefix}/`));
}

type ClarityFn = ((...args: unknown[]) => void) & { q?: unknown[][] };
type ClarityWindow = Window & { clarity?: ClarityFn };

/** True while recording is paused on a private page. */
let stopped = false;

/**
 * Loads Clarity after the page is interactive, so it adds nothing to first paint. Renders nothing.
 * Same tag as Microsoft's snippet, injected here rather than pasted into <head> so private
 * pages can skip it. On a client-side move to a private page it calls clarity("stop"),
 * and clarity("start") on the way back.
 */
export default function ClarityScript() {
  const pathname = usePathname() ?? "/";
  useEffect(() => {
    const w = window as ClarityWindow;
    const allowed = isClarityPath(pathname);
    if (!w.clarity) {
      if (!allowed) return;
      const clarity: ClarityFn = (...args: unknown[]) => {
        (clarity.q = clarity.q || []).push(args);
      };
      w.clarity = clarity;
      const tag = document.createElement("script");
      tag.async = true;
      tag.src = `https://www.clarity.ms/tag/${CLARITY_ID}?ref=bwt`;
      document.head.appendChild(tag);
      return;
    }
    if (allowed === !stopped) return;
    stopped = !allowed;
    w.clarity(allowed ? "start" : "stop");
  }, [pathname]);
  return null;
}
