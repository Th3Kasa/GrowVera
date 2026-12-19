/**
 * Client portal sign-in: the state machine, rate limits and passkeys. D1 only (migration 0018). No Next.js imports, so the
 * offline test (scripts/portal-test.ts) runs it directly; cookies live in src/lib/portalSession.ts.
 *
 * The client's path, enforced by the session Stage (a session can only do what its stage allows):
 *   first sign-in with the emailed temporary password (works once, expires after 72 hours)
 *     -> change-password -> totp-setup (authenticator app, 10 recovery codes shown once) -> passkey-offer (can skip) -> full
 *   later sign-in: passkey -> full;  or password -> totp (code or recovery code) -> full
 *
 * Never logged and never stored in plain: passwords, codes, recovery codes, session tokens, the TOTP secret.
 * Failures are counted per username, per address and per user (TOTP) and refuse further tries inside the window.
 *
 * Every write is checked: if the database does not confirm a step (a sign-out, a passkey removal, a password change),
 * the step is refused and reported, never reported as done. Single-use things (the temporary password, a sign-in stage,
 * an authenticator code, a recovery code, a passkey challenge) are spent with a conditional UPDATE, so two requests at
 * the same moment cannot both succeed.
 */
import { generateAuthenticationOptions, generateRegistrationOptions, verifyAuthenticationResponse, verifyRegistrationResponse } from "@simplewebauthn/server";
import type { AuthenticationResponseJSON, RegistrationResponseJSON } from "@simplewebauthn/server";
import { createRecords, eq, gt, isEmpty, lt, listRecords, listRecordsStrict, updateRecordIf, updateRecords, TABLES, withinHours, type StoreRecord } from "./store";
import {
  DUMMY_HASH, TEMP_PASSWORD_HOURS, b64uDecode, b64uEncode, checkNewPassword, decryptSecret, encryptSecret, generateTempPassword, hashPassword, keyedHash,
  matchRecovery, newRecoveryCodes, newToken, newTotpSecret, otpauthUrl, sha256Hex, verifyPassword, verifyTotp,
} from "./portalCrypto";

// ---------------------------------------------------------------- rows and settings

export const SESSION_STAGES = ["change-password", "totp-setup", "totp", "passkey-offer", "full"] as const;
export type SessionStage = (typeof SESSION_STAGES)[number];

export interface PortalUserRow {
  ClientId: string;
  Username: string;
  PasswordHash: string;
  MustChange?: number;
  TempExpiresAt?: string;
  TempUsedAt?: string;
  TotpSecret?: string;
  TotpEnabled?: number;
  TotpLastStep?: number;
  RecoveryHashes?: string;
  Status: "active" | "disabled";
  CreatedAt?: string;
  LastLoginAt?: string;
  UpdatedAt?: string;
}
export interface PortalCredentialRow {
  UserId: string;
  CredentialId: string;
  PublicKey: string;
  Counter?: number;
  Transports?: string;
  Label?: string;
  CreatedAt?: string;
  LastUsedAt?: string;
}
interface SessionRow {
  UserId: string;
  TokenHash: string;
  Stage: SessionStage;
  Method?: string;
  ExpiresAt: string;
  CreatedAt?: string;
}
interface AttemptRow {
  Key: string;
  At: string;
}
interface ChallengeRow {
  Ref: string;
  Kind: "register" | "login";
  Challenge: string;
  ExpiresAt: string;
}
export type PortalUser = StoreRecord<PortalUserRow>;
export type PortalCredential = StoreRecord<PortalCredentialRow>;
export type PortalSession = StoreRecord<SessionRow>;

export const LIMITS = {
  /** failed password attempts per username, and per address, inside the window */
  loginPerUser: { max: 5, hours: 0.25 },
  loginPerIp: { max: 20, hours: 0.25 },
  /** failed TOTP or recovery code attempts per user */
  totp: { max: 5, hours: 1 / 6 },
  passkeyPerIp: { max: 20, hours: 0.25 },
  /** passkey sign-in option requests per address (each one stores a challenge), counted whether or not sign-in follows */
  passkeyOptionsPerIp: { max: 30, hours: 0.25 },
} as const;
/** Minutes a half-finished sign-in stays valid. */
export const PENDING_MINUTES = 30;
/** Hours a fully signed-in session lasts. */
export const SESSION_HOURS = 12;
const CHALLENGE_MINUTES = 5;

export const portalReady = (): boolean => {
  try {
    return (process.env.CRM_BACKEND || "").toLowerCase() === "d1" && (process.env.PORTAL_SECRET || "").length >= 32;
  } catch {
    return false;
  }
};

const iso = (d: Date): string => d.toISOString();
const plusMinutes = (d: Date, m: number): Date => new Date(d.getTime() + m * 60_000);
const plusHours = (d: Date, h: number): Date => new Date(d.getTime() + h * 3_600_000);
export const normaliseUsername = (s: string): string => s.trim().toLowerCase();

