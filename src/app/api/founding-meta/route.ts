import { NextRequest, NextResponse } from "next/server";
import { instantReply } from "@/lib/foundingReply";
import { foundingReady, getClientByPageId, recordLead } from "@/lib/foundingStore";
import { parseLeadgenChanges, verifyChallenge, verifyMetaSignature } from "@/lib/metaLeads";

export const runtime = "nodejs";

/**
 * Meta lead webhook for every Founding Offer client: one callback URL per Meta app, so this route is not per client.
 *
 *   GET   subscription handshake: answers hub.challenge when hub.verify_token equals META_VERIFY_TOKEN, else 403
 *   POST  X-Hub-Signature-256 (HMAC-SHA256 of the raw body, keyed META_APP_SECRET) is checked first; 401 on a bad one
 *
 * Each leadgen change is mapped by page_id to a FoundingClients row (PageId) and stored in FoundingLeads as
 * leadgen_id, page_id and timestamps only, idempotent on LeadgenId. Then, when FOUNDING_INSTANT_REPLY=1, the
 * instant reply goes out (src/lib/foundingReply.ts). An unknown page is a 200 and a log line with no personal data.
 * 200 means "stored": a store failure answers 500 so Meta retries; a reply failure is logged and not retried here.
 * No name, email, phone or address is read from the webhook (it carries none) or stored.
 */
export async function GET(request: NextRequest) {
  const challenge = verifyChallenge(request.nextUrl.searchParams);
  if (challenge === null) return new NextResponse("forbidden", { status: 403 });
  return new NextResponse(challenge, { status: 200, headers: { "content-type": "text/plain" } });
}

export async function POST(request: NextRequest) {
  const secret = process.env.META_APP_SECRET;
  if (!secret) return NextResponse.json({ error: "meta webhook not configured" }, { status: 503 });
  const raw = await request.text();
  if (!verifyMetaSignature(raw, request.headers.get("x-hub-signature-256"), secret)) return NextResponse.json({ error: "invalid signature" }, { status: 401 });
  if (!foundingReady()) return NextResponse.json({ error: "founding store not configured" }, { status: 503 });

  let body: unknown;
  try {
    body = JSON.parse(raw);
  } catch {
    return NextResponse.json({ error: "invalid json" }, { status: 400 });
  }

  const now = new Date();
  const result = { leads: 0, duplicates: 0, unknownPage: 0, replied: 0 };
  for (const change of parseLeadgenChanges(body, now)) {
    const client = await getClientByPageId(change.pageId);
    if (!client) {
      result.unknownPage++;
      console.log(`[founding-meta] ignored a lead for an unknown page (page=${change.pageId})`);
      continue;
    }
    const stored = await recordLead(client, { leadgenId: change.leadgenId, pageId: change.pageId, receivedAt: change.createdAt || now.toISOString() });
    if (!stored) return NextResponse.json({ error: "could not store the lead" }, { status: 500 });
    if (stored.created) result.leads++;
    else result.duplicates++;
    try {
      if ((await instantReply(client, stored.lead, now)) === "sent") result.replied++;
    } catch (err) {
      console.error(`[founding-meta] reply error: ${(err as Error).name}`);
    }
  }
  return NextResponse.json({ ok: true, ...result }, { status: 200 });
}
