import { NextRequest, NextResponse } from "next/server";
import { siteUrl } from "@/lib/stripe";
import { getOffer } from "@/lib/tiers";
import { createCheckout } from "@/lib/checkout";

export const runtime = "nodejs";

/**
 * Self-serve checkout from site forms, so no sale ever waits on a call.
 * audit/sprint → one-off payment. Linked from private reports and emails;
 * the public site itself only offers the free check.
 * Promotion codes are on, which is how the founding free audits work (100% code).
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
  if (offer.id === "audit" && !(metadata.business && metadata.suburb && metadata.trade)) {
    return NextResponse.json({ error: "Please add your business name, suburb and trade." }, { status: 400 });
  }
  if (offer.id !== "audit" && !metadata.leadId && !metadata.business) {
    return NextResponse.json({ error: "Missing business details." }, { status: 400 });
  }

  try {
    const res = await createCheckout(offer, metadata, siteUrl(request.headers.get("origin")), String(body.email ?? "").trim() || undefined);
    if (!res.url) return NextResponse.json({ error: res.error }, { status: res.status ?? 500 });
    return NextResponse.json({ url: res.url });
  } catch (error) {
    console.error("[GrowVera] checkout error:", error);
    return NextResponse.json({ error: "Could not start checkout." }, { status: 500 });
  }
}