type Fail = { ok: false; error: string; code: "invalid" | "locked" | "expired" | "used" | "forbidden" | "bad-input" | "unavailable" };
const fail = (code: Fail["code"], error: string): Fail => ({ ok: false, code, error });
const GENERIC = "Those details did not work. Check them and try again.";

// ---------------------------------------------------------------- rate limiting

async function failuresIn(key: string, hours: number): Promise<number> {
  return (await listRecordsStrict<AttemptRow>(TABLES.portalAttempts(), { where: [eq("Key", key), withinHours("At", hours)], fields: ["At"] })).length;
}
async function isLocked(key: string, lim: { max: number; hours: number }): Promise<boolean> {
  return (await failuresIn(key, lim.hours)) >= lim.max;
}
/** false when the attempt could not be recorded (callers that rely on the count refuse; failure paths already refuse). */
async function recordFailure(key: string, now: Date): Promise<boolean> {
  return (await createRecords<AttemptRow>(TABLES.portalAttempts(), [{ Key: key, At: iso(now) }])).length === 1;
}
const loginKey = async (username: string) => `login:${(await keyedHash("login", normaliseUsername(username))).slice(0, 24)}`;
const ipKey = async (ip: string) => `ip:${(await keyedHash("ip", ip || "unknown")).slice(0, 24)}`;
const totpKey = (userId: string) => `totp:${userId}`;
const passkeyOptionsKey = async (ip: string) => `pkopt:${(await keyedHash("ip", ip || "unknown")).slice(0, 24)}`;

// ---------------------------------------------------------------- users

export async function findUserByUsername(username: string): Promise<PortalUser | null> {
  const u = normaliseUsername(username);
  if (!u) return null;
  return (await listRecords<PortalUserRow>(TABLES.portalUsers(), { where: [eq("Username", u)], maxRecords: 1 }))[0] ?? null;
}
export async function findUserByClient(clientRecId: string): Promise<PortalUser | null> {
  return (await listRecords<PortalUserRow>(TABLES.portalUsers(), { where: [eq("ClientId", clientRecId)], maxRecords: 1 }))[0] ?? null;
}
/** Like findUserByUsername / findUserByClient, but a failed read throws instead of reading as "no login". */
async function findUserStrict(field: "Username" | "ClientId", value: string): Promise<PortalUser | null> {
  return (await listRecordsStrict<PortalUserRow>(TABLES.portalUsers(), { where: [eq(field, value)], maxRecords: 1 }))[0] ?? null;
}
export async function getUser(id: string): Promise<PortalUser | null> {
  return (await listRecords<PortalUserRow>(TABLES.portalUsers(), { where: [eq("id", id)], maxRecords: 1 }))[0] ?? null;
}
export const listCredentials = (userId: string) => listRecords<PortalCredentialRow>(TABLES.portalCredentials(), { where: [eq("UserId", userId)] });

async function patchUser(id: string, fields: Partial<PortalUserRow>, now: Date): Promise<boolean> {
  return updateRecords<PortalUserRow>(TABLES.portalUsers(), [{ id, fields: { ...fields, UpdatedAt: iso(now) } }]);
}
/** Patch the user only while `where` holds. true = changed, false = the condition no longer held, null = the write failed. */
async function patchUserIf(id: string, fields: Partial<PortalUserRow>, where: Parameters<typeof updateRecordIf>[3], now: Date): Promise<boolean | null> {
  return updateRecordIf<PortalUserRow>(TABLES.portalUsers(), id, { ...fields, UpdatedAt: iso(now) }, where);
}

const past = (now: Date): string => iso(new Date(now.getTime() - 1000));

/**
 * Ends every live session of a user (sessions are rows, so ending one means expiring it). Reads only unexpired rows, with
 * the strict read, so a failed read is a failure and not "no sessions". true only when every live session was ended.
 */
async function revokeSessions(userId: string, now: Date, exceptId?: string): Promise<boolean> {
  let live: PortalSession[];
  try {
    live = await listRecordsStrict<SessionRow>(TABLES.portalSessions(), { where: [eq("UserId", userId), gt("ExpiresAt", iso(now))], fields: ["ExpiresAt"] });
  } catch {
    return false;
  }
  const ending = live.filter((s) => s.id !== exceptId);
  if (!ending.length) return true;
  return updateRecords<SessionRow>(TABLES.portalSessions(), ending.map((s) => ({ id: s.id, fields: { ExpiresAt: past(now) } })));
}

/** Removes every working passkey of a user. A failed read or write is a failure. */
async function revokePasskeys(userId: string): Promise<boolean> {
  let creds: PortalCredential[];
  try {
    creds = (await listRecordsStrict<PortalCredentialRow>(TABLES.portalCredentials(), { where: [eq("UserId", userId)] })).filter((c) => c.fields.PublicKey);
  } catch {
    return false;
  }
  if (!creds.length) return true;
  // A passkey row cannot be deleted through the store, so its id is blanked: it can no longer match a sign-in.
  return updateRecords<PortalCredentialRow>(TABLES.portalCredentials(), creds.map((c) => ({ id: c.id, fields: { CredentialId: `revoked-${c.id}`, PublicKey: "" } })));
}

