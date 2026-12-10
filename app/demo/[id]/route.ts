import { NextRequest, NextResponse } from "next/server";
import { listRecords, isConfigured, TABLES, eq } from "@/lib/store";
import { demoCsp, stripThirdPartyAssets } from "@/lib/demoAssets";

export const dynamic = "force-dynamic";

/** Our own origins for the photo proxy: the configured site URL (a preview host included), if it is not already listed. */
function siteOrigins(): string[] {
  try {
    const u = new URL(process.env.NEXT_PUBLIC_SITE_URL || "https://www.growvera.com.au");
    return u.protocol === "https:" ? [u.origin] : [];
  } catch {
    return [];
  }
}

export async function GET(_req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;

  if (!id) {
    return new NextResponse("Not found", { status: 404 });
  }

  if (!isConfigured()) {
    return new NextResponse("Demo service unavailable", { status: 503 });
  }

  const recs = await listRecords<{ DemoHtml?: string }>(TABLES.leads(), {
    where: [eq("LeadId", id)],
    maxRecords: 1,
    fields: ["DemoHtml"],
  });

  const html = recs[0]?.fields?.DemoHtml;
  if (!html) {
    return new NextResponse("Demo not found", { status: 404 });
  }

  // Older stored demos may still name web fonts or placeholder images: strip them as they are served.
  return new NextResponse(stripThirdPartyAssets(html), {
    status: 200,
    headers: {
      "Content-Type": "text/html; charset=utf-8",
      "X-Robots-Tag": "noindex",
      // The browser enforces "nothing from another site" (lib/demoAssets.ts); the strip is a second layer.
      "Content-Security-Policy": demoCsp(siteOrigins()),
      "Referrer-Policy": "no-referrer",
      "Cache-Control": "no-store",
    },
  });
}
