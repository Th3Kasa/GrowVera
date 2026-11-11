/**
 * Intake rules for a free check or a paid audit. Trade and suburb are what the
 * audit questions are written from ("best plumber in Cronulla"), so a request
 * without them is rejected here and refused again by the delivery runner.
 * There are no defaults: an audit must never run for a guessed trade or suburb.
 */
import { normalizeWebsite, websiteLabel } from "./website";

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
 * Validate a request body. Trade, suburb and either a website or a business
 * name are required. Email is required unless `emailOptional` (Stripe Checkout
 * collects it for a paid audit).
 */
export function validateIntake(body: Record<string, unknown>, opts: { emailOptional?: boolean } = {}): IntakeResult {
  const v = Object.fromEntries(INTAKE_FIELDS.map((k) => [k, clean(body[k])])) as Intake;

  const missing = missingTradeSuburb(v.trade, v.suburb);
  if (missing.length) return { ok: false, error: missingMessage(missing) };

  if (v.email ? !EMAIL_RE.test(v.email) : !opts.emailOptional) return { ok: false, error: "Please add a valid email." };

  const site = v.website ? normalizeWebsite(v.website) : null;
  if (v.website && !site) return { ok: false, error: "Please add a valid website URL." };
  if (!site && !v.business) return { ok: false, error: "Please add your website URL, or your business name." };
  if (site) v.website = site;
  // Result emails use the business name. A website-only request keeps the hostname so the subject stays specific.
  if (!v.business && site) v.business = websiteLabel(site);
  return { ok: true, value: v };
}