export const REISSUE_SIGN_OUT_FAILED = "Could not sign the client out of the portal, so the login was not changed and no email was sent. Try again.";
export const REISSUE_PASSKEYS_FAILED = "Could not remove the client's passkeys, so the password was not changed and no email was sent. Try again.";
export const REISSUE_SIGN_OUT_UNCONFIRMED = "The new password is saved, but signing the client out could not be confirmed, so no email was sent. Use Reissue again.";

export interface Issued {
  user: PortalUser;
  /** Shown to nobody except in the invitation email. */
  tempPassword: string;
  expiresAt: string;
}

/** Makes the portal login for a client: username is the client's email, with a 72-hour single-use temporary password. */
export async function createPortalUser(clientRecId: string, email: string, now = new Date()): Promise<({ ok: true } & Issued) | Fail> {
  const username = normaliseUsername(email);
  if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(username) || username.length > 200) return fail("bad-input", "That does not look like an email address.");
  try {
    if (await findUserStrict("Username", username)) return fail("bad-input", "A portal login already exists for that email.");
    if (await findUserStrict("ClientId", clientRecId)) return fail("bad-input", "This client already has a portal login. Use reissue.");
  } catch {
    return fail("unavailable", "Could not check for an existing login. Try again.");
  }
  const tempPassword = generateTempPassword();
  const expiresAt = iso(plusHours(now, TEMP_PASSWORD_HOURS));
  const made = await createRecords<PortalUserRow>(TABLES.portalUsers(), [
    // TotpEnabled and TotpLastStep start at 0, not empty: the conditional updates compare them, and SQL never matches NULL.
    { ClientId: clientRecId, Username: username, PasswordHash: await hashPassword(tempPassword), MustChange: 1, TempExpiresAt: expiresAt, TotpEnabled: 0, TotpLastStep: 0, Status: "active", CreatedAt: iso(now), UpdatedAt: iso(now) },
  ]);
  if (!made[0]) {
    // The unique indexes on Username and ClientId (0018) refuse a second login made at the same moment (a double submit).
    try {
      if ((await findUserStrict("Username", username)) || (await findUserStrict("ClientId", clientRecId))) return fail("bad-input", "A portal login already exists for that email or client.");
    } catch {
      // fall through: the create failed and the reason is unknown
    }
    return fail("unavailable", "Could not create the login.");
  }
  return { ok: true, user: made[0], tempPassword, expiresAt };
}

/**
 * A new temporary password for an existing login (the client lost it, or it expired unused). Ends their sessions. With
 * `resetSecurity` the authenticator app and passkeys are cleared as well (a lost phone): they set them up again.
 *
 * Order: sign out and remove passkeys first, so a failure there leaves the client's password as it was; then change the
 * password; then sign out again, which ends any session opened with the old password in between. Any step the database
 * does not confirm is reported as a failure, and the caller sends no email.
 */
export async function reissueLogin(user: PortalUser, opts: { resetSecurity?: boolean } = {}, now = new Date()): Promise<({ ok: true } & Issued) | Fail> {
  if (!(await revokeSessions(user.id, now))) return fail("unavailable", REISSUE_SIGN_OUT_FAILED);
  if (opts.resetSecurity && !(await revokePasskeys(user.id))) return fail("unavailable", REISSUE_PASSKEYS_FAILED);
  const tempPassword = generateTempPassword();
  const expiresAt = iso(plusHours(now, TEMP_PASSWORD_HOURS));
  const fields: Partial<PortalUserRow> = { PasswordHash: await hashPassword(tempPassword), MustChange: 1, TempExpiresAt: expiresAt, TempUsedAt: "", Status: "active" };
  if (opts.resetSecurity) Object.assign(fields, { TotpSecret: "", TotpEnabled: 0, TotpLastStep: 0, RecoveryHashes: "[]" });
  if (!(await patchUser(user.id, fields, now))) return fail("unavailable", "Could not update the login, so no email was sent. Try again.");
  if (!(await revokeSessions(user.id, now))) return fail("unavailable", REISSUE_SIGN_OUT_UNCONFIRMED);
  return { ok: true, user: (await getUser(user.id)) ?? user, tempPassword, expiresAt };
}

export const DISABLE_FAILED = "Could not switch the login off. Nothing changed. Try again.";
export const DISABLE_SIGN_OUT_UNCONFIRMED =
  "The login is switched off, but ending its sessions could not be confirmed. Open sessions are still refused because the login is off. Switch it off again to finish.";

/** Switches a login off and ends its sessions. getSession refuses every session of a disabled login, even one not yet ended. */
export async function disableUser(user: PortalUser, now = new Date()): Promise<{ ok: true } | Fail> {
  if (!(await patchUser(user.id, { Status: "disabled" }, now))) return fail("unavailable", DISABLE_FAILED);
  if (!(await revokeSessions(user.id, now))) return fail("unavailable", DISABLE_SIGN_OUT_UNCONFIRMED);
  return { ok: true };
}

