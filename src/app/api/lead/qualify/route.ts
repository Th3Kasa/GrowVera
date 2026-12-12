import { NextRequest, NextResponse } from "next/server";
import { isConfigured } from "@/lib/store";
import { getClient, updateClient, type ClientFields } from "@/lib/clients";
import { isAuPhone } from "@/lib/intake";
import { notifyFounder } from "@/lib/notify";
import { fitReason, fitScore, qualificationFields, qualificationLines, validateQualification, type Qualification } from "@/lib/qualify";
import { normalizeWebsite } from "@/lib/website";
import { verifyQualifyToken } from "@/lib/unsubscribe";

export const runtime = "nodejs";

/**
 * Optional step 2 of the Scorecard form. The browser that just sent a request
 * (POST /api/lead) holds a 24-hour qualify token for that lead. This route
 * checks the token, validates the five answers (src/lib/qualify.ts) and the
 * optional website and mobile, writes them to the lead with the FitScore, and
 * sends the founder a short alert, subject "[A|B|C] Answers for <business>".
 *
 * If Airtable rejects the qualification columns, the website and mobile are
 * still stored, and the alert says the answers were not stored.
 *
 * JSON responses:
 *   200 {ok:true, fit}                  answers stored; founder alerted
 *   400 {error}                         invalid answers, website or mobile
 *   401 {error}                         token missing, bad, or expired
 *   404 {error}                         the lead no longer exists
 *   502 {error}                         CRM store failed
 */
const STORE_ERROR = "We couldn't save your answers just now. Please try again in a little while, or email help@growvera.com.au.";
const BAD_TOKEN = "This link has expired. Please send the request again, or email help@growvera.com.au.";

export async function POST(request: NextRequest) {
  let body: Record<string, unknown>;
  try {
    body = (await request.json()) as Record<string, unknown>;
  } catch {
    return NextResponse.json({ error: "Invalid request." }, { status: 400 });
  }
  if (!body || typeof body !== "object") return NextResponse.json({ error: "Invalid request." }, { status: 400 });

  const token = verifyQualifyToken(body.token);
  if (!token.ok) {
    if (token.reason === "not_configured") console.error("[lead/qualify] UNSUBSCRIBE_SECRET is not set; cannot verify qualify tokens");
    return NextResponse.json({ error: BAD_TOKEN }, { status: 401 });
  }

  const qualified = validateQualification(body);
  if (!qualified.ok) return NextResponse.json({ error: qualified.error }, { status: 400 });
  const q: Qualification = qualified.value;

  const rawWebsite = String(body.website ?? "").trim().slice(0, 300);
  const website = rawWebsite ? normalizeWebsite(rawWebsite) : null;
  if (rawWebsite && !website) return NextResponse.json({ error: "Please add a valid website address, or leave it blank." }, { status: 400 });
  const rawPhone = String(body.phone ?? "").trim().slice(0, 40);
  if (rawPhone && !isAuPhone(rawPhone)) return NextResponse.json({ error: "Please add a valid Australian phone number, or leave it blank." }, { status: 400 });

  const fit = fitScore(q);
  const extra: ClientFields = { ...(website ? { Website: website } : {}), ...(rawPhone ? { Phone: rawPhone } : {}) };

  if (!isConfigured()) {
    console.error("[lead/qualify] store failed: Airtable is not configured");
    return NextResponse.json({ error: STORE_ERROR }, { status: 502 });
  }

  let row;
  try {
    row = await getClient(token.leadId);
  } catch {
    row = null;
  }
  if (!row) return NextResponse.json({ error: "We couldn't find your request. Please send it again, or email help@growvera.com.au." }, { status: 404 });

  // Answers, FitScore and contact details together; if Airtable rejects the answer columns, store the contact details alone and say so.
  let answersStored = true;
  let saved = await updateClient(row.id, { ...qualificationFields(q), ...extra });
  if (!saved) {
    answersStored = false;
    saved = await updateClient(row.id, { ...extra });
  }
  if (!saved) {
    console.error("[lead/qualify] store failed: Airtable rejected the update", JSON.stringify({ fit }));
    return NextResponse.json({ error: STORE_ERROR }, { status: 502 });
  }

  const business = row.fields.Business || "the business";
  await notifyFounder(
    `[${fit}] Answers for ${business}`,
    [
      `Fit: ${fit} (${fitReason(q)})`,
      ...qualificationLines(q).map((l) => `  ${l}`),
      "",
      ...(answersStored ? [] : [`The answers were NOT stored on the row: Airtable rejected the write. Create the Leads qualification fields (see pipeline/research/SETUP.md). Website and mobile were stored.`]),
      `Lead ${row.fields.LeadId ?? "?"}`,
      `Business: ${business}`,
      `Website: ${website || row.fields.Website || "-"}`,
      `Mobile: ${rawPhone || row.fields.Phone || "-"}`,
      `Email: ${row.fields.Email || "-"}`,
    ].join("\n"),
  );
  return NextResponse.json({ ok: true, fit });
}
