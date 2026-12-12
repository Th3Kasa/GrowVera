import { NextRequest, NextResponse } from "next/server";
import { siteUrl } from "@/lib/stripe";
import { getOffer, paidAuditEnabled } from "@/lib/tiers";
import { createCheckout } from "@/lib/checkout";
import { validateIntake } from "@/lib/intake";
import { normalizeWebsite, websiteLabel } from "@/lib/website";

export const runtime = "nodejs";

/**
 * Self-serve checkout from site forms, so no sale ever waits on a call.
 * audit → one-off payment. The full audit needs trade, suburb and a
 * website or business name (email optional: Stripe collects it); a blank trade
 * or suburb is rejected with 400 before Stripe is called. Currency is AUD (see
 * src/lib/checkout.ts). Promotion codes stay on. Returns 503 while
 * PAID_AUDIT_ENABLED is off: nothing is for sale.
 */
const META_FIELDS = ["leadId", "business", "website", "suburb", "trade", "name", "phone"] as const;

export async function POST(request: NextRequest) {
  if (!paidAuditEnabled()) {
    return NextResponse.json(
      { error: "The Full Audit is not on sale. You can request the free check at /audit.", code: "paid_audit_disabled" },
      { status: 503 },
    );
  }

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
  if (offer.id === "audit") {
    const checked = validateIntake({ ...metadata, email }, { emailOptional: true });
    if (!checked.ok) return NextResponse.json({ error: checked.error }, { status: 400 });
    for (const k of ["business", "website", "suburb", "trade", "name", "phone"] as const) {
      if (checked.value[k]) metadata[k] = checked.value[k];
    }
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
