/**
 * Crypto for the client portal (src/lib/portalAuth.ts). Web Crypto only, so it runs on Cloudflare Workers and in Node.
 *
 *  - Passwords: PBKDF2-HMAC-SHA256, 100,000 iterations (the most Workers allows), a random 16-byte salt per password.
 *  - Temporary passwords and recovery codes: random, from an alphabet without look-alike characters.
 *  - TOTP: RFC 6238 (SHA-1, 6 digits, 30 seconds), the setting every authenticator app supports. A step is accepted once.
 *  - The TOTP secret is stored AES-GCM encrypted under a key derived from PORTAL_SECRET; recovery codes and session
 *    tokens are stored as hashes. Nothing in this file logs.
 *
 * PORTAL_SECRET (a Worker secret, 32+ characters) is required; without it every function that needs it throws.
 */

const enc = new TextEncoder();
const dec = new TextDecoder();

export const PBKDF2_ITERATIONS = 100_000;
export const TEMP_PASSWORD_HOURS = 72;
export const RECOVERY_CODE_COUNT = 10;
export const TOTP_STEP_SECONDS = 30;

type Bytes = Uint8Array<ArrayBuffer>;
const bytes = (n: number): Bytes => crypto.getRandomValues(new Uint8Array(n));
const utf8 = (s: string): Bytes => enc.encode(s) as Bytes;

// ---------------------------------------------------------------- encodings

export function b64uEncode(buf: Uint8Array): string {
  let s = "";
  for (const b of buf) s += String.fromCharCode(b);
  return btoa(s).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
}

export function b64uDecode(s: string): Bytes {
  const pad = "=".repeat((4 - (s.length % 4)) % 4);
  const bin = atob(s.replace(/-/g, "+").replace(/_/g, "/") + pad);
  const out = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) out[i] = bin.charCodeAt(i);
  return out;
}

const hex = (buf: Uint8Array): string => [...buf].map((b) => b.toString(16).padStart(2, "0")).join("");

const B32 = "ABCDEFGHIJKLMNOPQRSTUVWXYZ234567";
export function base32Encode(buf: Uint8Array): string {
  let bits = 0;
  let value = 0;
  let out = "";
  for (const b of buf) {
    value = (value << 8) | b;
    bits += 8;
    while (bits >= 5) {
      out += B32[(value >>> (bits - 5)) & 31];
      bits -= 5;
    }
  }
  if (bits > 0) out += B32[(value << (5 - bits)) & 31];
  return out;
}

export function base32Decode(s: string): Bytes {
  const clean = s.toUpperCase().replace(/[\s=-]/g, "");
  let bits = 0;
  let value = 0;
  const out: number[] = [];
  for (const ch of clean) {
    const i = B32.indexOf(ch);
    if (i < 0) throw new Error("not base32");
    value = (value << 5) | i;
    bits += 5;
    if (bits >= 8) {
      out.push((value >>> (bits - 8)) & 255);
      bits -= 8;
    }
  }
  return new Uint8Array(out);
}

/** Constant-time comparison of two strings. */
export function safeEqual(a: string, b: string): boolean {
  const x = utf8(a);
  const y = utf8(b);
  let diff = x.length ^ y.length;
  for (let i = 0; i < Math.max(x.length, y.length); i++) diff |= (x[i] ?? 0) ^ (y[i] ?? 0);
  return diff === 0;
}

/** A random string of `len` characters from `alphabet`, without modulo bias. */
export function randomFrom(alphabet: string, len: number): string {
  const limit = 256 - (256 % alphabet.length);
  let out = "";
  while (out.length < len) {
    for (const b of bytes(len * 2)) {
      if (b < limit && out.length < len) out += alphabet[b % alphabet.length];
    }
  }
  return out;
}

// ---------------------------------------------------------------- secret, hashing

function pepper(): string {
  const s = process.env.PORTAL_SECRET || "";
  if (s.length < 32) throw new Error("PORTAL_SECRET is not set (a Worker secret of 32 or more characters)");
  return s;
}
export const portalSecretReady = (): boolean => (process.env.PORTAL_SECRET || "").length >= 32;

