/**
 * Client onboarding by one email address (src/app/admin/clients). Given the client's email it:
 *   (a) makes the client record if there is none (business details can be filled in later),
 *   (b) makes the portal login: username = the email, a single-use temporary password that expires after 72 hours,
 *   (c) emails the client the login details and the PDF guide, through the site's existing mail path (src/lib/notify.ts).
 *
 * The PDF is attached from src/lib/portalGuidePdf.ts (generated from public/guides/growvera-client-guide.pdf by
 * scripts/generate-portal-guide.ts), so it is part of the code bundle in the Next build and the Worker build alike: no
 * file read and no fetch of the live site at runtime. If it cannot be loaded, nothing is created or changed and no email
 * is sent: the admin sees an error instead of a client getting an invitation without its guide.
 *
 * The temporary password exists only here, in memory, and in that one email: it is never logged, never put in the
 * activity trail and never shown on an admin page. If the email cannot be sent, the login stays and the admin uses
 * "Reissue" to try again.
 *
 * Sending is OFF unless PORTAL_INVITE_SEND is exactly "on". Unset, empty, misspelt or any other value means off, and
 * then invite and reissue both stop before they read or write anything: no client record, no login, and no replaced
 * password the client was never told about. Basem reviews client messages before anyone switches it on.
 *
 * The wording of the email lives in renderInviteEmail below; the wording of the PDF lives in ops/portal-guide/guide.md.
 */
import { addNote, createClient, crmReady, getClient, listClients, type ClientRec, type Err } from "./clientCrm";
import { sendEmail } from "./notify";
import { createPortalUser, findUserByClient, portalReady, reissueLogin, type Issued, type PortalUser } from "./portalAuth";
import { GUIDE_PDF_BASE64, GUIDE_PDF_BYTES } from "./portalGuidePdf";
import { SITE, SITE_URL } from "./site";

export const GUIDE_PATH = "/guides/growvera-client-guide.pdf";
export const GUIDE_FILENAME = "GrowVera-client-portal-guide.pdf";

export interface InviteEmail {
  subject: string;
  text: string;
}

const sydney = (iso: string): string => new Intl.DateTimeFormat("en-AU", { timeZone: "Australia/Sydney", dateStyle: "full", timeStyle: "short" }).format(new Date(iso));

/** The invitation. A service message about an account the client asked for: no marketing, no price, no promise. */
export function renderInviteEmail(i: { username: string; tempPassword: string; expiresAt: string; reissued?: boolean }): InviteEmail {
  const lines = [
    "Hi,",
    "",
    i.reissued ? "Here is a new login for your GrowVera client portal. Any earlier login details no longer work." : "Your GrowVera client portal is ready. It shows the services we are delivering for you and where each one is up to.",
    "",
    `Sign in here: ${SITE_URL}/portal/login`,
    `Username: ${i.username}`,
    `Temporary password: ${i.tempPassword}`,
    "",
    `This temporary password works once, and stops working at ${sydney(i.expiresAt)} (Sydney time), 72 hours after this email was sent.`,
    "",
    "When you sign in, the portal walks you through three quick steps:",
    "  1. Choose your own password.",
    "  2. Set up two-step sign-in with an authenticator app on your phone. You will be given 10 recovery codes: save them, they are shown only once.",
    "  3. Add a passkey, so next time you can sign in with your fingerprint, face or screen lock (optional, and we recommend it).",
    "",
    `The attached PDF guide shows each step. You can also download it at ${SITE_URL}${GUIDE_PATH}`,
    "",
    "GrowVera will never ask you for your password, a 6-digit code or a recovery code. If you were not expecting this email, do not sign in: reply to let us know.",
    "",
    `Need a hand? Reply to this email, write to ${SITE.email} or call ${SITE.phone}.`,
    "",
    "GrowVera",
    `${SITE_URL}`,
  ];
  return { subject: i.reissued ? "Your new GrowVera client portal login" : "Your GrowVera client portal login", text: lines.join("\n") };
}

