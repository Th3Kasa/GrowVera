/**
 * Unsubscribe endpoint for marketing email (Spam Act 2003; see src/lib/unsubscribe.ts).
 *
 *   GET  /api/unsubscribe?t=TOKEN  → 303 to the /unsubscribe confirmation page.
 *        Never unsubscribes: link scanners and mail prefetchers follow GETs.
 *   POST /api/unsubscribe?t=TOKEN  with body "List-Unsubscribe=One-Click"
 *        (RFC 8058 one-click, sent by the mail client) → 200 text.
 *   POST /api/unsubscribe          form from the confirmation page (field t)
 *        → 303 to /unsubscribe?status=done&r=RECEIPT (src/lib/unsubscribe.ts), so
 *        the page shows "unsubscribed" only after this handler recorded it.
 *
 * A valid token adds the address to Suppression once (a replay adds nothing)
 * and alerts the founder. If the row cannot be written, the founder alert asks
 * for it to be added by hand; only when neither works does it answer 503, so
 * the client can retry. Forged, tampered, malformed or wrong-secret tokens get
 * 400. No cookies, no tracking, nothing logged but the outcome.
 */
import { NextRequest, NextResponse } from "next/server";
import { TABLES, createRecords } from "@/lib/store";
import { isSuppressed } from "@/lib/clientMail";
import { notifyFounder } from "@/lib/notify";
import { createUnsubscribeReceipt, maskEmail, verifyUnsubscribeToken } from "@/lib/unsubscribe";

export const dynamic = "force-dynamic";

const NO_STORE = { "Cache-Control": "no-store", "X-Robots-Tag": "noindex" };

function redirect(request: NextRequest, search: string): NextResponse {
  const url = new URL(`/unsubscribe${search}`, request.nextUrl.origin);
  return NextResponse.redirect(url, { status: 303, headers: NO_STORE });
}

function plain(status: number, text: string): NextResponse {
  return new NextResponse(text, { status, headers: { ...NO_STORE, "Content-Type": "text/plain; charset=utf-8" } });
}

export async function GET(request: NextRequest) {
  const t = request.nextUrl.searchParams.get("t");
  return redirect(request, t ? `?t=${encodeURIComponent(t)}` : "");
}

/** Records the address in Suppression once. Returns what happened. */
async function suppress(email: string): Promise<"new" | "already" | "alerted" | "failed"> {
  // A failed read must never lose an opt-out: write the row anyway (a duplicate row is harmless).
  const already = await isSuppressed(email).catch(() => false);
  if (already) return "already";
  // A write that throws (a network error, a store outage) counts as not stored, so the founder alert below still runs.
  const created = await createRecords(TABLES.suppression(), [{ Email: email }]).catch(() => []);
  const stored = created.length === 1;
  const when = new Date().toISOString();
  const alerted = stored
    ? await notifyFounder(`Unsubscribed: ${email}`, `${email} used the unsubscribe link at ${when}.\nAdded to the Suppression table. sendClientEmail now refuses marketing and agent-written email to this address.`)
    : await notifyFounder(
        `Unsubscribe NOT recorded: add ${email} to Suppression by hand`,
        `${email} used the unsubscribe link at ${when}, but the Suppression row could not be written (Airtable unset or the write failed).\nAdd it to the Suppression table by hand within 2 business days (Spam Act 2003; we promise 2).`,
      );
  if (stored) return "new";
  return alerted ? "alerted" : "failed";
}

async function tokenFrom(request: NextRequest): Promise<{ token: string | null; oneClick: boolean }> {
  let token = request.nextUrl.searchParams.get("t");
  let oneClick = false;
  const type = request.headers.get("content-type") ?? "";
  if (type.includes("application/x-www-form-urlencoded") || type.includes("multipart/form-data")) {
    try {
      const form = await request.formData();
      const field = form.get("t");
      if (typeof field === "string" && field) token = field;
      oneClick = form.get("List-Unsubscribe") === "One-Click";
    } catch {
      // Unreadable body: fall back to the query token.
    }
  }
  return { token, oneClick };
}

export async function POST(request: NextRequest) {
  const { token, oneClick } = await tokenFrom(request);
  const check = verifyUnsubscribeToken(token);
  const fromPage = !oneClick;

  if (!check.ok) {
    if (check.reason === "not_configured") {
      console.error("[unsubscribe] UNSUBSCRIBE_SECRET is not set; cannot verify unsubscribe links");
      return plain(503, "Unsubscribe is not available right now. Reply STOP to the email, or write to help@growvera.com.au, and we will remove you.");
    }
    console.warn(`[unsubscribe] rejected token (${check.reason})`);
    return fromPage ? redirectInvalid(request) : plain(400, "This unsubscribe link is not valid. Reply STOP to the email, or write to help@growvera.com.au, and we will remove you.");
  }

  const outcome = await suppress(check.email);
  console.log(`[unsubscribe] ${maskEmail(check.email)}: ${outcome}`);
  if (outcome === "failed") return plain(503, "We could not record that just now. Please try again, reply STOP to the email, or write to help@growvera.com.au.");
  // The receipt ("You're unsubscribed") only when the address is really on the list. If only the founder was
  // alerted to add it by hand, say what is true: the request is in, and removal follows within 2 business days.
  if (outcome === "alerted") {
    return fromPage ? redirect(request, "?status=recorded") : plain(200, "We have your request and will remove you within 2 business days, so GrowVera stops sending you marketing email.");
  }
  return fromPage
    ? redirect(request, `?status=done&r=${encodeURIComponent(createUnsubscribeReceipt(check.email))}`)
    : plain(200, "You are unsubscribed from GrowVera marketing email.");
}

/** 400 for a bad token from the confirmation form, with a link to the page that explains it. */
function redirectInvalid(request: NextRequest): NextResponse {
  const page = new URL("/unsubscribe?status=invalid", request.nextUrl.origin).toString();
  return new NextResponse(
    `<!doctype html><html lang="en-AU"><head><meta charset="utf-8"><meta name="robots" content="noindex"><title>Unsubscribe link not valid</title></head><body><p>This unsubscribe link is not valid. <a href="${page}">Read what to do instead</a>.</p></body></html>`,
    { status: 400, headers: { ...NO_STORE, "Content-Type": "text/html; charset=utf-8" } },
  );
}
