import { NextRequest, NextResponse } from "next/server";
import { sendEmail } from "@/lib/notify";
import { callerIp, formatAud, parseInstalmentRequest, payInvoiceEnabled, tooManyTries, TOO_MANY } from "@/lib/payInvoice";

export const runtime = "nodejs";

/** Emails the request to GrowVera. It takes no payment, agrees no terms and sends the client nothing. */
export async function POST(request: NextRequest) {
  if (!payInvoiceEnabled()) return NextResponse.json({ error: "Not found" }, { status: 404 });
  let body: Record<string, unknown>;
  try {
    body = (await request.json()) ?? {};
  } catch {
    return NextResponse.json({ error: "Invalid request." }, { status: 400 });
  }
  if (String(body.company_url ?? "").trim()) return NextResponse.json({ sent: true }); // honeypot
  const parsed = parseInstalmentRequest(body);
  if (!parsed.ok) return NextResponse.json({ error: parsed.error }, { status: 400 });
  if (tooManyTries(`instalments:${callerIp(request.headers)}`)) return NextResponse.json({ error: TOO_MANY }, { status: 429 });

  const r = parsed.value;
  const sent = await sendEmail(
    process.env.NOTIFY_TO || "help@growvera.com.au",
    `Instalment request: invoice ${r.number}`,
    [
      "Someone asked on the website to pay an invoice in instalments. Nothing has been charged or agreed.",
      "The details below are as typed. Check them against Stripe before replying.",
      "",
      `Invoice number: ${r.number}`,
      `Invoice amount: ${formatAud(r.cents)}`,
      `Months they'd like: ${r.months}`,
      `Extra up front: ${r.upfront}`,
      `Name: ${r.name}`,
      `Email: ${r.email}`,
    ].join("\n"),
    { replyTo: r.email },
  );
  if (!sent) return NextResponse.json({ error: "Your request didn't send. Please email help@growvera.com.au with your invoice number." }, { status: 502 });
  return NextResponse.json({ sent: true });
}
