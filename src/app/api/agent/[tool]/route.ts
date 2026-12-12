import { NextRequest, NextResponse } from "next/server";
import { roleFromRequest } from "@/lib/agentAuth";
import { runTool, TOOLS } from "@/lib/agentTools";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

/**
 * Agent tool API for Grokbot (or any agent with HTTP/function calling).
 *   POST /api/agent/<tool>   Authorization: Bearer <AGENT_TOKEN_ROLE>   JSON body = args
 *   GET  /api/agent/tools    list the tools this token's role may call
 * Rules, caps and logging live in src/lib/agentTools.ts. Spec: /agent-openapi.json.
 */
export async function POST(request: NextRequest, { params }: { params: Promise<{ tool: string }> }) {
  const role = roleFromRequest(request.headers.get("authorization"));
  if (!role) return NextResponse.json({ error: "unauthorized" }, { status: 401 });
  const { tool } = await params;
  let args: Record<string, unknown> = {};
  try {
    const text = await request.text();
    args = text ? (JSON.parse(text) as Record<string, unknown>) : {};
  } catch {
    return NextResponse.json({ error: "body must be JSON" }, { status: 400 });
  }
  const res = await runTool(tool, role, args);
  return NextResponse.json(res.body, { status: res.status });
}

export async function GET(request: NextRequest, { params }: { params: Promise<{ tool: string }> }) {
  const role = roleFromRequest(request.headers.get("authorization"));
  if (!role) return NextResponse.json({ error: "unauthorized" }, { status: 401 });
  const { tool } = await params;
  if (tool !== "tools") return NextResponse.json({ error: "use POST" }, { status: 405 });
  const mine = Object.entries(TOOLS)
    .filter(([, t]) => t.roles === "all" || t.roles.includes(role))
    .map(([name, t]) => ({ name, dailyCap: t.dailyCap ?? null, readOnly: !!t.readOnly }));
  return NextResponse.json({ role, tools: mine });
}
