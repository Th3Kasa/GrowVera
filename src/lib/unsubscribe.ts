/**
 * Signed unsubscribe links for marketing email (Spam Act 2003, s18: every
 * commercial email needs a functional unsubscribe facility, honoured within 5
 * business days; we promise 2).
 *
 * Token: <base64url(normalised email)>.<issued-at, unix seconds>.<signature>
 * Signature: HMAC-SHA256(secret, "growvera-unsubscribe-v1\n<email>\n<iat>"),
 * base64url. Verified with a constant-time compare.
 *
 * Secret: UNSUBSCRIBE_SECRET. It may hold several comma-separated secrets: the
 * first signs new links, every one of them verifies, so the secret can be
 * rotated without breaking links already sent. Unset = no links can be made,
 * and src/lib/clientMail.ts refuses every marketing send (fail closed).
 *
 * Expiry: none, on purpose. The Act requires the facility to keep working for
 * at least 30 days after the message is sent, and people unsubscribe from old
 * mail months later. A leaked token can only remove that one address from
 * marketing (the person can opt in again), so a lifetime link carries little
 * risk. The issued-at time is kept for the record and to reject tokens dated
 * in the future.
 */
import { createHmac, timingSafeEqual } from "node:crypto";
import { SITE_URL } from "./site";

const CONTEXT = "growvera-unsubscribe-v1";
/** Allowed clock skew for a token dated in the future. */
const FUTURE_SKEW_SECONDS = 24 * 60 * 60;
const MAX_TOKEN_LENGTH = 600;

export function normaliseEmail(email: string): string {
  return email.trim().toLowerCase();
}

/** All configured secrets (first one signs). Empty when unset. */
export function unsubscribeSecrets(raw: string | undefined = process.env.UNSUBSCRIBE_SECRET): string[] {
  return (raw ?? "")
    .split(",")
    .map((s) => s.trim())
    .filter((s) => s.length > 0);
}

export function unsubscribeConfigured(raw?: string): boolean {
  return unsubscribeSecrets(raw).length > 0;
}

function sign(secret: string, email: string, iat: number): Buffer {
  return createHmac("sha256", secret).update(`${CONTEXT}\n${email}\n${iat}`).digest();
}

export function createUnsubscribeToken(email: string, opts: { secret?: string; now?: number } = {}): string {
  const secret = opts.secret ?? unsubscribeSecrets()[0];
  if (!secret) throw new Error("UNSUBSCRIBE_SECRET is not set");
  const normal = normaliseEmail(email);
  const iat = Math.floor((opts.now ?? Date.now()) / 1000);
  return `${Buffer.from(normal, "utf8").toString("base64url")}.${iat}.${sign(secret, normal, iat).toString("base64url")}`;
}

export type TokenCheck = { ok: true; email: string; issuedAt: number } | { ok: false; reason: "not_configured" | "malformed" | "bad_signature" | "future" };

export function verifyUnsubscribeToken(token: unknown, opts: { secrets?: string[]; now?: number } = {}): TokenCheck {
  const secrets = opts.secrets ?? unsubscribeSecrets();
  if (!secrets.length) return { ok: false, reason: "not_configured" };
  if (typeof token !== "string" || token.length === 0 || token.length > MAX_TOKEN_LENGTH) return { ok: false, reason: "malformed" };
  const parts = token.split(".");
  if (parts.length !== 3) return { ok: false, reason: "malformed" };
  const [emailPart, iatPart, sigPart] = parts;
  if (!/^[A-Za-z0-9_-]+$/.test(emailPart) || !/^\d{1,12}$/.test(iatPart) || !/^[A-Za-z0-9_-]{43}$/.test(sigPart)) return { ok: false, reason: "malformed" };
  const email = Buffer.from(emailPart, "base64url").toString("utf8");
  // Canonical form only: re-encoding must give back the same text.
  if (Buffer.from(email, "utf8").toString("base64url") !== emailPart) return { ok: false, reason: "malformed" };
  if (email !== normaliseEmail(email) || !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)) return { ok: false, reason: "malformed" };
  const iat = Number(iatPart);
  const got = Buffer.from(sigPart, "base64url");
  // Canonical encoding only, so a token cannot be altered and still verify.
  if (got.toString("base64url") !== sigPart) return { ok: false, reason: "malformed" };
  let match = false;
  for (const secret of secrets) {
    const want = sign(secret, email, iat);
    // Constant-time; lengths are equal (32 bytes) by the regex above.
    if (got.length === want.length && timingSafeEqual(got, want)) match = true;
  }
  if (!match) return { ok: false, reason: "bad_signature" };
  const now = Math.floor((opts.now ?? Date.now()) / 1000);
  if (iat > now + FUTURE_SKEW_SECONDS) return { ok: false, reason: "future" };
  return { ok: true, email, issuedAt: iat };
}

