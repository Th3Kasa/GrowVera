import { NextRequest, NextResponse } from "next/server";
import { setOutreachEnabled, isOutreachEnabled } from "@/lib/settings";
import { isAdminRequest } from "@/lib/adminGuard";

export const runtime = "nodejs";

/** Flip the autonomous-outreach kill switch. Gated by middleware and checked again here. */
export async function POST(request: NextRequest) {
  if (!(await isAdminRequest())) return NextResponse.json({ error: "unauthorized" }, { status: 401 });
  let body: { enabled?: boolean };
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "invalid request" }, { status: 400 });
  }
  await setOutreachEnabled(!!body.enabled);
  return NextResponse.json({ ok: true, enabled: await isOutreachEnabled() });
}
