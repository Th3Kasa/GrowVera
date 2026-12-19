"use client";

import { useEffect, useRef, useState, type CSSProperties, type FormEvent, type ReactNode } from "react";
import { MONTH_OPTIONS, UPFRONT_OPTIONS } from "@/lib/payInvoiceOptions";
import Logo from "@/components/Logo";
import { PayError, PayField, payButton, payHeading, payText } from "./ui";

const box = "h-11 w-full rounded-[0.3rem] border border-[#798380] bg-white px-3 text-[16px] text-[color:var(--color-text)] outline-none focus:border-[#0f5132] focus:ring-2 focus:ring-[#0f5132]/25";
const card: CSSProperties = { maxWidth: "24rem", marginInline: "auto", overflow: "hidden", background: "#fff", borderRadius: "0.75rem", boxShadow: "0 6px 28px rgba(20, 26, 24, 0.14)" };

function Field({ id, label, children }: { id: string; label: string; children: ReactNode }) {
  return (
    <div style={{ marginTop: "1.15rem" }}>
      <label htmlFor={id} style={{ display: "block", marginBottom: "0.35rem", fontSize: "0.875rem", fontWeight: 600, color: "var(--ink-700)" }}>{label}</label>
      {children}
    </div>
  );
}

/** The slanted strip at the card's foot, as on the page this one is modelled on. */
function Foot({ children }: { children: ReactNode }) {
  return <div style={{ marginTop: "0.5rem", padding: "2.6rem 1.6rem 1.3rem", background: "var(--color-accent)", clipPath: "polygon(0 1.6rem, 100% 0, 100% 100%, 0 100%)", color: "#fff", fontSize: "0.875rem", lineHeight: 1.5 }}>{children}</div>;
}

/** Asks GrowVera for instalments. No payment happens here and nothing is agreed until GrowVera replies. */
export default function InstalmentForm() {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [sent, setSent] = useState(false);
  const heading = useRef<HTMLHeadingElement>(null);

  useEffect(() => {
    if (sent) heading.current?.focus();
  }, [sent]);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (busy) return;
    const body = Object.fromEntries(new FormData(event.currentTarget));
    setBusy(true);
    setError("");
    try {
      const res = await fetch("/api/pay-invoice/instalments", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) });
      const json = (await res.json()) as { sent?: boolean; error?: string };
      if (res.ok && json.sent) setSent(true);
      else setError(json.error || "Something went wrong. Please try again.");
    } catch {
      setError("We couldn't reach the server. Check your connection and try again.");
    }
    setBusy(false);
  }

  if (sent) {
    return (
      <div style={card}>
        <div style={{ padding: "1.6rem" }}>
          <h1 ref={heading} tabIndex={-1} style={{ ...payHeading, outline: "none" }}>Request sent</h1>
          <p style={payText}>Thanks. We&apos;ll check your invoice and reply by email with the payment dates and amounts for you to agree to.</p>
        </div>
        <Foot>Nothing has been charged.</Foot>
      </div>
    );
  }

  return (
    <form onSubmit={submit} style={card}>
      <div style={{ padding: "1.6rem 1.6rem 1rem" }}>
        <div className="flex justify-center" style={{ paddingTop: "0.75rem" }}><Logo size="lg" dark /></div>
        <h1 style={{ margin: "1.6rem auto 1.4rem", maxWidth: "17rem", textAlign: "center", fontSize: "1rem", fontWeight: 500, lineHeight: 1.45, color: "var(--color-text)" }}>Split your invoice with a simple instalment plan</h1>
        <PayField id="invoice" label="Invoice Number" maxLength={40} autoComplete="off" autoCapitalize="characters" spellCheck={false} />
        <div style={{ marginTop: "0.75rem" }}><PayField id="amount" label="Invoice Amount ($)" suffix="AUD" maxLength={14} inputMode="decimal" autoComplete="off" /></div>
        <Field id="months" label="Over how many months would you like to pay?">
          <select id="months" name="months" defaultValue={MONTH_OPTIONS[2]} className={box}>{MONTH_OPTIONS.map((o) => <option key={o}>{o}</option>)}</select>
        </Field>
        <Field id="upfront" label="Would you like to pay any extra up front?">
          <select id="upfront" name="upfront" defaultValue={UPFRONT_OPTIONS[0]} className={box}>{UPFRONT_OPTIONS.map((o) => <option key={o}>{o}</option>)}</select>
        </Field>
        <div style={{ marginTop: "1.15rem" }}><PayField id="name" label="Your Name" maxLength={100} autoComplete="name" /></div>
        <div style={{ marginTop: "0.75rem" }}><PayField id="email" label="Email" type="email" maxLength={200} autoComplete="email" /></div>
        <input type="text" name="company_url" tabIndex={-1} autoComplete="off" aria-hidden="true" style={{ position: "absolute", left: "-9999px" }} />
        {error ? <PayError>{error}</PayError> : null}
        <button type="submit" disabled={busy} aria-busy={busy} className="gv-btn gv-btn--block" style={{ ...payButton, textTransform: "none", letterSpacing: 0, fontSize: "1rem", marginTop: "1.5rem" }}>{busy ? "Sending…" : "Send request"}</button>
      </div>
      <Foot>No payment is taken on this page. We&apos;ll email you the dates and amounts to agree to first.</Foot>
    </form>
  );
}
