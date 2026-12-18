import { NextRequest, NextResponse } from "next/server";
import { passkeyLoginOptions, passkeyRegistrationOptions, portalReady, relyingParty, verifyPasskeyLogin, verifyPasskeyRegistration } from "@/lib/portalAuth";
import { clientIp, currentPortal, setPortalCookie } from "@/lib/portalSession";
import { SITE_URL } from "@/lib/site";

export const dynamic = "force-dynamic";

/**
 * Passkey (WebAuthn) endpoints for the client portal. One POST route, an `op` in the JSON body:
 *   register-options / register-verify  (needs a session at the passkey step, or a full one)
 *   login-options / login-verify        (no session: the passkey says who is signing in)
 * Same-origin only: the Origin header must be the site's own, and the body must be JSON, so another site cannot post here.
 * While the portal is off (portalReady() false) every request gets 503 before anything is read or stored.
 */
export async function POST(req: NextRequest) {
  const unavailable = () => NextResponse.json({ error: "The portal is unavailable right now. Try again shortly." }, { status: 503 });
  if (!portalReady()) return unavailable();
  const rp = relyingParty(SITE_URL);
  const origin = req.headers.get("origin");
  if (!origin || !rp.origins.includes(origin) || !(req.headers.get("content-type") ?? "").includes("application/json")) {
    return NextResponse.json({ error: "forbidden" }, { status: 403 });
  }
  let body: Record<string, unknown>;
  try {
    body = (await req.json()) as Record<string, unknown>;
  } catch {
    return NextResponse.json({ error: "bad request" }, { status: 400 });
  }
  try {
    switch (body.op) {
      case "login-options": {
        const r = await passkeyLoginOptions(rp, await clientIp());
        if (!r.ok) return r.code === "locked" ? NextResponse.json({ error: r.error }, { status: 429 }) : unavailable();
        return NextResponse.json({ ref: r.ref, options: r.options });
      }
      case "login-verify": {
        const r = await verifyPasskeyLogin(String(body.ref ?? ""), body.response as never, rp, await clientIp());
        if (!r.ok) return NextResponse.json({ error: r.error }, { status: r.code === "locked" ? 429 : 401 });
        await setPortalCookie(r.token, r.stage);
        return NextResponse.json({ ok: true, next: "/portal" });
      }
      case "register-options": {
        const cur = await currentPortal();
        if (!cur) return NextResponse.json({ error: "Sign in first." }, { status: 401 });
        const r = await passkeyRegistrationOptions(cur, rp);
        return r.ok ? NextResponse.json({ options: r.options }) : NextResponse.json({ error: r.error }, { status: 403 });
      }
      case "register-verify": {
        const cur = await currentPortal();
        if (!cur) return NextResponse.json({ error: "Sign in first." }, { status: 401 });
        const label = typeof body.label === "string" ? body.label : "Passkey";
        const r = await verifyPasskeyRegistration(cur, body.response as never, rp, label);
        if (!r.ok) return NextResponse.json({ error: r.error }, { status: 400 });
        if (r.token) await setPortalCookie(r.token, r.stage);
        return NextResponse.json({ ok: true, next: "/portal" });
      }
      default:
        return NextResponse.json({ error: "bad request" }, { status: 400 });
    }
  } catch {
    return unavailable();
  }
}
