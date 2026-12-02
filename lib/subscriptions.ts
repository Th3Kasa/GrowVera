/**
 * Entitlement persistence. Upserts Stripe subscription state into the Neon
 * Postgres `subscriptions` table via Drizzle (schema: lib/db/schema.ts,
 * migrations: ./drizzle). If DATABASE_URL is absent, it logs a redacted record
 * instead, so the webhook works end-to-end in dev before the database is wired
 * up.
 *
 * Invalid input and database failures throw, so the Stripe webhook answers 5xx
 * and Stripe retries the event. Logs and thrown errors never include the full
 * customer email, the query parameters or the connection string.
 */
import { sql } from "drizzle-orm";
import { getDb } from "./db";
import { subscriptions } from "./db/schema";

export interface SubscriptionRecord {
  stripe_subscription_id: string;
  stripe_customer_id?: string | null;
  customer_email?: string | null;
  tier?: string | null;
  status: string;
  current_period_end?: string | null;
}

export async function upsertSubscription(record: SubscriptionRecord): Promise<void> {
  const subscriptionId = requireNonEmpty(record.stripe_subscription_id, "stripe_subscription_id");
  const status = requireNonEmpty(record.status, "status");
  const currentPeriodEnd = parseIsoDateTime(record.current_period_end, "current_period_end");

  const db = getDb();
  if (!db) {
    // Fail closed in production: a 5xx makes Stripe keep retrying, so no
    // entitlement change is silently dropped while DATABASE_URL is missing.
    if (process.env.NODE_ENV === "production") {
      throw new Error("[subscriptions] DATABASE_URL is not set");
    }
    console.warn("[subscriptions] (DATABASE_URL not set) would upsert:", {
      ...record,
      customer_email: redactEmail(record.customer_email),
    });
    return;
  }

  try {
    await db
      .insert(subscriptions)
      .values({
        stripeSubscriptionId: subscriptionId,
        stripeCustomerId: record.stripe_customer_id ?? null,
        customerEmail: record.customer_email ?? null,
        tier: record.tier ?? null,
        status,
        currentPeriodEnd,
      })
      .onConflictDoUpdate({
        target: subscriptions.stripeSubscriptionId,
        set: {
          status,
          // Some events carry only part of the record (customer.subscription.*
          // has no email), so a null never overwrites a known value.
          stripeCustomerId: sql`coalesce(excluded.stripe_customer_id, ${subscriptions.stripeCustomerId})`,
          customerEmail: sql`coalesce(excluded.customer_email, ${subscriptions.customerEmail})`,
          tier: sql`coalesce(excluded.tier, ${subscriptions.tier})`,
          currentPeriodEnd: sql`coalesce(excluded.current_period_end, ${subscriptions.currentPeriodEnd})`,
          updatedAt: sql`now()`,
        },
      });
  } catch (err) {
    console.error(`[subscriptions] upsert failed for ${subscriptionId}:`, describeDbError(err));
    throw new Error(`[subscriptions] upsert failed for ${subscriptionId}`);
  }
}

/** True when the subscription status grants product access. */
export function isEntitled(status: string | null | undefined): boolean {
  return status === "active" || status === "trialing";
}

function requireNonEmpty(value: unknown, field: string): string {
  if (typeof value !== "string" || value.trim() === "") {
    throw new TypeError(`[subscriptions] ${field} must be a non-empty string`);
  }
  return value;
}

const ISO_DATE_TIME =
  /^(\d{4})-(\d{2})-(\d{2})T(\d{2}):(\d{2}):(\d{2})(?:\.\d{1,9})?(?:Z|[+-](\d{2}):(\d{2}))$/;

/**
 * Accepts null/undefined (no value) or an ISO 8601 date-time with an explicit
 * offset, e.g. 2026-12-02T00:00:00.000Z. Rejects anything else, including
 * dates that JavaScript would silently roll over (2026-02-30 -> 2026-03-02).
 */
function parseIsoDateTime(value: unknown, field: string): Date | null {
  if (value === null || value === undefined) return null;
  const match = typeof value === "string" ? ISO_DATE_TIME.exec(value) : null;
  if (match) {
    const [year, month, day, hour, minute, second] = match.slice(1, 7).map(Number);
    const offsetHour = match[7] === undefined ? 0 : Number(match[7]);
    const offsetMinute = match[8] === undefined ? 0 : Number(match[8]);
    const date = new Date(match[0]);
    if (
      month >= 1 &&
      month <= 12 &&
      day >= 1 &&
      day <= daysInMonth(year, month) &&
      hour <= 23 &&
      minute <= 59 &&
      second <= 59 &&
      offsetHour <= 23 &&
      offsetMinute <= 59 &&
      !Number.isNaN(date.getTime())
    ) {
      return date;
    }
  }
  throw new TypeError(
    `[subscriptions] ${field} must be an ISO 8601 date-time with a timezone offset, e.g. 2026-12-02T00:00:00.000Z`,
  );
}

function daysInMonth(year: number, month: number): number {
  const date = new Date(0);
  date.setUTCFullYear(year, month, 0); // day 0 of the next month = last day of `month`
  return date.getUTCDate();
}

/** "jane.doe@example.com" -> "j***@e***.com". Enough to correlate, not to identify. */
function redactEmail(email: string | null | undefined): string | null {
  if (email === null || email === undefined || email === "") return null;
  const at = email.lastIndexOf("@");
  if (at <= 0 || at === email.length - 1) return "[redacted]";
  const domain = email.slice(at + 1);
  const dot = domain.lastIndexOf(".");
  const tld = dot > 0 ? domain.slice(dot) : "";
  return `${email[0]}***@${domain[0]}***${tld}`;
}

const CONNECTION_STRING = /postgres(?:ql)?:\/\/[^\s"'<>]+/gi;
const EMAIL = /[^\s@"'<>(),;:]+@[^\s@"'<>(),;:]+\.[^\s@"'<>(),;:]+/g;

/** Removes connection strings (they contain the password) and emails from log text. */
function scrub(text: string): string {
  return text
    .replace(CONNECTION_STRING, "[redacted connection string]")
    .replace(EMAIL, (email) => redactEmail(email) ?? "[redacted]");
}

function describeDbError(err: unknown): string {
  // Describe the driver error, not Drizzle's wrapper: DrizzleQueryError's own
  // message embeds every bound parameter. scrub() is the safety net for the rest.
  const source = err instanceof Error && err.cause instanceof Error ? err.cause : err;
  if (!(source instanceof Error)) return "unknown database error";
  const code = (source as { code?: unknown }).code;
  return scrub(`${source.name}: ${source.message}${typeof code === "string" ? ` [${code}]` : ""}`);
}