/** True for bytes that start like a PDF file ("%PDF-"). */
export const looksLikePdf = (b: Uint8Array | null | undefined): b is Uint8Array =>
  !!b && b.length > 5 && b[0] === 0x25 && b[1] === 0x50 && b[2] === 0x44 && b[3] === 0x46 && b[4] === 0x2d;

/**
 * The PDF guide's bytes from the bundled module, or null if they are missing or damaged. atob is a web standard, present
 * in Node and in Cloudflare Workers alike.
 */
export function loadGuide(base64: string = GUIDE_PDF_BASE64, expectedBytes: number = GUIDE_PDF_BYTES): Uint8Array | null {
  try {
    const bin = atob(base64);
    const out = new Uint8Array(bin.length);
    for (let i = 0; i < bin.length; i++) out[i] = bin.charCodeAt(i);
    return out.length === expectedBytes && looksLikePdf(out) ? out : null;
  } catch {
    return null;
  }
}

export const GUIDE_MISSING = "The PDF guide could not be loaded, so nothing was created or changed and no email was sent. Rebuild the guide (npm run portal:guide) and redeploy, then try again.";

/** The one switch that lets invitation and reissue emails go to clients. Only the exact value "on" counts. */
export const SEND_SWITCH = "PORTAL_INVITE_SEND";
export const inviteSendingOn = (): boolean => process.env[SEND_SWITCH] === "on";
export const SENDING_OFF = `Invitation emails are switched off (${SEND_SWITCH} is not "on"), so nothing was created or changed and no email was sent.`;

export interface InviteOptions {
  /**
   * Tests only (scripts/portal-test.ts): build the client, login and email but never send. The admin actions never pass
   * it, so on the site an invite or reissue only writes anything when PORTAL_INVITE_SEND=on.
   */
  dryRun?: boolean;
  now?: Date;
  /** The PDF bytes to attach. Tests pass them in (null = the guide could not be loaded); otherwise the bundled guide. */
  guide?: Uint8Array | null;
}
export interface InviteResult {
  ok: true;
  clientCode: string;
  username: string;
  expiresAt: string;
  sent: boolean;
  /** Set only on a dry run: the email as it would have been sent. */
  rendered?: InviteEmail & { to: string; attachment: string; attachmentBytes: number };
}
const bad = (error: string, status = 400): Err => ({ ok: false, error, status });

/** The guide to attach, or null when it cannot be loaded (the caller then stops before writing anything). */
const guideFor = (opts: InviteOptions): Uint8Array | null => {
  const g = opts.guide !== undefined ? opts.guide : loadGuide();
  return looksLikePdf(g) ? g : null;
};

export const normaliseEmail = (s: unknown): string | null => {
  const e = typeof s === "string" ? s.trim().toLowerCase() : "";
  return e.length <= 200 && /^[^@\s,;<>]+@[^@\s,;<>]+\.[^@\s,;<>]+$/.test(e) ? e : null;
};

async function deliver(client: ClientRec, issued: Issued, by: string, reissued: boolean, guide: Uint8Array, opts: InviteOptions): Promise<InviteResult | Err> {
  const now = opts.now ?? new Date();
  const email = renderInviteEmail({ username: issued.user.fields.Username, tempPassword: issued.tempPassword, expiresAt: issued.expiresAt, reissued });
  const base = { ok: true as const, clientCode: client.fields.ClientId, username: issued.user.fields.Username, expiresAt: issued.expiresAt };
  if (opts.dryRun) {
    return { ...base, sent: false, rendered: { ...email, to: issued.user.fields.Username, attachment: GUIDE_FILENAME, attachmentBytes: guide.length } };
  }
  if (!inviteSendingOn()) return bad(SENDING_OFF, 503); // unreachable: both callers check first; kept as a last guard
  const sent = await sendEmail(issued.user.fields.Username, email.subject, email.text, {
    redactRecipient: true,
    attachments: [{ filename: GUIDE_FILENAME, content: guide, contentType: "application/pdf" }],
  });
  await addNote(client, "email", sent ? `Portal ${reissued ? "login reissued" : "invitation"} emailed (temporary password expires 72 hours after sending)` : `Portal ${reissued ? "login reissued" : "login created"}, but the email was NOT sent`, by, now);
  if (!sent) return bad("The login was created but the email could not be sent (is the mail password configured?). Use Reissue to try again.", 502);
  return { ...base, sent: true };
}

