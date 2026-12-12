/**
 * The two responses behind a demo link (src/app/demo/[id] and src/app/demo/[id]/frame),
 * kept here so scripts/demo-csp-check.ts drives the same code in a real browser.
 * See DEMO_SANDBOX in src/lib/demoAssets.ts for why the demo is framed.
 */
import { OWN_HOSTS, demoFrameCsp, demoShellCsp, demoShellHtml, isFrameRequest, stripThirdPartyAssets } from "./demoAssets";

export type DemoResponse = { status: number; headers: Record<string, string>; body: string };

// X-DNS-Prefetch-Control: Chromium otherwise resolves link hosts ahead of a click, and the
// <meta http-equiv> form is stripped from demos.
const COMMON = { "X-Robots-Tag": "noindex", "Referrer-Policy": "no-referrer", "Cache-Control": "no-store", "X-DNS-Prefetch-Control": "off" };

/** Our own origins for the photo proxy: the configured site URL (a preview host included). */
export function siteOrigins(): string[] {
  try {
    const u = new URL(process.env.NEXT_PUBLIC_SITE_URL || "https://www.growvera.com.au");
    return u.protocol === "https:" ? [u.origin] : [];
  } catch {
    return [];
  }
}

/** Hosts a demo may load from: growvera.com.au, www, and the configured site host (a test or preview site). */
export function demoOwnHosts(origins: string[] = siteOrigins()): string[] {
  const hosts = new Set(OWN_HOSTS);
  for (const o of origins) {
    try {
      hosts.add(new URL(o).hostname.toLowerCase());
    } catch {
      /* not a URL: skip */
    }
  }
  return [...hosts];
}

export function demoFramePath(id: string): string {
  return `/demo/${encodeURIComponent(id)}/frame`;
}

/** The shell: no script, one sandboxed iframe of the demo. */
export function demoShellResponse(id: string): DemoResponse {
  return {
    status: 200,
    headers: { "Content-Type": "text/html; charset=utf-8", "Content-Security-Policy": demoShellCsp(), ...COMMON },
    body: demoShellHtml(demoFramePath(id)),
  };
}

/** A top-level open of the frame (or a browser that sends no Sec-Fetch-Dest) goes to the shell instead. */
export function demoFrameRedirect(id: string, secFetchDest: string | null | undefined): DemoResponse | null {
  if (isFrameRequest(secFetchDest)) return null;
  return { status: 302, headers: { Location: `/demo/${encodeURIComponent(id)}`, ...COMMON }, body: "" };
}

/** The demo itself, stripped, under the demo CSP with frame-ancestors 'self'. */
export function demoFrameResponse(html: string, extraOrigins: string[] = siteOrigins()): DemoResponse {
  return {
    status: 200,
    headers: { "Content-Type": "text/html; charset=utf-8", "Content-Security-Policy": demoFrameCsp(extraOrigins), ...COMMON },
    // Older stored demos may still name web fonts or placeholder images: strip them as they are served.
    body: stripThirdPartyAssets(html, demoOwnHosts(extraOrigins)),
  };
}
