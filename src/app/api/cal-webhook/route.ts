import { NextRequest, NextResponse } from "next/server";
import crypto from "node:crypto";
import { findLeadForBooking, recordBooking, sydneyTime, type BookingChange } from "@/lib/leads";
import { notifyFounder } from "@/lib/notify";

export const runtime = "nodejs";

/**
 * Cal.com webhook for calls booked with Basem.
 *
 * BOOKING_CREATED, BOOKING_RESCHEDULED and BOOKING_CANCELLED are matched to a
 * lead (booking metadata leadId, else attendee email) and recorded in
 * BookedAt / CallAt / Notes by src/lib/leads.ts recordBooking(). Status is never
 * changed, so a lead whose free check is still queued is still delivered.
 * Basem gets one email per event, matched or not. Other events get 200.
 *
 * Signed requests only: Cal.com signs the raw body with HMAC-SHA256 (hex) in
 * x-cal-signature-256. Without CAL_WEBHOOK_SECRET the endpoint answers 503,
 * and a missing or wrong signature gets 401. In Cal.com set the subscriber
 * URL to https://www.growvera.com.au/api/cal-webhook and the same secret.
 */
function verifySignature(raw: string, signature: string | null, secret: string): boolean {
  if (!signature) return false;
  const digest = crypto.createHmac("sha256", secret).update(raw).digest("hex");
  const a = Buffer.from(digest);
  const b = Buffer.from(signature.trim().toLowerCase());
  return a.length === b.length && crypto.timingSafeEqual(a, b);
}

const EVENTS = {
  BOOKING_CREATED: "created",
  BOOKING_RESCHEDULED: "rescheduled",
  BOOKING_CANCELLED: "cancelled",
} as const;

type Payload = {
  startTime?: unknown;
  metadata?: Record<string, unknown>;
  attendees?: Array<{ email?: string; name?: string; phoneNumber?: string }>;
  responses?: Record<string, { value?: unknown } | undefined>;
  cancellationReason?: unknown;
};

const str = (v: unknown) => (typeof v === "string" && v.trim() ? v.trim() : undefined);

export async function POST(request: NextRequest) {
  const secret = process.env.CAL_WEBHOOK_SECRET;
  if (!secret) {
    console.error("[cal-webhook] CAL_WEBHOOK_SECRET is not set; refusing unsigned webhooks.");
    return NextResponse.json({ error: "webhook not configured" }, { status: 503 });
  }

  const raw = await request.text();
  if (!verifySignature(raw, request.headers.get("x-cal-signature-256"), secret)) {
    return NextResponse.json({ error: "invalid signature" }, { status: 401 });
  }

  let event: { triggerEvent?: string; payload?: Payload };
  try {
    event = JSON.parse(raw);
  } catch {
    return NextResponse.json({ error: "invalid json" }, { status: 400 });
  }

  const kind = EVENTS[event.triggerEvent as keyof typeof EVENTS];
  if (!kind) return NextResponse.json({ ok: true, ignored: event.triggerEvent ?? "unknown" }, { status: 200 });

  const payload = event.payload ?? {};
  const leadId = str(payload.metadata?.leadId);
  const attendee = payload.attendees?.[0] ?? {};
  const email = str(attendee.email);
  const name = str(attendee.name) ?? "Someone";
  const phone = str(attendee.phoneNumber) ?? str(payload.responses?.attendeePhoneNumber?.value);
  const startTime = str(payload.startTime);

  const change: BookingChange =
    kind === "cancelled" ? { kind, reason: str(payload.cancellationReason) } : { kind, callAt: startTime };

  const lead = await findLeadForBooking(leadId, email);
  const stored = lead ? await recordBooking(lead, change) : false;

  const when = sydneyTime(startTime);
  const subject =
    kind === "created" ? `📞 Call booked: ${lead?.business ?? name}, ${when}`
    : kind === "rescheduled" ? `📞 Call moved: ${lead?.business ?? name}, now ${when}`
    : `📞 Call cancelled: ${lead?.business ?? name}`;
  const lines = [
    kind === "cancelled"
      ? `${name} (${email ?? "no email"}) cancelled their call${change.kind === "cancelled" && change.reason ? `: "${change.reason}"` : "."}`
      : `${name} (${email ?? "no email"}) ${kind === "created" ? "booked" : "moved"} a call for ${when} Sydney time.`,
    phone ? `Mobile: ${phone}` : "",
    lead
      ? `Lead: ${lead.business}${lead.category ? `, ${lead.category}` : ""}${lead.region ? `, ${lead.region}` : ""} (status ${lead.status ?? "unknown"}).`
      : "No matching lead in Airtable (they booked without using the site form, or with a different email).",
    lead && !stored ? "⚠ Airtable refused the booking update. Check the BookedAt and CallAt fields on the Leads table." : "",
  ].filter(Boolean);
  await notifyFounder(subject, lines.join("\n"));

  return NextResponse.json({ ok: true, event: kind, matched: !!lead, stored }, { status: 200 });
}