async function hmacKey(secret: string | Bytes): Promise<CryptoKey> {
  return crypto.subtle.importKey("raw", typeof secret === "string" ? utf8(secret) : secret, { name: "HMAC", hash: "SHA-256" }, false, ["sign"]);
}

/** HMAC-SHA256 of `message` under PORTAL_SECRET and a purpose label, base64url. */
export async function keyedHash(purpose: string, message: string): Promise<string> {
  const sig = await crypto.subtle.sign("HMAC", await hmacKey(pepper()), utf8(`${purpose}|${message}`));
  return b64uEncode(new Uint8Array(sig));
}

/** SHA-256 of a session token or similar high-entropy value, hex. */
export async function sha256Hex(message: string): Promise<string> {
  return hex(new Uint8Array(await crypto.subtle.digest("SHA-256", utf8(message))));
}

/** A new random token for a cookie (256 bits, base64url). */
export const newToken = (): string => b64uEncode(bytes(32));

async function pbkdf2(password: string, salt: Bytes, iterations: number): Promise<Uint8Array> {
  const key = await crypto.subtle.importKey("raw", utf8(password.normalize("NFKC")), "PBKDF2", false, ["deriveBits"]);
  return new Uint8Array(await crypto.subtle.deriveBits({ name: "PBKDF2", hash: "SHA-256", salt, iterations }, key, 256));
}

/** `pbkdf2$iterations$salt$hash` (base64url). */
export async function hashPassword(password: string, iterations = PBKDF2_ITERATIONS): Promise<string> {
  const salt = bytes(16);
  return `pbkdf2$${iterations}$${b64uEncode(salt)}$${b64uEncode(await pbkdf2(password, salt, iterations))}`;
}

export async function verifyPassword(password: string, stored: string): Promise<boolean> {
  const [scheme, it, salt, hash] = stored.split("$");
  const iterations = Number(it);
  if (scheme !== "pbkdf2" || !Number.isInteger(iterations) || iterations < 1 || iterations > 1_000_000 || !salt || !hash) return false;
  return safeEqual(b64uEncode(await pbkdf2(password, b64uDecode(salt), iterations)), hash);
}

/** A hash to check against when the username is unknown, so a miss takes as long as a hit. */
export const DUMMY_HASH = "pbkdf2$100000$AAAAAAAAAAAAAAAAAAAAAA$AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA";

export interface PasswordCheck {
  ok: boolean;
  problem?: string;
}
/**
 * The rule for a client's own password: 12 or more characters, some variety, and not containing their email address.
 * The part before the @ is only checked when it is 4 or more characters: a short one (j@example.com) would otherwise
 * forbid ordinary letters.
 */
export const LOCAL_PART_MIN = 4;
export function checkNewPassword(password: string, username: string): PasswordCheck {
  if (password.length < 12) return { ok: false, problem: "Use at least 12 characters." };
  if (password.length > 200) return { ok: false, problem: "That password is too long (200 characters at most)." };
  if (new Set(password).size < 5) return { ok: false, problem: "Use a password with more variety." };
  const u = username.trim().toLowerCase();
  const local = u.split("@")[0];
  const p = password.toLowerCase();
  if ((u && p.includes(u)) || (local.length >= LOCAL_PART_MIN && p.includes(local))) return { ok: false, problem: "Do not use your email address in your password." };
  return { ok: true };
}

const PW_ALPHABET = "ABCDEFGHJKMNPQRSTUVWXYZabcdefghjkmnpqrstuvwxyz23456789";
/** A temporary password such as `Hk7p-Qm3x-Vd9r-Tn4w` (16 characters, about 91 bits). */
export function generateTempPassword(): string {
  const raw = randomFrom(PW_ALPHABET, 16);
  return [0, 4, 8, 12].map((i) => raw.slice(i, i + 4)).join("-");
}

// ---------------------------------------------------------------- encrypted secrets (AES-GCM)

async function aesKey(): Promise<CryptoKey> {
  const raw = new Uint8Array(await crypto.subtle.sign("HMAC", await hmacKey(pepper()), utf8("growvera-portal-totp-key-v1")));
  return crypto.subtle.importKey("raw", raw, "AES-GCM", false, ["encrypt", "decrypt"]);
}

