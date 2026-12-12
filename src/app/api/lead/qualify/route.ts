import { NextRequest, NextResponse } from "next/server";
import { isConfigured } from "@/lib/store";
import { getClient, updateClient, type ClientFields } from "@/lib/clients";
import { isAuPhone } from "@/lib/intake";
import { notifyFounder } from "@/lib/notify";
import {
  fitReason,
  fitScore,
  qualificationFields,
  qualificationLines,
  responseTestConsent,
  responseTestMessage,
  scorecardFields,
  scorecardLines,
  validateQualification,
  validateScorecardNumbers,
  type Qualification,
  type ScorecardNumbers,
} from "@/lib/qualify";
import { formatAudWhole, formatInstalls, scorecardLeak } from "@/lib/stakes";
import { normalizeWebsite } from "@/lib/website";
import { verifyQualifyToken } from "@/lib/unsubscribe";

export const runtime = "nodejs";

/**
 * Optional step 2 of the Scorecard form. The browser that just sent a request
 * (POST /api/lead) holds a 24-hour qualify token for that lead. This route
 * checks the token, validates the five answers (src/lib/qualify.ts), the
 * optional website and mobile, and the Scorecard v2 fields: the optional
 * numbers (validateScorecardNumbers) and the response-test tick-box
 * (responseTestConsent). It writes them to the lead with the FitScore, and
 * sends the founder a short alert, subject "[A|B|C] Answers for <business>".
 * The alert also carries the numbers, a "Leak (their numbers)" estimate from
 * src/lib/stakes.ts, and, when the box was ticked, when the labelled response
 * test is due. Nothing here calls the visitor.
 *
 * Store order, so each piece is kept if the one before it is rejected:
 *   1. answers, numbers and consent, with the website and mobile
 *   2. answers and the website and mobile (the numbers and consent are not stored; the alert says so)
 *   3. the website and mobile alone (the answers are not stored; the alert says so)
 * Columns come from migrations/0013_scorecard_v2.sql and the Leads schema.
 *
 * JSON responses:
 *   200 {ok:true, fit}                  answers stored; founder alerted
 *   400 {error}                         invalid answers, numbers, website or mobile
 *   401 {error}                         token missing, bad, or expired
 *   404 {error}                         the lead no longer exists
 *   502 {error}                         CRM store failed
 */
const STORE_ERROR = "We couldn't save your answers just now. Please try again in a little while, or email help@growvera.com.au.";
const BAD_TOKEN = "This link has expired. Please send the request again, or email help@growvera.com.au.";

/** Scorecard v2 columns this route writes (migrations/0013_scorecard_v2.sql). */
const V2_COLUMNS = "ScorecardAnswers, ResponseTestConsent, ResponseTestConsentAt, ResponseTestConsentText, ResponseTestAt";

const sydney = (iso: string) => new Intl.DateTimeFormat("en-AU", { dateStyle: "medium", timeStyle: "short", timeZone: "Australia/Sydney" }).format(new Date(iso));

/** "Leak (their numbers)": arithmetic on what they typed, with "-" where a figure cannot be worked out. */
function leakLines(n: ScorecardNumbers): string[] {
  const leak = scorecardLeak(n);
  return [
    "Leak (their numbers):",
    `  Cost per job won: ${leak.costPerJobWon == null ? "-" : formatAudWhole(leak.costPerJobWon)}`,
    `  Leads that did not become a job: ${leak.unwonLeads == null ? "-" : formatInstalls(leak.unwonLeads)}`,
    `  Spend on those leads: ${leak.unwonSpend == null ? "-" : formatAudWhole(leak.unwonSpend)}`,
    `  Job value at stake: ${leak.jobValueAtStake == null ? "-" : formatAudWhole(leak.jobValueAtStake)}`,
  ];
}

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

  const numbers = validateScorecardNumbers(body);
  if (!numbers.ok) return NextResponse.json({ error: numbers.error }, { status: 400 });
  const nums: ScorecardNumbers = numbers.value;
  const hasNumbers = Object.keys(nums).length > 0;
  const consent = responseTestConsent(body);

  const rawWebsite = String(body.website ?? "").trim().slice(0, 300);
  const website = rawWebsite ? normalizeWebsite(rawWebsite) : null;
  if (rawWebsite && !website) return NextResponse.json({ error: "Please add a valid website address, or leave it blank." }, { status: 400 });
  const rawPhone = String(body.phone ?? "").trim().slice(0, 40);
  if (rawPhone && !isAuPhone(rawPhone)) return NextResponse.json({ error: "Please add a valid Australian phone number, or leave it blank." }, { status: 400 });

  const fit = fitScore(q);
  const extra: ClientFields = { ...(website ? { Website: website } : {}), ...(rawPhone ? { Phone: rawPhone } : {}) };
  const v2: ClientFields = { ...(hasNumbers ? scorecardFields(nums) : {}), ...(consent ?? {}) };
  const hasV2 = Object.keys(v2).length > 0;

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

  // See the store order in the header: each step keeps what the one before could not store.
  let answersStored = true;
  let v2Stored = true;
  let saved = await updateClient(row.id, { ...qualificationFields(q), ...v2, ...extra });
  if (!saved) {
    v2Stored = false;
    saved = await updateClient(row.id, { ...qualificationFields(q), ...extra });
  }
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
      ...(hasNumbers ? ["", "Numbers", ...scorecardLines(nums).map((l) => `  ${l}`), "", ...leakLines(nums)] : []),
      ...(consent
        ? [
            "",
            `Response test: consented at ${consent.ResponseTestConsentAt}; send the labelled test enquiry through their website form at ${sydney(consent.ResponseTestAt)} (Sydney time). Message: "${responseTestMessage(consent.ResponseTestConsentAt)}". Record the reply time in ResponseTestMinutes. Never call.`,
          ]
        : []),
      "",
      ...(answersStored ? [] : [`The answers were NOT stored on the row: Airtable rejected the write. Create the Leads qualification fields (see pipeline/research/SETUP.md). Website and mobile were stored.`]),
      ...(hasV2 && !v2Stored ? [`The numbers and response-test consent were NOT stored on the row: Airtable rejected the write. Create the Leads fields ${V2_COLUMNS} (migrations/0013_scorecard_v2.sql). Everything they gave is in this email.`] : []),
      `Lead ${row.fields.LeadId ?? "?"}`,
      `Business: ${business}`,
      `Website: ${website || row.fields.Website || "-"}`,
      `Mobile: ${rawPhone || row.fields.Phone || "-"}`,
      `Email: ${row.fields.Email || "-"}`,
    ].join("\n"),
  );
  return NextResponse.json({ ok: true, fit });
}
