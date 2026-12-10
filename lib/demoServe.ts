/**
 * The two responses behind a demo link (app/demo/[id] and app/demo/[id]/frame),
 * kept here so scripts/demo-csp-check.ts drives the same code in a real browser.
 * See DEMO_SANDBOX in lib/demoAssets.ts for why the demo is framed.
 */
import { demoFrameCsp, demoShellCsp, demoShellHtml, isFrameRequest, stripThirdPartyAssets } from "./demoAssets";

export type DemoResponse = { status: number; headers: Record<string, string>; body: string };

const COMMON = { "X-Robots-Tag": "noindex", "Referrer-Policy": "no-referrer", "Cache-Control": "no-store" };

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
export function demoFrameResponse(html: string, extraOrigins: string[] = []): DemoResponse {
  return {
    status: 200,
    headers: { "Content-Type": "text/html; charset=utf-8", "Content-Security-Policy": demoFrameCsp(extraOrigins), ...COMMON },
    // Older stored demos may still name web fonts or placeholder images: strip them as they are served.
    body: stripThirdPartyAssets(html),
  };
}
