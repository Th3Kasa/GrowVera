"use client";

import { useState } from "react";
import { ArrowRight, CheckCircle } from "@phosphor-icons/react";

type Mode = "free" | "buy";
type Status = "idle" | "submitting" | "done" | "error";

/**
 * The two entry points of the funnel, one form:
 *  - mode "free": Free AI Visibility Check → /api/lead → report by email in minutes
 *  - mode "buy":  Full AI Visibility Audit → /api/checkout → Stripe Checkout
 * No calls, no calendar: a bot-run business sells and delivers self-serve.
 */
export default function LeadForm({ mode = "free", priceLabel }: { mode?: Mode; priceLabel?: string }) {
  const [status, setStatus] = useState<Status>("idle");
  const [error, setError] = useState<string | null>(null);

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError(null);
    setStatus("submitting");
    const data = Object.fromEntries(new FormData(e.currentTarget).entries());
    try {
      const res = await fetch(mode === "free" ? "/api/lead" : "/api/checkout", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(mode === "free" ? data : { ...data, offer: "audit" }),
      });
      const body = (await res.json().catch(() => ({}))) as { url?: string; error?: string; queued?: boolean };
      if (!res.ok) throw new Error(body.error || "Something went wrong. Please try again.");
      // Never show "we're on it" for a request that wasn't stored.
      if (mode === "free" && body.queued === false) {
        throw new Error("We couldn't start your check just now. Please email contact.basemmorkos@gmail.com with your business name and suburb and we'll run it for you.");
      }
      if (mode === "buy") {
        if (!body.url) throw new Error("Checkout isn't available right now. Please try again shortly.");
        window.location.href = body.url;
        return;
      }
      setStatus("done");
    } catch (err) {
      setError((err as Error).message);
      setStatus("error");
    }
  }

  const field: React.CSSProperties = {
    width: "100%",
    background: "var(--color-bg-section)",
    border: "1px solid var(--color-border-strong)",
    borderRadius: "0.75rem",
    padding: "0.8rem 1rem",
    color: "var(--color-text)",
    fontSize: "0.95rem",
    outline: "none",
  };
  const label: React.CSSProperties = { fontSize: "0.78rem", color: "var(--color-text-muted)", marginBottom: "0.35rem", display: "block" };
  const id = (k: string) => `${mode}-${k}`;

  if (status === "done") {
    return (
      <div style={{ background: "var(--color-bg-card)", border: "1px solid var(--color-accent-border)", borderRadius: "1.25rem", padding: "2.5rem", textAlign: "center" }}>
        <CheckCircle size={40} weight="fill" style={{ color: "var(--color-accent)", marginBottom: "1rem" }} />
        <h3 style={{ fontFamily: "var(--font-cabinet), Outfit, sans-serif", fontSize: "1.4rem", fontWeight: 800, color: "var(--color-text)", marginBottom: "0.5rem" }}>We&apos;re asking the AI assistants now.</h3>
        <p style={{ color: "var(--color-text-muted)", fontSize: "0.95rem", lineHeight: 1.6 }}>
          Your free report will land in your inbox, usually within 15 minutes. Check spam if you don&apos;t see it.
        </p>
      </div>
    );
  }

  return (
    <form onSubmit={onSubmit} style={{ background: "var(--color-bg-card)", border: "1px solid var(--color-border)", borderRadius: "1.25rem", padding: "clamp(1.5rem, 4vw, 2.25rem)" }}>
      <div style={{ display: "grid", gap: "1rem", gridTemplateColumns: "repeat(auto-fit, minmax(min(100%, 13rem), 1fr))" }}>
        <div>
          <label style={label} htmlFor={id("business")}>Business name *</label>
          <input style={field} id={id("business")} name="business" required autoComplete="organization" />
        </div>
        <div>
          <label style={label} htmlFor={id("trade")}>What do you do? *</label>
          <input style={field} id={id("trade")} name="trade" required placeholder="e.g. Plumber, Electrician" />
        </div>
        <div>
          <label style={label} htmlFor={id("suburb")}>Main suburb *</label>
          <input style={field} id={id("suburb")} name="suburb" required placeholder="e.g. Cronulla NSW" />
        </div>
        <div>
          <label style={label} htmlFor={id("email")}>Email *</label>
          <input style={field} id={id("email")} name="email" type="email" required autoComplete="email" />
        </div>
      </div>
      <div style={{ marginTop: "1rem" }}>
        <label style={label} htmlFor={id("website")}>Website (if you have one)</label>
        <input style={field} id={id("website")} name="website" placeholder="yourbusiness.com.au" />
      </div>
      {/* honeypot */}
      <input type="text" name="company_url" tabIndex={-1} autoComplete="off" aria-hidden="true" style={{ position: "absolute", left: "-9999px", width: 1, height: 1, opacity: 0 }} />

      {error && <p role="alert" style={{ color: "var(--color-danger-light)", fontSize: "0.85rem", marginTop: "1rem" }}>{error}</p>}

      <button
        type="submit"
        disabled={status === "submitting"}
        className="inline-flex items-center justify-center gap-2"
        style={{ width: "100%", marginTop: "1.5rem", padding: "0.95rem 1.25rem", borderRadius: 999, fontSize: "0.9rem", fontWeight: 700, border: "none", background: "var(--color-accent)", color: "var(--color-on-accent)", cursor: status === "submitting" ? "wait" : "pointer" }}
      >
        {status === "submitting" ? (mode === "free" ? "Sending…" : "Opening secure checkout…") : mode === "free" ? <>Check my AI visibility, free <ArrowRight size={15} weight="bold" /></> : <>Buy the full audit{priceLabel ? ` · ${priceLabel}` : ""} <ArrowRight size={15} weight="bold" /></>}
      </button>
      <p style={{ fontSize: "0.72rem", color: "var(--color-text-faint)", textAlign: "center", marginTop: "0.85rem" }}>
        {mode === "free" ? "No call, no obligation. We comply with the Australian Spam Act 2003." : "Secure checkout by Stripe. Full refund if you're not happy."}
      </p>
    </form>
  );
}
