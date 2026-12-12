import { NextRequest, NextResponse } from "next/server";
import { backend, isConfigured } from "@/lib/store";
import { findClientByEmail, createClient, updateClient, newLeadId, type ClientFields } from "@/lib/clients";
import { dispatchDelivery } from "@/lib/dispatch";
import { INTAKE_FIELDS, validateIntake, type Intake } from "@/lib/intake";
import { attributionFields, cleanAttribution, sourceFor, type Attribution } from "@/lib/attribution";
import { validateConsent, type ConsentRecord } from "@/lib/consent";
import { notifyFounder } from "@/lib/notify";
import { fitReason, fitScore, qualificationFields, qualificationLines, QUALIFY_COLUMNS, QUESTIONS, validateQualification, type Qualification } from "@/lib/qualify";
import { createQualifyToken } from "@/lib/unsubscribe";
import { SCORECARD_NAME_VARIANTS } from "@/lib/freeCheck";

export const runtime = "nodejs";

/**
 * Free Scorecard request → CRM lead with Status mini_requested → deliver.yml runs
 * the mini-audit (dispatched now, and picked up by the scheduled sweep).
 *
 * Required: business name, trade, suburb, the person's name, a valid email and
 * consent-v3 (submitting the form is the consent to email the Scorecard; the
 * marketing box is optional and stored as given). Website and phone are
 * optional and validated when given. The five qualification answers are
 * optional (src/components/ScorecardForm.tsx asks for them after the first
 * request, through src/app/api/lead/qualify). A post that includes any of them
 * must include all five, each one of the values in src/lib/qualify.ts. Attribution
 * (utm_*, code, referrer, landing path) is re-validated and length-limited here.
 * With answers, the row also stores a FitScore (A/B/C) and the founder alert
 * starts with [A], [B] or [C]. Without answers the alert starts with [?] and
 * says "No qualifying answers yet.".
 *
 * On success with UNSUBSCRIBE_SECRET set, the response carries `qualifyToken`,
 * a 24-hour token that lets the same browser add the answers (src/lib/unsubscribe.ts).
 *
 * An optional scorecardName is stored as ScorecardName only when it is one of the
 * two names in SCORECARD_NAME_VARIANTS (src/lib/freeCheck.ts). Anything else is ignored.
 *
 * If Airtable rejects the write (for example the qualification fields have not
 * been created yet), it is retried once without them (and without ScorecardName),
 * and the alert says so.
 *
 * JSON responses:
 *   200 {queued:true, qualifyToken?}                 stored; founder alerted (token only when UNSUBSCRIBE_SECRET is set)
 *   200 {queued:false, reason:"recent_request"}      same email asked within 7 days (or is queued); nothing new started
 *   400 {error}                                      invalid input, partial or invalid answers, or an out-of-date form
 *   502 {error, queued:false}                        CRM store failed; founder alerted with the full payload
 * The honeypot (company_url) answers 200 {queued:true} with no row and no alert.
 *
 * A plain HTML form post (the form without JavaScript) gets the same handling
 * and a 303 redirect to /audit/received?s=ok|recent|invalid|error.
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

/** Founder alert subject prefix: the FitScore, or "?" before the optional answers arrive. */
const prefixFor = (q: Qualification | null) => (q ? fitScore(q) : "?");

