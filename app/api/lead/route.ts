import { NextRequest, NextResponse } from "next/server";
import { isConfigured } from "@/lib/airtable";
import { findClientByEmail, createClient, updateClient, newLeadId } from "@/lib/clients";
import { dispatchDelivery } from "@/lib/dispatch";
import { normalizeWebsite, websiteLabel } from "@/lib/website";

export const runtime = "nodejs";

/**
 * Free audit request → CRM lead with Status mini_requested →
 * deliver.yml runs the mini-audit and emails the report (dispatched now, swept
 * every 15 min regardless).
 *
 * The public form sends email + website. Older clients may still send business,
 * suburb and trade; both shapes are accepted.
 *
 * Abuse limits (each check costs real API spend): honeypot field, one check
 * per email per 7 days, and the delivery runner's daily budget cap.
 */
const EMAIL = /^[^@\s]+@[^@\s]+\.[^@\s]+$/;
const FIELDS = ["name", "business", "suburb", "trade", "email", "phone", "website"] as const;
const COLUMN: Record<(typeof FIELDS)[number], string> = {
  name: "Name",
  business: "Business",
  suburb: "Region",
  trade: "Category",
  email: "Email",
  phone: "Phone",
  website: "Website",
};

export async function POST(request: NextRequest) {
  let body: Record<string, unknown>;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid request." }, { status: 400 });
  }
  if (String(body.company_url ?? "").trim()) return NextResponse.json({ queued: true }); // honeypot

  const v = Object.fromEntries(FIELDS.map((k) => [k, String(body[k] ?? "").trim().slice(0, 300)])) as Record<(typeof FIELDS)[number], string>;
  if (!EMAIL.test(v.email)) {
    return NextResponse.json({ error: "Please add a valid email." }, { status: 400 });
  }
  const normalizedSite = v.website ? normalizeWebsite(v.website) : null;
  const legacy = Boolean(v.business && v.suburb && v.trade);
  if (!normalizedSite && !legacy) {
    return NextResponse.json(
      { error: v.website ? "Please add a valid website URL." : "Please add your website URL, or your business name, suburb and trade." },
      { status: 400 },
    );
  }
  if (normalizedSite) v.website = normalizedSite;
  // Results email uses the business name. A website-only request keeps the hostname so the subject stays specific.
  if (!v.business && normalizedSite) v.business = websiteLabel(normalizedSite);

  if (!isConfigured()) {
    console.warn("[lead] Airtable not configured; check request not persisted:", v.business, v.email);
    return NextResponse.json({ queued: false }, { status: 200 });
  }

  const fields: Record<string, string> = { Status: "mini_requested", Source: "Website" };
  for (const k of FIELDS) if (v[k]) fields[COLUMN[k]] = v[k];

  try {
    const existing = await findClientByEmail(v.email);
    if (existing) {
      const last = Date.parse(existing.fields.AuditAt ?? existing.fields.UpdatedAt ?? "");
      const recent = !Number.isNaN(last) && Date.now() - last < 7 * 86_400_000;
      const busy = ["mini_requested", "audit_paid", "sprint_active"].includes(existing.fields.Status ?? "");
      if (recent || busy) return NextResponse.json({ queued: true, existing: true });
      await updateClient(existing.id, fields);
      await dispatchDelivery(existing.fields.LeadId);
      return NextResponse.json({ queued: true });
    }
    const rec = await createClient({ ...fields, LeadId: newLeadId() });
    await dispatchDelivery(rec?.fields.LeadId);
    return NextResponse.json({ queued: !!rec });
  } catch (err) {
    console.error("[lead] failed:", err);
    return NextResponse.json({ queued: false }, { status: 200 });
  }
}
