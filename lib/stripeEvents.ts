/**
 * Processed Stripe event ids, so a replayed or retried webhook does nothing
 * twice. Stored in the Airtable `StripeEvents` table (EventId, Type, ObjectId,
 * ReceivedAt; see pipeline/research/SETUP.md).
 *
 * Never throws. If the store is missing or Airtable is down, the webhook logs
 * it and carries on: the payment is still recorded and the founder is still
 * alerted. The Leads row checks (payment intent, session id in Notes) are the
 * second line against duplicates.
 */
import { listRecords, createRecords, escapeFormulaValue, isConfigured, AIRTABLE } from "./airtable";

export interface StripeEventRef {
  id: string;
  type: string;
  objectId?: string;
}

/** True only when the store answered and already holds this event id. */
export async function eventProcessed(eventId: string): Promise<boolean> {
  if (!isConfigured()) return false;
  try {
    const recs = await listRecords(AIRTABLE.tables.stripeEvents(), {
      filterByFormula: `{EventId} = '${escapeFormulaValue(eventId)}'`,
      maxRecords: 1,
      fields: ["EventId"],
    });
    return recs.length > 0;
  } catch (err) {
    console.error("[stripe-events] lookup failed; processing the event anyway:", eventId, err);
    return false;
  }
}

/** Store the event id. Returns false (and logs) when it could not be stored. */
export async function recordEventProcessed(event: StripeEventRef): Promise<boolean> {
  if (!isConfigured()) {
    console.warn("[stripe-events] Airtable not configured; event id not stored:", event.id);
    return false;
  }
  try {
    const [rec] = await createRecords(AIRTABLE.tables.stripeEvents(), [
      { EventId: event.id, Type: event.type, ObjectId: event.objectId ?? "", ReceivedAt: new Date().toISOString() },
    ]);
    if (!rec) console.error("[stripe-events] could not store event id (is the StripeEvents table set up?):", event.id);
    return !!rec;
  } catch (err) {
    console.error("[stripe-events] store failed:", event.id, err);
    return false;
  }
}
