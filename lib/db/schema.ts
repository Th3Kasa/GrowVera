import { pgTable, text, timestamp } from "drizzle-orm/pg-core";

/**
 * Stripe entitlement state, one row per Stripe subscription. Written only by
 * the Stripe webhook (lib/subscriptions.ts) on the server.
 *
 * Row-level security is enabled with no policies: the table owner (the role
 * that runs the migrations and the app) bypasses RLS, while every other role,
 * such as a future Data API or client-facing role, is denied by default. Add
 * explicit policies before exposing this table to any non-owner role.
 */
export const subscriptions = pgTable("subscriptions", {
  stripeSubscriptionId: text("stripe_subscription_id").primaryKey(),
  stripeCustomerId: text("stripe_customer_id"),
  customerEmail: text("customer_email"),
  tier: text("tier"),
  // active | trialing | past_due | canceled | unpaid | incomplete | ...
  status: text("status").notNull(),
  currentPeriodEnd: timestamp("current_period_end", { withTimezone: true, mode: "date" }),
  updatedAt: timestamp("updated_at", { withTimezone: true, mode: "date" }).defaultNow().notNull(),
}).enableRLS();
