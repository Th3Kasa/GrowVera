import { NextRequest, NextResponse } from "next/server";
import { demoShellResponse } from "@/lib/demoServe";
import { loadDemoHtml } from "./demoHtml";

export const dynamic = "force-dynamic";

/** The demo link: a script-free shell that shows the demo in a sandboxed iframe (src/lib/demoAssets.ts, DEMO_SANDBOX). */
export async function GET(_req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  if (!id) return new NextResponse("Not found", { status: 404 });

  const html = await loadDemoHtml(id);
  if (html === "unavailable") return new NextResponse("Demo service unavailable", { status: 503 });
  if (!html) return new NextResponse("Demo not found", { status: 404 });

  const r = demoShellResponse(id);
  return new NextResponse(r.body, { status: r.status, headers: r.headers });
}
