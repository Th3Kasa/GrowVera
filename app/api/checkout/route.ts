import { NextRequest, NextResponse } from "next/server";
import { siteUrl } from "@/lib/stripe";
import { getOffer } from "@/lib/tiers";
import { createCheckout } from "@/lib/checkout";
import { normalizeWebsite, websiteLabel } from "@/lib/website";

export const runtime = "nodejs";

/**
 * Self-serve checkout from site forms, so no sale ever waits on a call.
 * audit/sprint → one-off payment. The public full audit posts email and website.
 * Older callers may still send business, suburb and trade. Currency is AUD
 * (see lib/checkout.ts). Promotion codes stay on.
 */
const META_FIELDS = ["leadId", "business", "website", "suburb", "trade", "name", "phone"] as const;

export async function POST(request: NextRequest) {
  let body: Record<string, unknown>;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid request." }, { status: 400 });
  }

  const offer = getOffer(String(body.offer ?? ""));
  if (!offer || offer.billing === "free") {
    return NextResponse.json({ error: "Unknown offer." }, { status: 400 });
  }

  const metadata: Record<string, string> = {};
  for (const k of META_FIELDS) {
    const v = String(body[k] ?? "").trim();
    if (v) metadata[k] = v;
  }
  const email = String(body.email ?? "").trim().slice(0, 300);
  const emailOk = /^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email);
  if (metadata.website) {
    const normalized = normalizeWebsite(metadata.website);
    if (normalized) metadata.website = normalized;
  }
  const hasProfile = Boolean(metadata.business && metadata.suburb && metadata.trade);
  const hasSite = Boolean(emailOk && metadata.website && normalizeWebsite(metadata.website));
  if (offer.id === "audit" && !hasProfile && !hasSite) {
    return NextResponse.json({ error: "Please add your email and website, or your business name, suburb and trade." }, { status: 400 });
  }
  if (offer.id !== "audit" && !metadata.leadId && !metadata.business) {
    return NextResponse.json({ error: "Missing business details." }, { status: 400 });
  }
  if (!metadata.business && metadata.website) metadata.business = websiteLabel(metadata.website);

  try {
    const res = await createCheckout(offer, metadata, siteUrl(request.headers.get("origin")), emailOk ? email : undefined);
    if (!res.url) return NextResponse.json({ error: res.error }, { status: res.status ?? 500 });
    return NextResponse.json({ url: res.url });
  } catch (error) {
    console.error("[GrowVera] checkout error:", error);
    return NextResponse.json({ error: "Could not start checkout." }, { status: 500 });
  }
}
