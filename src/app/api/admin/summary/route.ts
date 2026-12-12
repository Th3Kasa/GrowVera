import { NextResponse } from "next/server";
import { getSummary } from "@/lib/dashboard";
import { isAdminRequest } from "@/lib/adminGuard";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

/** Business summary for the dashboard. Gated by middleware and checked again here. */
export async function GET() {
  if (!(await isAdminRequest())) return NextResponse.json({ error: "unauthorized" }, { status: 401 });
  const summary = await getSummary();
  return NextResponse.json(summary);
}