// ---------------------------------------------------------------- sessions

export interface Opened {
  ok: true;
  token: string;
  stage: SessionStage;
}

async function openSession(userId: string, stage: SessionStage, method: string, now: Date): Promise<string> {
  const token = newToken();
  const ttl = stage === "full" ? plusHours(now, SESSION_HOURS) : plusMinutes(now, PENDING_MINUTES);
  const made = await createRecords<SessionRow>(TABLES.portalSessions(), [{ UserId: userId, TokenHash: await sha256Hex(token), Stage: stage, Method: method, ExpiresAt: iso(ttl), CreatedAt: iso(now) }]);
  if (!made[0]) throw new Error("could not open a session");
  return token;
}

export interface Current {
  session: PortalSession;
  user: PortalUser;
}
/** The live session and user for a cookie token, or null. */
export async function getSession(token: string | undefined, now = new Date()): Promise<Current | null> {
  if (!token || token.length < 20 || token.length > 100) return null;
  const s = (await listRecords<SessionRow>(TABLES.portalSessions(), { where: [eq("TokenHash", await sha256Hex(token))], maxRecords: 1 }))[0];
  if (!s || s.fields.ExpiresAt <= iso(now)) return null;
  const user = await getUser(s.fields.UserId);
  if (!user || user.fields.Status !== "active") return null;
  return { session: s, user };
}

/** Ends this session. true = ended by this call; false = it was already ended; null = the write failed and it is still live. */
export async function endSession(cur: Current, now = new Date()): Promise<boolean | null> {
  return updateRecordIf<SessionRow>(TABLES.portalSessions(), cur.session.id, { ExpiresAt: past(now) }, [gt("ExpiresAt", iso(now))]);
}

const STAGE_USED = "This step was already completed. Sign in again.";
export const STEP_NOT_SAVED = "This step could not be saved. Try again shortly.";

/**
 * Replaces a session with a new one at another stage (a fresh token each time: nothing carries over from the old cookie).
 * The old session is spent conditionally, so a double submit advances once and the second request is refused. A failed
 * write is reported as a failure, not as "already completed": the old session is still live, so the client can retry.
 */
async function advance(cur: Current, stage: SessionStage, now: Date, method = cur.session.fields.Method ?? "password"): Promise<Opened | Fail> {
  const ended = await endSession(cur, now);
  if (ended === null) return fail("unavailable", STEP_NOT_SAVED);
  if (!ended) return fail("used", STAGE_USED);
  return { ok: true, token: await openSession(cur.user.id, stage, method, now), stage };
}

/** After the temporary password and the change: what the client still has to do. */
const nextAfterPassword = (u: PortalUserRow): SessionStage => (u.TotpEnabled === 1 ? "totp" : "totp-setup");

// ---------------------------------------------------------------- password sign-in

export async function signInPassword(usernameRaw: string, password: string, ip: string, now = new Date()): Promise<Opened | Fail> {
  if (!portalReady()) return fail("unavailable", "The client portal is not switched on yet.");
  if (typeof usernameRaw !== "string" || typeof password !== "string" || !usernameRaw || !password || password.length > 500 || usernameRaw.length > 200) return fail("invalid", GENERIC);
  const uKey = await loginKey(usernameRaw);
  const iKey = await ipKey(ip);
  try {
    if ((await isLocked(uKey, LIMITS.loginPerUser)) || (await isLocked(iKey, LIMITS.loginPerIp))) return fail("locked", "Too many attempts. Wait 15 minutes and try again.");
  } catch {
    return fail("unavailable", "Sign-in is unavailable right now. Try again shortly.");
  }
  const user = await findUserByUsername(usernameRaw);
  // Always do one password check, so an unknown username takes as long as a wrong password.
  const good = await verifyPassword(password, user?.fields.PasswordHash ?? DUMMY_HASH);
  if (!user || !good || user.fields.Status !== "active") {
    await Promise.all([recordFailure(uKey, now), recordFailure(iKey, now)]);
    return fail("invalid", GENERIC);
  }
  const f = user.fields;
  if (f.MustChange === 1) {
    // Right password, but it is the temporary one: say why it cannot be used (this is only shown to someone who knows it).
    if (f.TempUsedAt) return fail("used", "That temporary password has already been used. Ask GrowVera to send you a new login.");
    if (f.TempExpiresAt && f.TempExpiresAt <= iso(now)) return fail("expired", "That temporary password has expired. Ask GrowVera to send you a new login.");
    // Spent in one conditional step: two sign-ins with the same temporary password at once cannot both get through, and
    // one whose password was replaced (a reissue) or switched off after the check above cannot either.
    const spent = await patchUserIf(
      user.id,
      { TempUsedAt: iso(now), LastLoginAt: iso(now) },
      [eq("MustChange", 1), isEmpty("TempUsedAt"), gt("TempExpiresAt", iso(now)), eq("PasswordHash", f.PasswordHash), eq("Status", "active")],
      now,
    );
    if (spent === null) return fail("unavailable", "Sign-in is unavailable right now. Try again shortly.");
    if (!spent) return fail("used", "That temporary password has already been used. Ask GrowVera to send you a new login.");
    return { ok: true, token: await openSession(user.id, "change-password", "password", now), stage: "change-password" };
  }
  // Only while the password checked above is still the login's password and the login is still on: a reissue or a
  // switch-off that lands between the check and this write (and its sign-out) leaves no session opened afterwards.
  const noted = await patchUserIf(user.id, { LastLoginAt: iso(now) }, [eq("PasswordHash", f.PasswordHash), eq("Status", "active")], now);
  if (noted === null) return fail("unavailable", "Sign-in is unavailable right now. Try again shortly.");
  if (!noted) return fail("invalid", GENERIC);
  const stage = nextAfterPassword(f);
  return { ok: true, token: await openSession(user.id, stage, "password", now), stage };
}

