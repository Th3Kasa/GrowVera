import { NextRequest, NextResponse } from "next/server";
import { verifySignature } from "@/lib/founding";
import { foundingReady, getClientById, handleBookingEvent } from "@/lib/foundingStore";

export const runtime = "nodejs";

/**
 * Cal.com webhook for one Founding Offer client: POST /api/founding-webhook/<foundingClients id>.
 * Each client has their own Cal.com account and their own WebhookSecret (stored in D1, not a Worker secret).
 *
 * Cal.com setup (client's own account, Settings > Developer > Webhooks):
 *   Subscriber URL  https://www.growvera.com.au/api/founding-webhook/<id>
 *   Triggers        BOOKING_CREATED, BOOKING_CANCELLED, BOOKING_RESCHEDULED
 *   Secret          the client's WebhookSecret (the signature header is X-Cal-Signature-256)
 *   Payload         default
 * Booking questions on the quote-visit event type (slug : type : notes):
 *   suburb       short text, required, the homeowner's suburb
 *   postcode     short text or number, required, 4 digits
 *   address      short text, optional; only used to spot repeats when the client has RepeatHashing on
 *   service      select or short text, optional; the trade, matched against the client's Trade
 *   utm_source, utm_medium, utm_campaign   hidden fields, filled from the ad link (?utm_source=facebook ...)
 *
 * Signed requests only: HMAC-SHA256 (hex) of the raw body, compared in constant time. Unknown client 404,
 * no secret 503, bad signature 401, other events 200 ignored. A repeated delivery of the same booking is
 * a 200 no-op (idempotent on the Cal.com booking uid). Names, emails and phones are never stored. When the
 * count reaches the target the owner gets an internal email; the client gets none.
 */
const EVENTS = { BOOKING_CREATED: "created", BOOKING_RESCHEDULED: "rescheduled", BOOKING_CANCELLED: "cancelled" } as const;

export async function POST(request: NextRequest, ctx: { params: Promise<{ clientId: string }> }) {
  if (!foundingReady()) return NextResponse.json({ error: "founding store not configured" }, { status: 503 });
  const { clientId } = await ctx.params;
  const client = await getClientById(clientId);
  if (!client) return NextResponse.json({ error: "unknown client" }, { status: 404 });
  const secret = client.fields.WebhookSecret;
  if (!secret) return NextResponse.json({ error: "webhook not configured" }, { status: 503 });

  const raw = await request.text();
  if (!verifySignature(raw, request.headers.get("x-cal-signature-256"), secret)) return NextResponse.json({ error: "invalid signature" }, { status: 401 });

  let event: { triggerEvent?: string; payload?: Parameters<typeof handleBookingEvent>[2] };
  try {
    event = JSON.parse(raw);
  } catch {
    return NextResponse.json({ error: "invalid json" }, { status: 400 });
  }
  const kind = EVENTS[event.triggerEvent as keyof typeof EVENTS];
  if (!kind) return NextResponse.json({ ok: true, ignored: event.triggerEvent ?? "unknown" }, { status: 200 });

  const res = await handleBookingEvent(client, kind, event.payload ?? {});
  if (!res.ok) return NextResponse.json({ error: res.error }, { status: res.status });
  return NextResponse.json(res, { status: 200 });
}
