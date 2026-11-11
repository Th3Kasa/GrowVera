import { NextRequest, NextResponse } from "next/server";
import { isConfigured } from "@/lib/airtable";
import { findClientByEmail, createClient, updateClient, newLeadId, type ClientFields } from "@/lib/clients";
import { dispatchDelivery } from "@/lib/dispatch";
import { INTAKE_FIELDS, validateIntake, type Intake } from "@/lib/intake";
import { attributionFields, cleanAttribution, sourceFor, type Attribution } from "@/lib/attribution";
import { validateConsent, type ConsentRecord } from "@/lib/consent";
import { notifyFounder } from "@/lib/notify";

export const runtime = "nodejs";

/**
 * Free audit request → CRM lead with Status mini_requested → deliver.yml runs
 * the mini-audit (dispatched now, and picked up by the scheduled sweep).
 *
 * Required: trade, suburb, a valid email, a website or a business name, and the
 * "email me the result" consent (the check is delivered by email). The
 * marketing box is optional and stored as given. Attribution (utm_*, code,
 * referrer, landing path) is re-validated and length-limited here.
 *
 * Responses:
 *   200 {queued:true}                                stored; founder alerted
 *   200 {queued:false, reason:"recent_request"}      same email asked within 7 days (or is queued); nothing new started
 *   400 {error}                                      invalid input or no result consent
 *   502 {error, queued:false}                        CRM store failed; founder alerted with the full payload
 * The honeypot (company_url) answers 200 {queued:true} with no row and no alert.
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

const STORE_ERROR = "We couldn't store your request just now. Please try again in a little while, or email help@growvera.com.au with your trade, suburb and website.";

function alertBody(v: Intake, a: Attribution, c: ConsentRecord, source: string, extra: string[]): string {
  const lines = [
    ...extra,
    "",
    "Submitted",
    ...INTAKE_FIELDS.map((k) => `  ${k}: ${v[k] || "-"}`),
    "",
    `Source: ${source}`,
    "Attribution",
    ...(Object.entries(a) as [string, string][]).map(([k, val]) => `  ${k}: ${val || "-"}`),
    "",
    "Consent",
    `  result email: ${c.ConsentResult ? "yes" : "no"}`,
    `  marketing email: ${c.ConsentMarketing ? "yes" : "no"}`,
    `  at: ${c.ConsentAt}`,
    `  wording: ${c.ConsentText}`,
  ];
  return lines.join("\n");
}

export async function POST(request: NextRequest) {
  let body: Record<string, unknown>;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid request." }, { status: 400 });
  }
  if (!body || typeof body !== "object") return NextResponse.json({ error: "Invalid request." }, { status: 400 });
  if (String(body.company_url ?? "").trim()) return NextResponse.json({ queued: true }); // honeypot: no row, no alert

  const checked = validateIntake(body);
  if (!checked.ok) return NextResponse.json({ error: checked.error }, { status: 400 });
  const v = checked.value;
  const consent = validateConsent(body);
  if (!consent.ok) return NextResponse.json({ error: consent.error }, { status: 400 });
  const c = consent.value;

  const attribution = cleanAttribution(body.attribution);
  const source = sourceFor(attribution);

  const fields: ClientFields = { Status: "mini_requested", Source: source, ...attributionFields(attribution), ...c };
  for (const k of INTAKE_FIELDS) if (v[k]) fields[COLUMN[k] as keyof ClientFields] = v[k] as never;

  const failed = async (why: string) => {
    console.error("[lead] store failed:", why, JSON.stringify({ ...v, ...attribution, ...c }));
    await notifyFounder(
      `Lead NOT stored: ${v.business} (${v.email})`,
      alertBody(v, attribution, c, source, ["A free-check request could not be stored in the CRM. Nothing was queued; contact this person by hand.", `Reason: ${why}`]),
    );
    return NextResponse.json({ error: STORE_ERROR, queued: false }, { status: 502 });
  };

  if (!isConfigured()) return failed("Airtable is not configured");

  try {
    const existing = await findClientByEmail(v.email);
    let leadId: string | undefined;
    if (existing) {
      const last = Date.parse(existing.fields.AuditAt ?? existing.fields.UpdatedAt ?? "");
      const recent = !Number.isNaN(last) && Date.now() - last < 7 * 86_400_000;
      const busy = ["mini_requested", "mini_unsent", "audit_paid", "audit_unsent", "paid_unmatched"].includes(existing.fields.Status ?? "");
      if (recent || busy) return NextResponse.json({ queued: false, reason: "recent_request" });
      if (!(await updateClient(existing.id, fields))) return failed("Airtable rejected the update to the existing lead");
      leadId = existing.fields.LeadId;
    } else {
      const rec = await createClient({ ...fields, LeadId: newLeadId() });
      if (!rec) return failed("Airtable returned no record");
      leadId = rec.fields.LeadId;
    }
    const dispatched = await dispatchDelivery(leadId);
    await notifyFounder(
      `New free check request: ${v.business} (${v.trade}, ${v.suburb})`,
      alertBody(v, attribution, c, source, [`Lead ${leadId ?? "?"} stored as mini_requested.`, `Delivery run dispatched: ${dispatched ? "yes" : "no (the scheduled sweep will pick it up)"}`]),
    );
    return NextResponse.json({ queued: true });
  } catch (err) {
    return failed(String((err as Error)?.message ?? err));
  }
}