/** `iv.ciphertext` (base64url). */
export async function encryptSecret(plain: string): Promise<string> {
  const iv = bytes(12);
  const ct = new Uint8Array(await crypto.subtle.encrypt({ name: "AES-GCM", iv }, await aesKey(), utf8(plain)));
  return `${b64uEncode(iv)}.${b64uEncode(ct)}`;
}

export async function decryptSecret(stored: string): Promise<string | null> {
  const [iv, ct] = stored.split(".");
  if (!iv || !ct) return null;
  try {
    return dec.decode(await crypto.subtle.decrypt({ name: "AES-GCM", iv: b64uDecode(iv) }, await aesKey(), b64uDecode(ct)));
  } catch {
    return null;
  }
}

// ---------------------------------------------------------------- TOTP (RFC 6238)

export const newTotpSecret = (): string => base32Encode(bytes(20));

export async function totpCode(secretBase32: string, step: number): Promise<string> {
  const msg = new Uint8Array(8);
  new DataView(msg.buffer).setBigUint64(0, BigInt(step));
  const key = await crypto.subtle.importKey("raw", base32Decode(secretBase32), { name: "HMAC", hash: "SHA-1" }, false, ["sign"]);
  const h = new Uint8Array(await crypto.subtle.sign("HMAC", key, msg));
  const o = h[h.length - 1] & 15;
  const n = ((h[o] & 127) << 24) | (h[o + 1] << 16) | (h[o + 2] << 8) | h[o + 3];
  return String(n % 1_000_000).padStart(6, "0");
}

export const totpStepAt = (now: Date): number => Math.floor(now.getTime() / 1000 / TOTP_STEP_SECONDS);

/**
 * The accepted step for a code, or null. Allows one step either side for clock drift, and refuses a step at or before
 * `lastStep` so the same code cannot be used twice.
 */
export async function verifyTotp(secretBase32: string, code: string, now: Date, lastStep = 0): Promise<number | null> {
  const c = code.replace(/\s+/g, "");
  if (!/^\d{6}$/.test(c)) return null;
  const cur = totpStepAt(now);
  let hit: number | null = null;
  for (const step of [cur - 1, cur, cur + 1]) {
    // No early return: every candidate is checked, so timing does not say which step matched.
    if (safeEqual(await totpCode(secretBase32, step), c) && step > lastStep && (hit === null || step > hit)) hit = step;
  }
  return hit;
}

/** The otpauth:// link an authenticator app understands (also what a QR code would hold). */
export function otpauthUrl(secretBase32: string, account: string, issuer = "GrowVera"): string {
  const label = encodeURIComponent(`${issuer}:${account}`);
  return `otpauth://totp/${label}?secret=${secretBase32}&issuer=${encodeURIComponent(issuer)}&algorithm=SHA1&digits=6&period=${TOTP_STEP_SECONDS}`;
}

/** The secret in groups of four, for typing into an app. */
export const groupSecret = (s: string): string => s.replace(/(.{4})/g, "$1 ").trim();

// ---------------------------------------------------------------- recovery codes

const normaliseRecovery = (code: string): string => code.toUpperCase().replace(/[\s-]/g, "");

export interface RecoverySet {
  /** Shown to the client once. */
  codes: string[];
  /** Stored. */
  hashes: string[];
}
/** Ten codes such as `K7QX2-M9PTA` (10 characters, 50 bits each). */
export async function newRecoveryCodes(): Promise<RecoverySet> {
  const codes: string[] = [];
  for (let i = 0; i < RECOVERY_CODE_COUNT; i++) {
    const raw = randomFrom(B32, 10);
    codes.push(`${raw.slice(0, 5)}-${raw.slice(5)}`);
  }
  return { codes, hashes: await Promise.all(codes.map((c) => recoveryHash(c))) };
}

export const recoveryHash = (code: string): Promise<string> => keyedHash("recovery", normaliseRecovery(code));

/** The index of the stored hash a typed code matches, or -1. Checks every hash. */
export async function matchRecovery(code: string, hashes: string[]): Promise<number> {
  if (normaliseRecovery(code).length !== 10) return -1;
  const h = await recoveryHash(code);
  let at = -1;
  hashes.forEach((x, i) => {
    if (safeEqual(x, h)) at = i;
  });
  return at;
}
