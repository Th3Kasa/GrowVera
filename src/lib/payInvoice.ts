import type Stripe from "stripe";
import { EMAIL_RE } from "./intake";
import { MONTH_OPTIONS, UPFRONT_OPTIONS } from "./payInvoiceOptions";

/**
 * Pay Invoice (owner request, 20 Dec 2026): /pay-invoice, /pay-invoice/full and /pay-invoice/instalments.
 *
 * Paying in full always pays the Stripe invoice itself, through that invoice's own client secret. Never create a
 * separate payment for a typed amount: the invoice would stay open and Stripe could charge the client again.
 */
export const PAY_INVOICE = {
  hub: "/pay-invoice",
  full: "/pay-invoice/full",
  instalments: "/pay-invoice/instalments",
} as const;

/** Off (pages 404, no footer link) unless PAY_INVOICE_ENABLED is "1" or "true". Always on in local development. */
export function payInvoiceEnabled(raw: string | undefined = process.env.PAY_INVOICE_ENABLED): boolean {
  return raw === "1" || raw === "true" || process.env.NODE_ENV === "development";
}

export const NO_MATCH = "We couldn't match those details to an unpaid invoice. Check the amount and the invoice number on your invoice, or email help@growvera.com.au.";
export const NOT_CONNECTED = "Card payment isn't available here right now. Please use the Pay link in your invoice email, or email help@growvera.com.au.";

/** "1,250.50" or "$1250.5" to cents. Null when it isn't a positive amount with at most two decimals. */
export function parseAmount(raw: unknown): number | null {
  const s = String(raw ?? "").replace(/[$,\s]/g, "");
  if (!/^\d{1,7}(\.\d{1,2})?$/.test(s)) return null;
  const [dollars, cents = ""] = s.split(".");
  const total = Number(dollars) * 100 + Number(cents.padEnd(2, "0"));
  return total > 0 ? total : null;
}

/** Letters, digits and hyphens only, so the value is safe inside a Stripe search query. */
export function parseInvoiceNumber(raw: unknown): string | null {
  const s = String(raw ?? "").trim().replace(/^#/, "").toUpperCase();
  return /^[A-Z0-9][A-Z0-9-]{2,39}$/.test(s) ? s : null;
}

export const formatAud = (cents: number): string => new Intl.NumberFormat("en-AU", { style: "currency", currency: "AUD" }).format(cents / 100);

export type Payable = { clientSecret: string } | { hostedUrl: string };
type InvoiceApi = { invoices: Pick<Stripe["invoices"], "search" | "retrieve"> };

/** The open AUD invoice with this number and exactly this much left to pay, or null. Callers give one message for every miss. */
export async function findPayable(stripe: InvoiceApi, number: string, cents: number): Promise<Payable | null> {
  const found = await stripe.invoices.search({ query: `number:"${number}"`, limit: 2 });
  if (found.data.length !== 1 || !found.data[0].id) return null;
  // Search results can be a minute old, so read the invoice again before handing out its secret.
  const invoice = await stripe.invoices.retrieve(found.data[0].id, { expand: ["confirmation_secret"] });
  if (invoice.number?.toUpperCase() !== number || invoice.status !== "open" || invoice.currency !== "aud" || invoice.amount_remaining !== cents) return null;
  if (invoice.confirmation_secret?.client_secret) return { clientSecret: invoice.confirmation_secret.client_secret };
  return invoice.hosted_invoice_url ? { hostedUrl: invoice.hosted_invoice_url } : null;
}

export type InstalmentRequest = { number: string; cents: number; months: string; upfront: string; name: string; email: string };

/** A request only: it takes no payment and agrees no terms. */
export function parseInstalmentRequest(body: Record<string, unknown>): { ok: true; value: InstalmentRequest } | { ok: false; error: string } {
  const text = (key: string) => String(body[key] ?? "").replace(/\s+/g, " ").trim();
  const number = parseInvoiceNumber(body.invoice);
  if (!number) return { ok: false, error: "Enter the invoice number as it appears on your invoice." };
  const cents = parseAmount(body.amount);
  if (!cents) return { ok: false, error: "Enter the invoice amount in dollars, for example 1250.00." };
  const months = text("months");
  if (!(MONTH_OPTIONS as readonly string[]).includes(months)) return { ok: false, error: "Choose how many months you'd like." };
  const upfront = text("upfront");
  if (!(UPFRONT_OPTIONS as readonly string[]).includes(upfront)) return { ok: false, error: "Choose whether you'd like to pay some up front." };
  const name = text("name");
  if (!name || name.length > 100) return { ok: false, error: "Enter your name." };
  const email = text("email");
  if (!EMAIL_RE.test(email) || email.length > 200) return { ok: false, error: "Enter a valid email address." };
  return { ok: true, value: { number, cents, months, upfront, name, email } };
}

const WINDOW_MS = 10 * 60 * 1000;
const MAX_TRIES = 10;
const tries = new Map<string, number[]>();

/**
 * Ten tries per address every ten minutes. Memory only, so each server instance counts on its own: a Cloudflare
 * rate-limiting rule on /api/pay-invoice/ is needed as well before this goes live.
 */
export function tooManyTries(key: string, now = Date.now()): boolean {
  if (tries.size > 5000) tries.clear();
  const recent = (tries.get(key) ?? []).filter((t) => now - t < WINDOW_MS);
  if (recent.length >= MAX_TRIES) return true;
  tries.set(key, [...recent, now]);
  return false;
}

export const TOO_MANY = "That's a lot of tries in a short time. Please wait ten minutes, or email help@growvera.com.au.";

export const callerIp = (headers: Headers): string => headers.get("cf-connecting-ip") || (headers.get("x-forwarded-for") ?? "").split(",")[0].trim() || "unknown";
