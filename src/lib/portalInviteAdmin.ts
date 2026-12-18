/**
 * The admin side of portal onboarding: what "Invite to portal" on /admin/clients and "Reissue login" / "Reissue and
 * reset two-step and passkeys" on /admin/clients/[id] do. The server actions in src/app/admin/clients/actions.ts call
 * these with isAdminRequest, the same admin cookie check every other client action uses. There are no Next.js imports
 * here, so scripts/portal-test.ts runs them directly, including with a check that says "not signed in".
 *
 * Each returns where to send the browser: /admin/login when the admin check fails (nothing is read or written), otherwise
 * a page with ?ok= or ?error=. The temporary password never reaches the return value: it holds fixed wording plus the
 * client's username (their email) or client code, and the library's own error text.
 */
import { crmReady } from "./clientCrm";
import { inviteByEmail, reissueForClient, type InviteOptions, type InviteResult } from "./portalInvite";

/** The only admin; recorded as the author in ClientActivity, as the other client actions do. */
export const ADMIN_BY = "Basem";
/** The value the reset form's confirmation box must send. Without it, a reset is refused and nothing changes. */
export const RESET_CONFIRM = "reset";
export const ADMIN_LOGIN = "/admin/login";

type AdminCheck = () => Promise<boolean>;

const field = (fd: FormData, name: string): string => {
  const v = fd.get(name);
  return typeof v === "string" ? v.trim() : "";
};
const withMessage = (path: string, key: "ok" | "error", message: string): string => `${path}?${key}=${encodeURIComponent(message.slice(0, 500))}`;
const errorText = (e: unknown): string => (e instanceof Error ? e.message : String(e));
export const clientPage = (code: string): string => `/admin/clients/${encodeURIComponent(code)}`;

function okMessage(r: InviteResult, kind: "invite" | "reissue" | "reset"): string {
  const what = kind === "invite" ? "portal invitation" : kind === "reissue" ? "new portal login" : "new portal login with two-step sign-in and passkeys reset";
  return r.sent
    ? `${what} emailed to ${r.username} (temporary password expires 72 hours after sending)`
    : `dry run, nothing sent: ${what} built for ${r.username} (PORTAL_INVITE_DRYRUN=1)`;
}

/** "Invite to portal": one email address in, client record (if needed), login and invitation email out. */
export async function adminInvite(fd: FormData, isAdmin: AdminCheck, opts: InviteOptions = {}): Promise<string> {
  if (!(await isAdmin())) return ADMIN_LOGIN;
  const back = "/admin/clients";
  try {
    if (!crmReady()) return withMessage(back, "error", "the client CRM needs CRM_BACKEND=d1 and the 0017 migration");
    const r = await inviteByEmail(field(fd, "email"), ADMIN_BY, opts);
    if (!r.ok) return withMessage(back, "error", r.error);
    return withMessage(clientPage(r.clientCode), "ok", okMessage(r, "invite"));
  } catch (e) {
    return withMessage(back, "error", errorText(e));
  }
}

/**
 * "Reissue login" and "Reissue and reset two-step and passkeys". A reset needs the form's confirmation box
 * (confirm=reset); without it nothing changes.
 */
export async function adminReissue(fd: FormData, isAdmin: AdminCheck, opts: InviteOptions = {}): Promise<string> {
  if (!(await isAdmin())) return ADMIN_LOGIN;
  const code = field(fd, "code");
  if (!code) return withMessage("/admin/clients", "error", "client not found");
  const back = clientPage(code);
  const reset = field(fd, "reset") === "1";
  if (reset && field(fd, "confirm") !== RESET_CONFIRM) {
    return withMessage(back, "error", "Nothing changed: tick the box to confirm the reset first. A reset clears the client's authenticator app, recovery codes and passkeys.");
  }
  try {
    if (!crmReady()) return withMessage(back, "error", "the client CRM needs CRM_BACKEND=d1 and the 0017 migration");
    const r = await reissueForClient(code, ADMIN_BY, { ...opts, resetSecurity: reset });
    if (!r.ok) return withMessage(back, "error", r.error);
    return withMessage(back, "ok", okMessage(r, reset ? "reset" : "reissue"));
  } catch (e) {
    return withMessage(back, "error", errorText(e));
  }
}