/**
 * Unsubscribe receipts: proof for the /unsubscribe page that POST /api/unsubscribe
 * has just recorded an opt-out (suppressed, or the founder alerted to add it by
 * hand). Only that handler issues one, so the page never tells someone who typed
 * "?status=done" that they are unsubscribed. Same secret, a separate context, so a
 * receipt can never be used as an unsubscribe link or the other way round.
 * Token: <base64url(email)>.<issued-at>.<HMAC-SHA256(secret, "growvera-unsubscribed-v1\n<email>\n<iat>")>.
 * It only has to survive the redirect, so it expires after an hour.
 */
const RECEIPT_CONTEXT = "growvera-unsubscribed-v1";
export const UNSUBSCRIBE_RECEIPT_TTL_SECONDS = 60 * 60;

function signReceipt(secret: string, email: string, iat: number): Buffer {
  return createHmac("sha256", secret).update(`${RECEIPT_CONTEXT}\n${email}\n${iat}`).digest();
}

/** A receipt for an address the API has just unsubscribed, or "" when no secret is configured. */
export function createUnsubscribeReceipt(email: string, opts: { secret?: string; now?: number } = {}): string {
  const secret = opts.secret ?? unsubscribeSecrets()[0];
  if (!secret) return "";
  const normal = normaliseEmail(email);
  const iat = Math.floor((opts.now ?? Date.now()) / 1000);
  return `${Buffer.from(normal, "utf8").toString("base64url")}.${iat}.${signReceipt(secret, normal, iat).toString("base64url")}`;
}

export type ReceiptCheck = { ok: true; email: string } | { ok: false; reason: "not_configured" | "malformed" | "bad_signature" | "expired" | "future" };

export function verifyUnsubscribeReceipt(token: unknown, opts: { secrets?: string[]; now?: number } = {}): ReceiptCheck {
  const secrets = opts.secrets ?? unsubscribeSecrets();
  if (!secrets.length) return { ok: false, reason: "not_configured" };
  if (typeof token !== "string" || token.length === 0 || token.length > MAX_TOKEN_LENGTH) return { ok: false, reason: "malformed" };
  const parts = token.split(".");
  if (parts.length !== 3) return { ok: false, reason: "malformed" };
  const [emailPart, iatPart, sigPart] = parts;
  if (!/^[A-Za-z0-9_-]+$/.test(emailPart) || !/^\d{1,12}$/.test(iatPart) || !/^[A-Za-z0-9_-]{43}$/.test(sigPart)) return { ok: false, reason: "malformed" };
  const email = Buffer.from(emailPart, "base64url").toString("utf8");
  if (Buffer.from(email, "utf8").toString("base64url") !== emailPart) return { ok: false, reason: "malformed" };
  if (email !== normaliseEmail(email) || !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)) return { ok: false, reason: "malformed" };
  const got = Buffer.from(sigPart, "base64url");
  if (got.toString("base64url") !== sigPart) return { ok: false, reason: "malformed" };
  const iat = Number(iatPart);
  let match = false;
  for (const secret of secrets) {
    const want = signReceipt(secret, email, iat);
    if (got.length === want.length && timingSafeEqual(got, want)) match = true;
  }
  if (!match) return { ok: false, reason: "bad_signature" };
  const now = Math.floor((opts.now ?? Date.now()) / 1000);
  if (iat > now + 300) return { ok: false, reason: "future" };
  if (now - iat > UNSUBSCRIBE_RECEIPT_TTL_SECONDS) return { ok: false, reason: "expired" };
  return { ok: true, email };
}

/** The page link that goes in the email footer (GET shows a confirm button). */
export function unsubscribePageUrl(token: string, origin: string = SITE_URL): string {
  return `${origin}/unsubscribe?t=${encodeURIComponent(token)}`;
}

/** The RFC 8058 one-click endpoint for the List-Unsubscribe header (POST unsubscribes). */
export function unsubscribeApiUrl(token: string, origin: string = SITE_URL): string {
  return `${origin}/api/unsubscribe?t=${encodeURIComponent(token)}`;
}

