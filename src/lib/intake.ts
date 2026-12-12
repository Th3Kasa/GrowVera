/**
 * Intake rules for a free check or a paid audit. Trade and suburb are what the
 * audit questions are written from ("best plumber in Cronulla"), so a request
 * without them is rejected here and refused again by the delivery runner.
 * There are no defaults: an audit must never run for a guessed trade or suburb.
 */
import { normalizeWebsite } from "./website";

export const EMAIL_RE = /^[^@\s]+@[^@\s]+\.[^@\s]+$/;

export const INTAKE_FIELDS = ["name", "business", "suburb", "trade", "email", "phone", "website"] as const;
export type IntakeField = (typeof INTAKE_FIELDS)[number];
export type Intake = Record<IntakeField, string>;

export type IntakeResult = { ok: true; value: Intake } | { ok: false; error: string };

const clean = (value: unknown) => String(value ?? "").trim().slice(0, 300);

/** Which of trade and suburb are blank. Shared by the API routes and the delivery runner. */
export function missingTradeSuburb(trade: unknown, suburb: unknown): ("trade" | "suburb")[] {
  const missing: ("trade" | "suburb")[] = [];
  if (!clean(trade)) missing.push("trade");
  if (!clean(suburb)) missing.push("suburb");
  return missing;
}

export function missingMessage(missing: readonly string[]): string {
  return `Please add your ${missing.join(" and ")}.`;
}

/**
 * An Australian phone number: 10 digits starting 02, 03, 04, 07 or 08, written
 * with or without +61 / 61, spaces, dashes, dots or brackets.
 */
export function isAuPhone(raw: string): boolean {
  const digits = raw.trim().replace(/[\s\-.()]/g, "");
  if (!/^\+?\d+$/.test(digits)) return false;
  const local = digits.replace(/^\+?61/, "0");
  return /^0[23478]\d{8}$/.test(local);
}

/** An Australian number from isAuPhone() in international form (+61…), for booking-page prefill. "" if not valid. */
export function auPhoneE164(raw: string): string {
  if (!isAuPhone(raw)) return "";
  const local = raw.trim().replace(/[\s\-.()]/g, "").replace(/^\+?61/, "0");
  return `+61${local.slice(1)}`;
}

/**
 * Validate a request body. Business name, trade and suburb are required (the
 * result email and the founder use the business name). Website is optional:
 * many tradies have none, so it is checked only when given. Phone is optional
 * and checked as an Australian number when given. Email is required unless
 * `emailOptional` (Stripe Checkout collects it for a paid audit). The person's
 * name is required only with `requireName` (the free-check request; the paid
 * checkout leaves it to Stripe).
 */
export function validateIntake(body: Record<string, unknown>, opts: { emailOptional?: boolean; requireName?: boolean } = {}): IntakeResult {
  const v = Object.fromEntries(INTAKE_FIELDS.map((k) => [k, clean(body[k])])) as Intake;

  if (!v.business) return { ok: false, error: "Please add your business name." };
  const missing = missingTradeSuburb(v.trade, v.suburb);
  if (missing.length) return { ok: false, error: missingMessage(missing) };
  if (opts.requireName && !v.name) return { ok: false, error: "Please add your name." };

  if (v.email ? !EMAIL_RE.test(v.email) : !opts.emailOptional) return { ok: false, error: "Please add a valid email." };

  const site = v.website ? normalizeWebsite(v.website) : null;
  if (v.website && !site) return { ok: false, error: "Please add a valid website address, or leave it blank." };
  if (site) v.website = site;
  if (v.phone && !isAuPhone(v.phone)) return { ok: false, error: "Please add a valid Australian phone number, or leave it blank." };
  return { ok: true, value: v };
}