/** Forced first step: the client replaces the temporary password. */
export async function changePassword(cur: Current, newPassword: string, now = new Date()): Promise<Opened | Fail> {
  if (cur.session.fields.Stage !== "change-password") return fail("forbidden", "You cannot change the password from here.");
  const rule = checkNewPassword(newPassword, cur.user.fields.Username);
  if (!rule.ok) return fail("bad-input", rule.problem ?? "Choose a different password.");
  // Other half-finished sessions end first: if that cannot be confirmed, nothing changes.
  if (!(await revokeSessions(cur.user.id, now, cur.session.id))) return fail("unavailable", "Could not save the password. Try again.");
  const changed = await patchUserIf(cur.user.id, { PasswordHash: await hashPassword(newPassword), MustChange: 0, TempExpiresAt: "" }, [eq("MustChange", 1)], now);
  if (changed === null) return fail("unavailable", "Could not save the password. Try again.");
  if (!changed) return fail("used", STAGE_USED);
  const fresh = (await getUser(cur.user.id)) ?? cur.user;
  return advance({ session: cur.session, user: fresh }, nextAfterPassword(fresh.fields), now);
}

// ---------------------------------------------------------------- two-step code (TOTP)

export interface TotpSetup {
  secret: string;
  otpauth: string;
}
export const TOTP_ALREADY_ON = "Two-step sign-in is already set up for this login. To change it, ask GrowVera to reset it.";

/**
 * The authenticator setup key. Reuses an unconfirmed one so a page reload does not change what the client already typed
 * in. Refused once two-step sign-in is on: a second setup session can never replace a working authenticator app.
 */
export async function beginTotpSetup(cur: Current, now = new Date()): Promise<({ ok: true } & TotpSetup) | Fail> {
  if (cur.session.fields.Stage !== "totp-setup") return fail("forbidden", "Two-step setup is not available from here.");
  if (cur.user.fields.TotpEnabled === 1) return fail("forbidden", TOTP_ALREADY_ON);
  let secret = cur.user.fields.TotpSecret ? await decryptSecret(cur.user.fields.TotpSecret) : null;
  if (!secret) {
    secret = newTotpSecret();
    // Only while two-step is still off (checked again in the database, not only on the row this request read).
    const saved = await patchUserIf(cur.user.id, { TotpSecret: await encryptSecret(secret), TotpEnabled: 0, TotpLastStep: 0 }, [lt("TotpEnabled", 1)], now);
    if (saved === null) return fail("unavailable", "Could not start setup. Try again.");
    if (!saved) return fail("forbidden", TOTP_ALREADY_ON);
  }
  return { ok: true, secret, otpauth: otpauthUrl(secret, cur.user.fields.Username) };
}

/**
 * Confirms the first code from the app, switches two-step on and returns the recovery codes: this is the only time they
 * are shown. Refused when two-step is already on. Ends the user's other sessions, so a second setup session opened
 * earlier cannot be used afterwards.
 */