/** List-Unsubscribe (RFC 2369) + List-Unsubscribe-Post (RFC 8058) headers for one recipient. */
export function listUnsubscribeHeaders(token: string, mailto: string, origin: string = SITE_URL): Record<string, string> {
  return {
    "List-Unsubscribe": `<${unsubscribeApiUrl(token, origin)}>, <mailto:${mailto}?subject=unsubscribe>`,
    "List-Unsubscribe-Post": "List-Unsubscribe=One-Click",
  };
}

/** "pat@example.com" → "p**@example.com": enough for the person to recognise it. */
export function maskEmail(email: string): string {
  const [user, domain] = email.split("@");
  if (!domain) return "your address";
  return `${user.slice(0, 1)}${"*".repeat(Math.max(2, Math.min(user.length - 1, 6)))}@${domain}`;
}

/**
 * Qualify tokens: the link-free proof that the browser that just sent a
 * Scorecard request may add the optional answers to that same lead
 * (src/app/api/lead/qualify). Same secret as the unsubscribe links (no new env
 * var). Token: <base64url(LeadId)>.<issued-at, unix seconds>.<signature>.
 * Signature: HMAC-SHA256(secret, "lead-qualify-v1\n<LeadId>\n<iat>"), base64url.
 * Unlike unsubscribe links these expire after 24 hours.
 */
const QUALIFY_CONTEXT = "lead-qualify-v1";
export const QUALIFY_TOKEN_TTL_SECONDS = 24 * 60 * 60;
const LEAD_ID_RE = /^[A-Za-z0-9_-]{1,64}$/;

function signQualify(secret: string, leadId: string, iat: number): Buffer {
  return createHmac("sha256", secret).update(`${QUALIFY_CONTEXT}\n${leadId}\n${iat}`).digest();
}

/** A qualify token for one lead, or "" when no secret is configured (the form then skips the optional questions). */
export function createQualifyToken(leadId: string, opts: { secret?: string; now?: number } = {}): string {
  const secret = opts.secret ?? unsubscribeSecrets()[0];
  if (!secret || !LEAD_ID_RE.test(leadId)) return "";
  const iat = Math.floor((opts.now ?? Date.now()) / 1000);
  return `${Buffer.from(leadId, "utf8").toString("base64url")}.${iat}.${signQualify(secret, leadId, iat).toString("base64url")}`;
}

export type QualifyTokenCheck = { ok: true; leadId: string } | { ok: false; reason: "not_configured" | "malformed" | "bad_signature" | "expired" | "future" };

export function verifyQualifyToken(token: unknown, opts: { secrets?: string[]; now?: number } = {}): QualifyTokenCheck {
  const secrets = opts.secrets ?? unsubscribeSecrets();
  if (!secrets.length) return { ok: false, reason: "not_configured" };
  if (typeof token !== "string" || token.length === 0 || token.length > MAX_TOKEN_LENGTH) return { ok: false, reason: "malformed" };
  const parts = token.split(".");
  if (parts.length !== 3) return { ok: false, reason: "malformed" };
  const [idPart, iatPart, sigPart] = parts;
  if (!/^[A-Za-z0-9_-]+$/.test(idPart) || !/^\d{1,12}$/.test(iatPart) || !/^[A-Za-z0-9_-]{43}$/.test(sigPart)) return { ok: false, reason: "malformed" };
  const leadId = Buffer.from(idPart, "base64url").toString("utf8");
  if (!LEAD_ID_RE.test(leadId) || Buffer.from(leadId, "utf8").toString("base64url") !== idPart) return { ok: false, reason: "malformed" };
  const got = Buffer.from(sigPart, "base64url");
  if (got.toString("base64url") !== sigPart) return { ok: false, reason: "malformed" };
  const iat = Number(iatPart);
  let match = false;
  for (const secret of secrets) {
    const want = signQualify(secret, leadId, iat);
    if (got.length === want.length && timingSafeEqual(got, want)) match = true;
  }
  if (!match) return { ok: false, reason: "bad_signature" };
  const now = Math.floor((opts.now ?? Date.now()) / 1000);
  if (iat > now + 300) return { ok: false, reason: "future" };
  if (now - iat > QUALIFY_TOKEN_TTL_SECONDS) return { ok: false, reason: "expired" };
  return { ok: true, leadId };
}
