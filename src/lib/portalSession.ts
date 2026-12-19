/**
 * Cookie side of the client portal session (the logic is in src/lib/portalAuth.ts). The cookie holds a random token; only
 * its SHA-256 is stored. httpOnly, SameSite=Lax, Secure in production, and limited to /portal and /api/portal.
 */
import { cookies, headers } from "next/headers";
import { redirect } from "next/navigation";
import { PENDING_MINUTES, SESSION_HOURS, getSession, pathForStage, type Current, type SessionStage } from "./portalAuth";

export const PORTAL_COOKIE = "gv_portal";

export async function setPortalCookie(token: string, stage: SessionStage): Promise<void> {
  const store = await cookies();
  store.set(PORTAL_COOKIE, token, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: (stage === "full" ? SESSION_HOURS * 60 : PENDING_MINUTES) * 60,
  });
}

export async function clearPortalCookie(): Promise<void> {
  (await cookies()).delete(PORTAL_COOKIE);
}

/** The signed-in session for this request, or null. */
export async function currentPortal(): Promise<Current | null> {
  const store = await cookies();
  try {
    return await getSession(store.get(PORTAL_COOKIE)?.value);
  } catch {
    return null;
  }
}

/** For a page that belongs to one stage: no session goes to sign-in, a session at another stage goes where it must be. */
export async function requireStage(stage: SessionStage): Promise<Current> {
  const cur = await currentPortal();
  if (!cur) redirect("/portal/login");
  if (cur.session.fields.Stage !== stage) redirect(pathForStage(cur.session.fields.Stage));
  return cur;
}

/** The caller's address, for rate limiting (Cloudflare sets cf-connecting-ip). */
export async function clientIp(): Promise<string> {
  const h = await headers();
  return h.get("cf-connecting-ip") || (h.get("x-forwarded-for") ?? "").split(",")[0].trim() || "unknown";
}
