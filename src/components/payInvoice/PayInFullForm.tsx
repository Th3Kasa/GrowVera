"use client";

import { useEffect, useRef, useState, type FormEvent } from "react";
import { PayError, PayField, PayLabel, payButton, payCard, payHeading, payText } from "./ui";
import { loadStripe, type StripeClient, type StripeElement, type StripeElements } from "./stripeJs";

const APPEARANCE = {
  theme: "stripe",
  variables: { colorPrimary: "#0f5132", colorText: "#141a18", colorTextSecondary: "#5c6663", colorDanger: "#b42318", borderRadius: "4px", fontSizeBase: "16px" },
};
const BOX_FAILED = "The secure card form didn't load. Please refresh the page, or use the Pay link in your invoice email.";
// Anything other than a card or typing mistake: the payment may have gone through, so don't invite a second one.
const UNSURE = "We couldn't confirm that payment. Before you try again, check with your bank or email help@growvera.com.au.";

type Finished = "succeeded" | "processing";

/**
 * 1. Both fields filled: the server matches them to an open invoice and returns that invoice's own client secret.
 * 2. Stripe's email and card boxes open here. GrowVera never sees the card number.
 * 3. Editing either field closes the boxes, so a card can only pay the invoice shown.
 */
export default function PayInFullForm({ publishableKey }: { publishableKey: string }) {
  const [amount, setAmount] = useState("");
  const [invoice, setInvoice] = useState("");
  const [secret, setSecret] = useState("");
  const [hostedUrl, setHostedUrl] = useState("");
  const [busy, setBusy] = useState<"" | "checking" | "paying">("");
  const [boxReady, setBoxReady] = useState(false);
  const [error, setError] = useState("");
  const [finished, setFinished] = useState<Finished | null>(null);

  const emailBox = useRef<HTMLDivElement>(null);
  const cardBox = useRef<HTMLDivElement>(null);
  const live = useRef<{ stripe: StripeClient; elements: StripeElements } | null>(null);
  const lookupId = useRef(0);
  const lastTried = useRef("");
  const heading = useRef<HTMLHeadingElement>(null);

  // Some cards send the client to their bank and back. Stripe adds the payment's secret to the address: read it, then remove it.
  useEffect(() => {
    const returned = new URLSearchParams(window.location.search).get("payment_intent_client_secret");
    if (!returned) return;
    window.history.replaceState(null, "", window.location.pathname);
    if (!publishableKey) return;
    loadStripe(publishableKey)
      .then((stripe) => stripe.retrievePaymentIntent(returned))
      .then(({ paymentIntent }) => {
        const status = paymentIntent?.status;
        if (status === "succeeded" || status === "processing") setFinished(status);
        else if (status === "requires_payment_method") setError("That payment didn't go through and nothing was charged. Please try again or use another card.");
        else setError(UNSURE);
      })
      .catch(() => setError(UNSURE));
  }, [publishableKey]);

  useEffect(() => {
    if (!secret) return;
    let current = true;
    const mounted: StripeElement[] = [];
    loadStripe(publishableKey)
      .then((stripe) => {
        if (!current || !emailBox.current || !cardBox.current) return;
        const elements = stripe.elements({ clientSecret: secret, appearance: APPEARANCE });
        const email = elements.create("linkAuthentication");
        const card = elements.create("payment");
        mounted.push(email, card);
        card.on("ready", () => current && setBoxReady(true));
        card.on("loaderror", () => current && setError(BOX_FAILED));
        email.mount(emailBox.current);
        card.mount(cardBox.current);
        live.current = { stripe, elements };
      })
      .catch(() => current && setError(BOX_FAILED));
    return () => {
      current = false;
      live.current = null;
      setBoxReady(false);
      mounted.forEach((element) => element.destroy());
    };
  }, [secret, publishableKey]);

  useEffect(() => {
    if (finished) heading.current?.focus();
  }, [finished]);

  function edit(set: (value: string) => void, value: string) {
    set(value);
    lookupId.current++; // an answer for the old details must not open the card boxes
    setSecret("");
    setHostedUrl("");
    setError("");
    setBusy("");
  }

  async function lookup() {
    const id = ++lookupId.current;
    lastTried.current = `${amount}|${invoice}`;
    setBusy("checking");
    setError("");
    try {
      const res = await fetch("/api/pay-invoice/lookup", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ amount, invoice }) });
      const json = (await res.json()) as { clientSecret?: string; hostedUrl?: string; error?: string };
      if (id !== lookupId.current) return;
      if (json.clientSecret) setSecret(json.clientSecret);
      else if (json.hostedUrl) setHostedUrl(json.hostedUrl);
      else setError(json.error || "Something went wrong. Please try again.");
    } catch {
      if (id === lookupId.current) setError("We couldn't reach the server. Check your connection and try again.");
    }
    if (id === lookupId.current) setBusy("");
  }

  function lookupOnBlur() {
    if (publishableKey && amount.trim() && invoice.trim() && !secret && !busy && lastTried.current !== `${amount}|${invoice}`) void lookup();
  }

  async function submit(event: FormEvent) {
    event.preventDefault();
    if (busy) return;
    if (!secret) return void lookup();
    if (!live.current || !boxReady) return;
    setBusy("paying");
    setError("");
    try {
      const { stripe, elements } = live.current;
      const { error: failed, paymentIntent } = await stripe.confirmPayment({
        elements,
        confirmParams: { return_url: `${window.location.origin}/pay-invoice/full` },
        redirect: "if_required",
      });
      if (paymentIntent?.status === "succeeded" || paymentIntent?.status === "processing") setFinished(paymentIntent.status);
      else if (failed?.type === "card_error" || failed?.type === "validation_error") setError(failed.message || "Please check your card details.");
      else setError(UNSURE);
    } catch {
      setError(UNSURE);
    }
    setBusy("");
  }

  const card = { ...payCard, maxWidth: "50.625rem", marginInline: "auto" };

  if (finished) {
    return (
      <div className="p-5 md:p-[1.875rem]" style={card}>
        <h1 ref={heading} tabIndex={-1} style={{ ...payHeading, outline: "none" }}>{finished === "succeeded" ? "Payment received" : "Payment processing"}</h1>
        <p style={payText}>
          {finished === "succeeded"
            ? "Thank you. Your payment has gone through and your invoice is paid."
            : "Your bank is still processing this payment, so please don't pay again."}{" "}
          If you have a question about it, email <a href="mailto:help@growvera.com.au" className="underline">help@growvera.com.au</a>.
        </p>
      </div>
    );
  }

  return (
    <form onSubmit={submit} className="p-5 md:p-[1.875rem]" style={card}>
      <h1 style={payHeading}>Pay Your Invoice in Full</h1>
      <p style={payText}>Please enter your invoice details below and proceed to make the payment.</p>

      <div className="grid gap-6 sm:grid-cols-2 sm:gap-7" style={{ marginTop: "1.9rem" }}>
        <PayField id="amount" label="Invoice Amount ($)" suffix="AUD" inputMode="decimal" autoComplete="off" maxLength={14} value={amount} disabled={busy === "paying"} onChange={(e) => edit(setAmount, e.target.value)} onBlur={lookupOnBlur} />
        <PayField id="invoice" label="Invoice Number" autoComplete="off" autoCapitalize="characters" spellCheck={false} maxLength={40} value={invoice} disabled={busy === "paying"} onChange={(e) => edit(setInvoice, e.target.value)} onBlur={lookupOnBlur} />
      </div>

      <div style={{ marginTop: "1.9rem" }}>
        <PayLabel>Credit / Debit Card</PayLabel>
        {secret ? (
          <div key={secret} style={{ marginTop: "0.75rem" }}>
            {!boxReady && !error ? <p role="status" style={{ ...payText, margin: "0 0 0.75rem" }}>Opening the secure card form…</p> : null}
            <div ref={emailBox} />
            <div ref={cardBox} style={{ marginTop: "0.75rem" }} />
          </div>
        ) : (
          <div role="status" style={{ marginTop: "0.75rem", padding: "1.1rem 1rem", border: "1px solid var(--color-border)", borderRadius: "0.25rem", background: "var(--color-bg)", fontSize: "0.95rem", lineHeight: 1.5, color: "var(--color-text-muted)" }}>
            {busy === "checking" ? (
              "Checking your invoice…"
            ) : hostedUrl ? (
              <>We found your invoice. <a href={hostedUrl} className="font-semibold underline" style={{ color: "var(--color-accent)" }}>Pay it on Stripe&apos;s secure page</a>.</>
            ) : (
              "Your card form opens here once we've found your invoice."
            )}
          </div>
        )}
      </div>

      {error ? <PayError>{error}</PayError> : null}
      {hostedUrl ? null : (
        <button type="submit" className="gv-btn" aria-busy={busy !== ""} disabled={busy !== "" || (secret !== "" && !boxReady)} style={{ ...payButton, textTransform: "none", letterSpacing: 0, marginTop: "1.6rem" }}>
          {busy === "paying" ? "Paying…" : "Pay Invoice Now"}
        </button>
      )}
    </form>
  );
}
