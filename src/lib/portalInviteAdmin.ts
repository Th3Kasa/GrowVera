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
import { addNote, crmReady, getClient } from "./clientCrm";
import { DISABLE_SIGN_OUT_UNCONFIRMED, disableUser, findUserByClient, portalReady } from "./portalAuth";
import { inviteByEmail, reissueForClient, type InviteOptions, type InviteResult } from "./portalInvite";

/** The only admin; recorded as the author in ClientActivity, as the other client actions do. */
export const ADMIN_BY = "Basem";
/** The value the reset form's confirmation box must send. Without it, a reset is refused and nothing changes. */
export const RESET_CONFIRM = "reset";
/** The value the "Switch off portal login" form's confirmation box must send. Without it nothing changes. */
export const DISABLE_CONFIRM = "switch-off";
export const ADMIN_LOGIN = "/admin/login";

/** Client statuses where a working portal login is probably a mistake: the client page says so. */
export const ENDED_STATUSES = ["churned", "lost"] as const;
/** The warning shown on the client page when an ended client can still sign in, or null. */
export function portalAccessWarning(clientStatus: string | undefined, loginStatus: string | undefined): string | null {
  if (loginStatus !== "active" || !(ENDED_STATUSES as readonly string[]).includes(clientStatus ?? "")) return null;
  return `This client is marked ${clientStatus}, but their portal login still works. Switch it off below if they should no longer see the portal.`;
}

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
    : `dry run, nothing sent: ${what} built for ${r.username}`;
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

/**
 * "Switch off portal login": the client can no longer sign in, and every open session ends. Needs the confirmation box
 * (confirm=switch-off). Sends nothing to the client, so it works whatever PORTAL_INVITE_SEND says. A failed write or an
 * unconfirmed sign-out is reported to the admin, never shown as done. Reissue switches the login back on.
 */
export async function adminDisable(fd: FormData, isAdmin: AdminCheck, now = new Date()): Promise<string> {
  if (!(await isAdmin())) return ADMIN_LOGIN;
  const code = field(fd, "code");
  if (!code) return withMessage("/admin/clients", "error", "client not found");
  const back = clientPage(code);
  if (field(fd, "confirm") !== DISABLE_CONFIRM) {
    return withMessage(back, "error", "Nothing changed: tick the box to confirm switching the portal login off first.");
  }
  try {
    if (!crmReady()) return withMessage(back, "error", "the client CRM needs CRM_BACKEND=d1 and the 0017 migration");
    if (!portalReady()) return withMessage(back, "error", "the client portal is not switched on");
    const client = await getClient(code);
    if (!client) return withMessage(back, "error", "client not found");
    const user = await findUserByClient(client.id);
    if (!user) return withMessage(back, "error", "this client has no portal login");
    const r = await disableUser(user, now);
    if (!r.ok && r.error !== DISABLE_SIGN_OUT_UNCONFIRMED) return withMessage(back, "error", r.error);
    // The login is off in both remaining cases, so it goes in the activity trail.
    const noted = await addNote(client, "note", "Portal login switched off: the client can no longer sign in", ADMIN_BY, now);
    const noteProblem = noted.ok ? "" : " The activity note could not be saved.";
    if (!r.ok) return withMessage(back, "error", r.error + noteProblem);
    return withMessage(back, "ok", `portal login switched off for ${user.fields.Username}: they can no longer sign in, and any open session has ended.${noteProblem}`);
  } catch (e) {
    return withMessage(back, "error", errorText(e));
  }
}