export async function confirmTotpSetup(cur: Current, code: string, now = new Date()): Promise<({ ok: true; token: string; stage: SessionStage; recoveryCodes: string[] }) | Fail> {
  if (cur.session.fields.Stage !== "totp-setup") return fail("forbidden", "Two-step setup is not available from here.");
  if (cur.user.fields.TotpEnabled === 1) return fail("forbidden", TOTP_ALREADY_ON);
  const key = totpKey(cur.user.id);
  try {
    if (await isLocked(key, LIMITS.totp)) return fail("locked", "Too many wrong codes. Wait 10 minutes and try again.");
  } catch {
    return fail("unavailable", "Unavailable right now. Try again shortly.");
  }
  const secret = cur.user.fields.TotpSecret ? await decryptSecret(cur.user.fields.TotpSecret) : null;
  if (!secret) return fail("bad-input", "Start the setup again to get a new key.");
  const step = await verifyTotp(secret, code, now, cur.user.fields.TotpLastStep ?? 0);
  if (step === null) {
    await recordFailure(key, now);
    return fail("invalid", "That code is not right. Codes change every 30 seconds: enter the one showing now.");
  }
  const set = await newRecoveryCodes();
  if (!(await revokeSessions(cur.user.id, now, cur.session.id))) return fail("unavailable", "Could not save. Try again.");
  // Switched on only if it is still off and the key is the one this code was checked against.
  const enabled = await patchUserIf(cur.user.id, { TotpEnabled: 1, TotpLastStep: step, RecoveryHashes: JSON.stringify(set.hashes) }, [lt("TotpEnabled", 1), eq("TotpSecret", cur.user.fields.TotpSecret ?? "")], now);
  if (enabled === null) return fail("unavailable", "Could not save. Try again.");
  if (!enabled) return fail("forbidden", TOTP_ALREADY_ON);
  const fresh = (await getUser(cur.user.id)) ?? cur.user;
  const opened = await advance({ session: cur.session, user: fresh }, "passkey-offer", now);
  if (!opened.ok) return opened;
  return { ...opened, recoveryCodes: set.codes };
}

/** Sign-in step two: an authenticator code, or one of the recovery codes (each works once). */
export async function verifySecondStep(cur: Current, input: string, now = new Date()): Promise<(Opened & { recoveryLeft?: number }) | Fail> {
  if (cur.session.fields.Stage !== "totp") return fail("forbidden", "A code is not needed here.");
  const key = totpKey(cur.user.id);
  try {
    if (await isLocked(key, LIMITS.totp)) return fail("locked", "Too many wrong codes. Wait 10 minutes and try again.");
  } catch {
    return fail("unavailable", "Unavailable right now. Try again shortly.");
  }
  const secret = cur.user.fields.TotpSecret ? await decryptSecret(cur.user.fields.TotpSecret) : null;
  const typed = (input ?? "").trim();
  if (secret && /^\d[\d\s]{5,7}$/.test(typed)) {
    const step = await verifyTotp(secret, typed, now, cur.user.fields.TotpLastStep ?? 0);
    if (step !== null) {
      // The step is spent conditionally: the same code sent twice at once signs in once.
      const spent = await patchUserIf(cur.user.id, { TotpLastStep: step }, [lt("TotpLastStep", step)], now);
      if (spent === null) return fail("unavailable", "Unavailable right now. Try again shortly.");
      if (spent) return advance(cur, "full", now);
    }
  } else if (typed.length >= 10) {
    const hashes = parseHashes(cur.user.fields.RecoveryHashes);
    const at = await matchRecovery(typed, hashes);
    if (at >= 0) {
      hashes.splice(at, 1);
      // Compare and swap on the stored list: a recovery code sent twice at once is accepted once.
      const spent = await patchUserIf(cur.user.id, { RecoveryHashes: JSON.stringify(hashes) }, [eq("RecoveryHashes", cur.user.fields.RecoveryHashes ?? "")], now);
      if (spent === null) return fail("unavailable", "Unavailable right now. Try again shortly.");
      if (spent) {
        const opened = await advance(cur, "full", now);
        return opened.ok ? { ...opened, recoveryLeft: hashes.length } : opened;
      }
    }
  }
  await recordFailure(key, now);
  return fail("invalid", "That code is not right. Use the 6-digit code from your app, or a recovery code.");
}

const parseHashes = (s: string | undefined): string[] => {
  try {
    const v = JSON.parse(s || "[]");
    return Array.isArray(v) ? v.filter((x): x is string => typeof x === "string") : [];
  } catch {
    return [];
  }
};
export const recoveryCodesLeft = (u: PortalUserRow): number => parseHashes(u.RecoveryHashes).length;

/** New recovery codes (the old ones stop working). Needs a full session and a current authenticator code. */
export async function regenerateRecovery(cur: Current, code: string, now = new Date()): Promise<({ ok: true; recoveryCodes: string[] }) | Fail> {
  if (cur.session.fields.Stage !== "full") return fail("forbidden", "Sign in fully first.");
  const key = totpKey(cur.user.id);
  try {
    if (await isLocked(key, LIMITS.totp)) return fail("locked", "Too many wrong codes. Wait 10 minutes and try again.");
  } catch {
    return fail("unavailable", "Unavailable right now. Try again shortly.");
  }
  const secret = cur.user.fields.TotpSecret ? await decryptSecret(cur.user.fields.TotpSecret) : null;
  const step = secret ? await verifyTotp(secret, code, now, cur.user.fields.TotpLastStep ?? 0) : null;
  if (step === null) {
    await recordFailure(key, now);
    return fail("invalid", "That code is not right.");
  }
  const set = await newRecoveryCodes();
  const saved = await patchUserIf(cur.user.id, { TotpLastStep: step, RecoveryHashes: JSON.stringify(set.hashes) }, [lt("TotpLastStep", step)], now);
  if (saved === null) return fail("unavailable", "Could not save. Try again.");
  if (!saved) return fail("invalid", "That code was already used. Wait for the next code and try again.");
  return { ok: true, recoveryCodes: set.codes };
}

