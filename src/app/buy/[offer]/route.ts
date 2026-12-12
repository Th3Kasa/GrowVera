import { NextRequest, NextResponse } from "next/server";
import { siteUrl } from "@/lib/stripe";
import { getOffer, paidAuditEnabled } from "@/lib/tiers";
import { createCheckout } from "@/lib/checkout";
import { getClient } from "@/lib/clients";
import { missingTradeSuburb } from "@/lib/intake";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

/**
 * GET /buy/<offer>?lead=<LeadId> → straight to Stripe Checkout, prefilled from
 * the CRM record. This is the link reports and emails use (no form to fill), so
 * an upsell is one click from the deliverable. While PAID_AUDIT_ENABLED is
 * off, every /buy/* link goes to /audit.
 */
export async function GET(request: NextRequest, { params }: { params: Promise<{ offer: string }> }) {
  const { offer: offerId } = await params;
  const base = siteUrl(request.nextUrl.origin);
  const offer = getOffer(offerId);
  if (!offer || offer.billing === "free" || !paidAuditEnabled()) return NextResponse.redirect(`${base}/audit`, 303);

  const leadId = request.nextUrl.searchParams.get("lead") ?? "";
  const client = leadId ? await getClient(leadId) : null;
  const f = client?.fields ?? {};
  if (!client && offer.id !== "audit") return NextResponse.redirect(`${base}/audit`, 303);
  if (!client) return NextResponse.redirect(`${base}/audit#buy`, 303);
  // An audit cannot run without trade and suburb: send the client to the form instead of a payment it cannot use.
  if (offer.id === "audit" && missingTradeSuburb(f.Category, f.Region).length) return NextResponse.redirect(`${base}/audit#check`, 303);

  const metadata: Record<string, string> = { leadId };
  if (f.Business) metadata.business = f.Business;
  if (f.Website) metadata.website = f.Website;
  if (f.Region) metadata.suburb = f.Region;
  if (f.Category) metadata.trade = f.Category;

  try {
    const res = await createCheckout(offer, metadata, base, f.Email || undefined);
    if (res.url) return NextResponse.redirect(res.url, 303);
    console.error("[buy] checkout unavailable:", res.error);
  } catch (err) {
    console.error("[buy] checkout error:", err);
  }
  return NextResponse.redirect(`${base}/audit?checkout=unavailable`, 303);
}