/** The Commander's one-email onboarding. */
export async function inviteByEmail(emailRaw: unknown, by: string, opts: InviteOptions = {}): Promise<InviteResult | Err> {
  const email = normaliseEmail(emailRaw);
  if (!email) return bad("Enter one valid email address.");
  if (!opts.dryRun && !inviteSendingOn()) return bad(SENDING_OFF, 503);
  if (!crmReady()) return bad("the client CRM needs CRM_BACKEND=d1 and the 0017 migration", 503);
  if (!portalReady()) return bad("the client portal needs CRM_BACKEND=d1, the 0018 migration and a PORTAL_SECRET of 32 or more characters", 503);
  const guide = guideFor(opts);
  if (!guide) return bad(GUIDE_MISSING, 500);
  const now = opts.now ?? new Date();

  let client = (await listClients()).find((c) => (c.fields.ContactEmail ?? "").trim().toLowerCase() === email) ?? null;
  if (client && (await findUserByClient(client.id))) return bad("This client already has a portal login. Open the client and use Reissue.", 409);
  if (!client) {
    const made = await createClient({ business: `New client (${email})`, trade: "other", contactEmail: email, source: "Portal invite" }, by, now);
    if (!made.ok) return made;
    client = made.client;
  }
  const issued = await createPortalUser(client.id, email, now);
  if (!issued.ok) return bad(issued.error, issued.code === "unavailable" ? 502 : 409);
  return deliver(client, issued, by, false, guide, opts);
}

/**
 * Why Reissue stops when the login's email and the client's contact email differ, or null when they match. The login
 * email is where Reissue sends the new password; if the contact has changed (someone left), it could reach the wrong
 * person. Both addresses go to the admin only.
 */
export function reissueAddressProblem(loginEmail: string, contactEmail: string | undefined): string | null {
  const contact = normaliseEmail(contactEmail ?? "");
  if (contact && contact === normaliseEmail(loginEmail)) return null;
  return contact
    ? `Nothing changed and no email was sent: the portal login is ${loginEmail}, but the client's contact email is now ${contact}. Reissue only emails the login address. Check which is right with the client before going further.`
    : `Nothing changed and no email was sent: the portal login is ${loginEmail}, but the client has no contact email on file. Add it (it must match the login) before reissuing.`;
}

/**
 * A new temporary password for a client who already has a login. `resetSecurity` also clears their authenticator app
 * and passkeys. Stops before any change when the login email no longer matches the client's contact email.
 */
export async function reissueForClient(codeOrId: string, by: string, opts: InviteOptions & { resetSecurity?: boolean } = {}): Promise<InviteResult | Err> {
  if (!opts.dryRun && !inviteSendingOn()) return bad(SENDING_OFF, 503);
  if (!portalReady()) return bad("the client portal is not switched on", 503);
  const guide = guideFor(opts);
  if (!guide) return bad(GUIDE_MISSING, 500);
  const client = await getClient(codeOrId);
  if (!client) return bad("client not found", 404);
  const user: PortalUser | null = await findUserByClient(client.id);
  if (!user) return bad("this client has no portal login yet: invite them by email first", 404);
  const mismatch = reissueAddressProblem(user.fields.Username, client.fields.ContactEmail);
  if (mismatch) return bad(mismatch, 409);
  const issued = await reissueLogin(user, { resetSecurity: opts.resetSecurity }, opts.now ?? new Date());
  if (!issued.ok) return bad(issued.error, 502);
  return deliver(client, issued, by, true, guide, opts);
}