/** The client chose to skip adding a passkey now. */
export async function skipPasskey(cur: Current, now = new Date()): Promise<Opened | Fail> {
  if (cur.session.fields.Stage !== "passkey-offer") return fail("forbidden", "Nothing to skip.");
  return advance(cur, "full", now);
}

// ---------------------------------------------------------------- passkeys (WebAuthn)

export interface RelyingParty {
  rpID: string;
  rpName: string;
  origins: string[];
}
/** The site's WebAuthn identity. PORTAL_RP_ID and PORTAL_ORIGIN override it (a preview host, or localhost). */
export function relyingParty(siteUrl: string): RelyingParty {
  const origin = (process.env.PORTAL_ORIGIN || siteUrl).replace(/\/+$/, "");
  const host = new URL(origin).hostname;
  const rpID = process.env.PORTAL_RP_ID || host.replace(/^www\./, "");
  const origins = new Set([origin]);
  if (rpID === host.replace(/^www\./, "") && host !== "localhost") {
    origins.add(`https://${rpID}`);
    origins.add(`https://www.${rpID}`);
  }
  return { rpID, rpName: "GrowVera", origins: [...origins] };
}

async function saveChallenge(ref: string, kind: ChallengeRow["Kind"], challenge: string, now: Date): Promise<boolean> {
  return (await createRecords<ChallengeRow>(TABLES.portalChallenges(), [{ Ref: ref, Kind: kind, Challenge: challenge, ExpiresAt: iso(plusMinutes(now, CHALLENGE_MINUTES)) }])).length === 1;
}
/** The newest unexpired challenge for a ref; it is spent conditionally as it is read, so each can be answered once. */
async function takeChallenge(ref: string, kind: ChallengeRow["Kind"], now: Date): Promise<string | null> {
  const rows = (await listRecords<ChallengeRow>(TABLES.portalChallenges(), { where: [eq("Ref", ref), eq("Kind", kind)], sort: [{ field: "ExpiresAt", direction: "desc" }], maxRecords: 5 })).filter((r) => r.fields.ExpiresAt > iso(now));
  const row = rows[0];
  if (!row) return null;
  const spent = await updateRecordIf<ChallengeRow>(TABLES.portalChallenges(), row.id, { ExpiresAt: past(now) }, [gt("ExpiresAt", iso(now))]);
  return spent === true ? row.fields.Challenge : null;
}

type PasskeyReady = ({ ok: true } & { options: Awaited<ReturnType<typeof generateRegistrationOptions>> }) | Fail;

export async function passkeyRegistrationOptions(cur: Current, rp: RelyingParty, now = new Date()): Promise<PasskeyReady> {
  const stage = cur.session.fields.Stage;
  if (stage !== "passkey-offer" && stage !== "full") return fail("forbidden", "Finish the earlier steps first.");
  const existing = (await listCredentials(cur.user.id)).filter((c) => c.fields.PublicKey);
  const options = await generateRegistrationOptions({
    rpName: rp.rpName,
    rpID: rp.rpID,
    userName: cur.user.fields.Username,
    userID: new TextEncoder().encode(cur.user.id),
    attestationType: "none",
    excludeCredentials: existing.map((c) => ({ id: c.fields.CredentialId, transports: splitTransports(c.fields.Transports) })),
    authenticatorSelection: { residentKey: "required", userVerification: "required" },
  });
  if (!(await saveChallenge(cur.user.id, "register", options.challenge, now))) return fail("unavailable", "Could not start adding the passkey. Try again.");
  return { ok: true, options };
}

export async function verifyPasskeyRegistration(cur: Current, response: RegistrationResponseJSON, rp: RelyingParty, label: string, now = new Date()): Promise<Opened | Fail> {
  const stage = cur.session.fields.Stage;
  if (stage !== "passkey-offer" && stage !== "full") return fail("forbidden", "Finish the earlier steps first.");
  const challenge = await takeChallenge(cur.user.id, "register", now);
  if (!challenge) return fail("expired", "That took too long. Try adding the passkey again.");
  let verified;
  try {
    verified = await verifyRegistrationResponse({ response, expectedChallenge: challenge, expectedOrigin: rp.origins, expectedRPID: rp.rpID, requireUserVerification: true });
  } catch {
    return fail("invalid", "The passkey could not be verified. Try again.");
  }
  if (!verified.verified || !verified.registrationInfo) return fail("invalid", "The passkey could not be verified. Try again.");
  const c = verified.registrationInfo.credential;
  const made = await createRecords<PortalCredentialRow>(TABLES.portalCredentials(), [
    { UserId: cur.user.id, CredentialId: c.id, PublicKey: b64uEncode(c.publicKey), Counter: c.counter, Transports: (response.response.transports ?? []).join(","), Label: label.replace(/[\r\n<>]/g, "").slice(0, 60) || "Passkey", CreatedAt: iso(now) },
  ]);
  if (!made[0]) return fail("unavailable", "Could not save the passkey. Try again.");
  return stage === "passkey-offer" ? advance(cur, "full", now) : { ok: true, token: "", stage: "full" };
}

