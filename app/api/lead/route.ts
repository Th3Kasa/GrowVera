import { NextRequest, NextResponse } from "next/server";
import { isConfigured } from "@/lib/airtable";
import { findClientByEmail, createClient, updateClient, newLeadId } from "@/lib/clients";
import { dispatchDelivery } from "@/lib/dispatch";
import { INTAKE_FIELDS, validateIntake } from "@/lib/intake";

export const runtime = "nodejs";

/**
 * Free audit request → CRM lead with Status mini_requested → deliver.yml runs
 * the mini-audit (dispatched now, and picked up by the scheduled sweep).
 *
 * Required: trade, suburb, a valid email, and a website or a business name.
 * A blank trade or suburb is rejected with 400; the delivery runner also
 * refuses to run without them, so nothing defaults to a guessed trade/suburb.
 *
 * Abuse limits (each check costs real API spend): honeypot field, one check
 * per email per 7 days, and the delivery runner's daily budget cap.
 */
const COLUMN: Record<(typeof INTAKE_FIELDS)[number], string> = {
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
  if (!body || typeof body !== "object") return NextResponse.json({ error: "Invalid request." }, { status: 400 });
  if (String(body.company_url ?? "").trim()) return NextResponse.json({ queued: true }); // honeypot

  const checked = validateIntake(body);
  if (!checked.ok) return NextResponse.json({ error: checked.error }, { status: 400 });
  const v = checked.value;

  if (!isConfigured()) {
    console.warn("[lead] Airtable not configured; check request not persisted:", v.business, v.email);
    return NextResponse.json({ queued: false }, { status: 200 });
  }

  const fields: Record<string, string> = { Status: "mini_requested", Source: "Website" };
  for (const k of INTAKE_FIELDS) if (v[k]) fields[COLUMN[k]] = v[k];

  try {
    const existing = await findClientByEmail(v.email);
    if (existing) {
      const last = Date.parse(existing.fields.AuditAt ?? existing.fields.UpdatedAt ?? "");
      const recent = !Number.isNaN(last) && Date.now() - last < 7 * 86_400_000;
      const busy = ["mini_requested", "mini_unsent", "audit_paid", "audit_unsent", "paid_unmatched"].includes(existing.fields.Status ?? "");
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
