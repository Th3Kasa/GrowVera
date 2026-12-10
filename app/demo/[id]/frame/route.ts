import { NextRequest, NextResponse } from "next/server";
import { demoFrameRedirect, demoFrameResponse } from "@/lib/demoServe";
import { loadDemoHtml, siteOrigins } from "../demoHtml";

export const dynamic = "force-dynamic";

/** The demo page itself, served only into the shell's sandboxed iframe; a direct open goes to the shell. */
export async function GET(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  if (!id) return new NextResponse("Not found", { status: 404 });

  const redirect = demoFrameRedirect(id, req.headers.get("sec-fetch-dest"));
  if (redirect) return new NextResponse(null, { status: redirect.status, headers: redirect.headers });

  const html = await loadDemoHtml(id);
  if (html === "unavailable") return new NextResponse("Demo service unavailable", { status: 503 });
  if (!html) return new NextResponse("Demo not found", { status: 404 });

  const r = demoFrameResponse(html, siteOrigins());
  return new NextResponse(r.body, { status: r.status, headers: r.headers });
}
