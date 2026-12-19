import { NextRequest, NextResponse } from "next/server";
import { getStripe } from "@/lib/stripe";
import { callerIp, findPayable, NO_MATCH, NOT_CONNECTED, parseAmount, parseInvoiceNumber, payInvoiceEnabled, tooManyTries, TOO_MANY } from "@/lib/payInvoice";

export const runtime = "nodejs";

const answer = (status: number, json: Record<string, unknown>) => NextResponse.json(json, { status, headers: { "Cache-Control": "no-store" } });

/**
 * { amount, invoice } -> { clientSecret } for that invoice, or { hostedUrl } when Stripe gives no secret.
 * Every miss gets the same message, so nobody can learn which invoice numbers exist or what they are for.
 */
export async function POST(request: NextRequest) {
  if (!payInvoiceEnabled()) return answer(404, { error: "Not found" });
  let body: Record<string, unknown>;
  try {
    body = (await request.json()) ?? {};
  } catch {
    return answer(400, { error: "Invalid request." });
  }
  const cents = parseAmount(body.amount);
  if (!cents) return answer(400, { error: "Enter the invoice amount in dollars, for example 1250.00." });
  const number = parseInvoiceNumber(body.invoice);
  if (!number) return answer(400, { error: "Enter the invoice number as it appears on your invoice." });

  const stripe = getStripe();
  if (!stripe || !process.env.STRIPE_PUBLISHABLE_KEY) return answer(503, { error: NOT_CONNECTED });
  if (tooManyTries(`lookup:${callerIp(request.headers)}`)) return answer(429, { error: TOO_MANY });
  try {
    const payable = await findPayable(stripe, number, cents);
    return payable ? answer(200, payable) : answer(404, { error: NO_MATCH });
  } catch (err) {
    console.error("[pay-invoice] lookup failed:", err instanceof Error ? err.message : err);
    return answer(502, { error: "We couldn't check your invoice just now. Please try again soon, or use the Pay link in your invoice email." });
  }
}