function alertBody(v: Intake, q: Qualification | null, a: Attribution, c: ConsentRecord, source: string, extra: string[]): string {
  const lines = [
    ...(q ? [`Fit: ${fitScore(q)} (${fitReason(q)})`, ...qualificationLines(q).map((l) => `  ${l}`)] : ["No qualifying answers yet."]),
    "",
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

type Outcome = { status: number; json: Record<string, unknown> };

async function handle(body: Record<string, unknown>): Promise<Outcome> {
  if (String(body.company_url ?? "").trim()) return { status: 200, json: { queued: true } }; // honeypot: no row, no alert

  const checked = validateIntake(body, { requireName: true });
  if (!checked.ok) return { status: 400, json: { error: checked.error } };
  const v = checked.value;
  // The answers are optional. Any one present means all five must be valid.
  const answered = QUESTIONS.some((x) => String(body[x.key] ?? "").trim() !== "");
  let q: Qualification | null = null;
  if (answered) {
    const qualified = validateQualification(body);
    if (!qualified.ok) return { status: 400, json: { error: qualified.error } };
    q = qualified.value;
  }
  const consent = validateConsent(body);
  if (!consent.ok) return { status: 400, json: { error: consent.error } };
  const c = consent.value;

  const attribution = cleanAttribution(body.attribution);
  const source = sourceFor(attribution);
  const fit = prefixFor(q);

  // Which Scorecard name the visitor saw (the A/B test). Anything but one of the two known names is ignored.
  const scName = (Object.values(SCORECARD_NAME_VARIANTS) as string[]).includes(String(body.scorecardName ?? "").trim()) ? String(body.scorecardName).trim() : "";
  const fields: ClientFields = { Status: "mini_requested", Source: source, ...attributionFields(attribution), ...c, ...(q ? qualificationFields(q) : {}), ...(scName ? { ScorecardName: scName } : {}) };
  for (const k of INTAKE_FIELDS) if (v[k]) fields[COLUMN[k] as keyof ClientFields] = v[k] as never;
  const withoutQualification = (): ClientFields => {
    const rest: Record<string, unknown> = { ...fields };
    for (const col of [...QUALIFY_COLUMNS, "ScorecardName"]) delete rest[col];
    return rest as ClientFields;
  };

  const failed = async (why: string): Promise<Outcome> => {
    // No personal details in logs: the founder alert below carries them, by email only.
    console.error("[lead] store failed:", why, JSON.stringify({ fit, source, trade: v.trade, suburb: v.suburb }));
    await notifyFounder(
      `[${fit}] Lead NOT stored: ${v.business} (${v.email})`,
      alertBody(v, q, attribution, c, source, ["A free-check request could not be stored in the CRM. Nothing was queued; contact this person by hand.", `Reason: ${why}`, `Scorecard name: ${scName || "-"}`]),
    );
    return { status: 502, json: { error: STORE_ERROR, queued: false } };
  };

  if (!isConfigured()) return failed("Airtable is not configured");

  try {
    const existing = await findClientByEmail(v.email);
    let leadId: string | undefined;
    let qualificationStored = true;
    if (existing) {
      const last = Date.parse(existing.fields.AuditAt ?? existing.fields.UpdatedAt ?? "");
      const recent = !Number.isNaN(last) && Date.now() - last < 7 * 86_400_000;
      const busy = ["mini_requested", "mini_unsent", "audit_paid", "audit_unsent", "paid_unmatched"].includes(existing.fields.Status ?? "");
      if (recent || busy) return { status: 200, json: { queued: false, reason: "recent_request" } };
      if (!(await updateClient(existing.id, fields))) {
        qualificationStored = false;
        if (!(await updateClient(existing.id, withoutQualification()))) return failed("Airtable rejected the update to the existing lead");
      }
      leadId = existing.fields.LeadId;
    } else {
      const id = newLeadId();
      let rec = await createClient({ ...fields, LeadId: id });
      if (!rec) {
        qualificationStored = false;
        rec = await createClient({ ...withoutQualification(), LeadId: id });
      }
      if (!rec) return failed("Airtable returned no record");
      leadId = rec.fields.LeadId;
    }
    const dispatched = await dispatchDelivery(leadId);
    await notifyFounder(
      `[${fit}] New free check request: ${v.business} (${v.trade}, ${v.suburb})`,
      alertBody(v, q, attribution, c, source, [
        `Lead ${leadId ?? "?"} stored as mini_requested.`,
        `Scorecard name: ${scName || "-"}`,
        ...(qualificationStored ? [] : [`The answers above were NOT stored on the row: Airtable rejected the write with them, so it was stored without them. Create the Leads fields ${QUALIFY_COLUMNS.join(", ")} (see pipeline/research/SETUP.md).`]),
        `Delivery run dispatched: ${dispatched ? "yes" : backend() === "d1" ? "no. This site stores leads in D1: the 3-hourly sweep picks this up only if GitHub Actions also runs with CRM_BACKEND=d1 (a preview database never is)" : "no (the scheduled sweep will pick it up)"}`,
      ]),
    );
    // Token only when the qualify step can be signed (UNSUBSCRIBE_SECRET set) and a lead id exists.
    const qualifyToken = leadId ? createQualifyToken(leadId) : "";
    return { status: 200, json: { queued: true, ...(qualifyToken ? { qualifyToken } : {}) } };
  } catch (err) {
    return failed(String((err as Error)?.message ?? err));
  }
}

const isFormPost = (request: NextRequest) => /application\/x-www-form-urlencoded|multipart\/form-data/i.test(request.headers.get("content-type") ?? "");

/** Where a no-JavaScript form post lands. */
function receivedPath(o: Outcome): string {
  if (o.status === 200) return o.json.queued === false ? "/audit/received?s=recent" : "/audit/received?s=ok";
  return o.status === 400 ? "/audit/received?s=invalid" : "/audit/received?s=error";
}

export async function POST(request: NextRequest) {
  if (isFormPost(request)) {
    let body: Record<string, unknown>;
    try {
      body = Object.fromEntries([...(await request.formData()).entries()].map(([k, val]) => [k, typeof val === "string" ? val : ""]));
    } catch {
      return NextResponse.redirect(new URL("/audit/received?s=invalid", request.url), 303);
    }
    const outcome = await handle(body);
    return NextResponse.redirect(new URL(receivedPath(outcome), request.url), 303);
  }

  let body: Record<string, unknown>;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid request." }, { status: 400 });
  }
  if (!body || typeof body !== "object") return NextResponse.json({ error: "Invalid request." }, { status: 400 });
  const outcome = await handle(body);
  return NextResponse.json(outcome.json, { status: outcome.status });
}