const splitTransports = (s: string | undefined) => (s ? s.split(",").filter(Boolean) : []) as ("usb" | "ble" | "nfc" | "internal" | "hybrid")[];

/**
 * Options for signing in with a passkey (no username needed: the passkey says who it is). `ref` ties the answer to this request.
 * Refused while the portal is off, and limited per address: every request stores a challenge row.
 */
export async function passkeyLoginOptions(rp: RelyingParty, ip: string, now = new Date()): Promise<{ ok: true; ref: string; options: Awaited<ReturnType<typeof generateAuthenticationOptions>> } | Fail> {
  if (!portalReady()) return fail("unavailable", "The client portal is not switched on yet.");
  const key = await passkeyOptionsKey(ip);
  try {
    if (await isLocked(key, LIMITS.passkeyOptionsPerIp)) return fail("locked", "Too many attempts. Wait 15 minutes and try again.");
  } catch {
    return fail("unavailable", "Sign-in is unavailable right now. Try again shortly.");
  }
  // The count is the limit: if this request cannot be counted, it is refused.
  if (!(await recordFailure(key, now))) return fail("unavailable", "Sign-in is unavailable right now. Try again shortly.");
  const options = await generateAuthenticationOptions({ rpID: rp.rpID, userVerification: "required", allowCredentials: [] });
  const ref = newToken().slice(0, 32);
  if (!(await saveChallenge(ref, "login", options.challenge, now))) return fail("unavailable", "Sign-in is unavailable right now. Try again shortly.");
  return { ok: true, ref, options };
}

export async function verifyPasskeyLogin(ref: string, response: AuthenticationResponseJSON, rp: RelyingParty, ip: string, now = new Date()): Promise<Opened | Fail> {
  if (!portalReady()) return fail("unavailable", "The client portal is not switched on yet.");
  const iKey = await ipKey(ip);
  try {
    if (await isLocked(iKey, LIMITS.passkeyPerIp)) return fail("locked", "Too many attempts. Wait 15 minutes and try again.");
  } catch {
    return fail("unavailable", "Sign-in is unavailable right now. Try again shortly.");
  }
  const deny = async (): Promise<Fail> => {
    await recordFailure(iKey, now);
    return fail("invalid", "That passkey did not work. Try again, or sign in with your password.");
  };
  const challenge = ref ? await takeChallenge(ref, "login", now) : null;
  if (!challenge || !response?.id) return deny();
  const cred = (await listRecords<PortalCredentialRow>(TABLES.portalCredentials(), { where: [eq("CredentialId", response.id)], maxRecords: 1 }))[0];
  if (!cred || !cred.fields.PublicKey) return deny();
  const user = await getUser(cred.fields.UserId);
  // A passkey only counts once the client finished setup (password changed, two-step on).
  if (!user || user.fields.Status !== "active" || user.fields.MustChange === 1 || user.fields.TotpEnabled !== 1) return deny();
  let verified;
  try {
    verified = await verifyAuthenticationResponse({
      response,
      expectedChallenge: challenge,
      expectedOrigin: rp.origins,
      expectedRPID: rp.rpID,
      credential: { id: cred.fields.CredentialId, publicKey: b64uDecode(cred.fields.PublicKey), counter: cred.fields.Counter ?? 0, transports: splitTransports(cred.fields.Transports) },
      requireUserVerification: true,
    });
  } catch {
    return deny();
  }
  if (!verified.verified) return deny();
  // The signature counter guards against a copied passkey: if it cannot be saved, the sign-in is refused.
  if (!(await updateRecords<PortalCredentialRow>(TABLES.portalCredentials(), [{ id: cred.id, fields: { Counter: verified.authenticationInfo.newCounter, LastUsedAt: iso(now) } }]))) {
    return fail("unavailable", "Sign-in is unavailable right now. Try again shortly.");
  }
  // Same guard as the password path: a reissue (or reset) or switch-off that lands after the checks above opens no session.
  const noted = await patchUserIf(user.id, { LastLoginAt: iso(now) }, [eq("Status", "active"), eq("MustChange", 0), eq("TotpEnabled", 1)], now);
  if (noted === null) return fail("unavailable", "Sign-in is unavailable right now. Try again shortly.");
  if (!noted) return deny();
  return { ok: true, token: await openSession(user.id, "full", "passkey", now), stage: "full" };
}

/** Where a session at this stage must go: the page for what is still to do. */
export function pathForStage(stage: SessionStage): string {
  switch (stage) {
    case "change-password":
      return "/portal/setup/password";
    case "totp-setup":
      return "/portal/setup/2fa";
    case "totp":
      return "/portal/verify";
    case "passkey-offer":
      return "/portal/setup/passkey";
    case "full":
      return "/portal";
  }
}
