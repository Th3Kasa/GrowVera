import { NextRequest, NextResponse } from "next/server";
import { timingSafeEqual } from "node:crypto";
import { getClient } from "@/lib/clients";
import { decodeAudit } from "@/lib/auditStore";
import { siteUrl } from "@/lib/stripe";
import { renderReport } from "@/pipeline/aeo/report";
import { paidAuditEnabled } from "@/lib/tiers";
import { SITE } from "@/lib/site";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

/**
 * GET /report/<LeadId>?k=<ReportKey> → the client's audit report. The key is a
 * per-report random secret sent only to the client, so the link is the
 * password. Rendered on request from the stored AuditResult, so design changes
 * apply to every report, old and new.
 */
function keyOk(given: string, expected: string): boolean {
  const a = Buffer.from(given);
  const b = Buffer.from(expected);
  return a.length === b.length && a.length > 0 && timingSafeEqual(a, b);
}

const HEADERS = { "X-Robots-Tag": "noindex, nofollow", "Cache-Control": "no-store", "Referrer-Policy": "no-referrer" };

export async function GET(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const k = request.nextUrl.searchParams.get("k") ?? "";
  const client = await getClient(id);
  const f = client?.fields;

  if (!f?.ReportKey || !keyOk(k, f.ReportKey) || !f.AuditData) {
    return new NextResponse("Report not found. Check the link in your email, or reply to it and we'll resend.", {
      status: 404,
      headers: { ...HEADERS, "Content-Type": "text/plain; charset=utf-8" },
    });
  }

  const result = decodeAudit(f.AuditData);
  if (!result) return new NextResponse("Report unavailable.", { status: 500, headers: HEADERS });

  const base = siteUrl(request.nextUrl.origin);
  // Every free-check report offers a call with the founder; the checkout link only while the audit is on sale.
  const mini = result.tier === "mini";
  const html = renderReport(result, mini ? { bookUrl: `${base}${SITE.bookPath}`, ...(paidAuditEnabled() ? { upgradeUrl: `${base}/buy/audit?lead=${encodeURIComponent(id)}` } : {}) } : {});

  return new NextResponse(html, { status: 200, headers: { ...HEADERS, "Content-Type": "text/html; charset=utf-8" } });
}
