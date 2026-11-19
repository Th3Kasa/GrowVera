import Link from "next/link";
import type { Metadata } from "next";
import { CheckCircle } from "@phosphor-icons/react/dist/ssr";
import { getStripe } from "@/lib/stripe";

export const metadata: Metadata = {
  title: "Payment received",
  robots: { index: false, follow: false },
};

/**
 * Stripe Checkout's success_url. Says only what is true for every payment:
 * the payment went through and the order is recorded (the webhook either
 * starts the audit or alerts the founder). It names no turnaround.
 */
export default async function SuccessPage({
  searchParams,
}: {
  searchParams: Promise<{ session_id?: string }>;
}) {
  const { session_id } = await searchParams;

  let email: string | null = null;
  const stripe = getStripe();
  if (stripe && session_id) {
    try {
      const session = await stripe.checkout.sessions.retrieve(session_id);
      email = session.customer_details?.email ?? null;
    } catch {
      // Invalid/expired session id: still show the generic confirmation.
    }
  }

  return (
    <div style={{ background: "var(--color-bg)", minHeight: "100dvh", display: "flex", alignItems: "center", justifyContent: "center", padding: "6rem 1.5rem" }}>
      <div style={{ maxWidth: "34rem", width: "100%", textAlign: "center", background: "var(--color-bg-card)", border: "1px solid var(--color-border)", borderRadius: "1.5rem", padding: "clamp(2rem, 5vw, 3.5rem)" }}>
        <div style={{ display: "inline-flex", marginBottom: "1.5rem" }}>
          <CheckCircle size={48} weight="fill" style={{ color: "var(--color-accent)" }} />
        </div>
        <h1 style={{ fontFamily: "var(--font-display), system-ui, sans-serif", fontSize: "clamp(1.75rem, 4vw, 2.5rem)", fontWeight: 900, color: "var(--color-text)", letterSpacing: "-0.03em", marginBottom: "0.75rem" }}>
          Payment received.
        </h1>
        <p style={{ fontSize: "1rem", color: "var(--color-text-muted)", lineHeight: 1.7, marginBottom: "2rem" }}>
          Your payment went through and your order has been recorded. We will contact you by email{email ? <> at <strong style={{ color: "var(--color-text)" }}>{email}</strong></> : null} about what happens next. This page does not promise a delivery time. Questions: <a href="mailto:help@growvera.com.au" style={{ color: "var(--color-accent)" }}>help@growvera.com.au</a>.
        </p>
        <Link
          href="/"
          style={{ background: "var(--color-accent)", color: "var(--color-on-accent)", padding: "0.75rem 1.5rem", borderRadius: 999, fontSize: "0.85rem", fontWeight: 700, textDecoration: "none" }}
        >
          Back to home
        </Link>
      </div>
    </div>
  );
}
