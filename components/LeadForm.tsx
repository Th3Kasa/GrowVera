"use client";

import { useState } from "react";
import { ArrowRight, CheckCircle } from "@phosphor-icons/react";

type Status = "idle" | "submitting" | "done" | "error";

/**
 * The one entry point of the public funnel: the Free AI Visibility Check.
 * Posts to /api/lead, which queues the check; the report arrives by email.
 * Paid offers are only presented inside that private report.
 */
export default function LeadForm({ id = "check" }: { id?: string }) {
  const [status, setStatus] = useState<Status>("idle");
  const [error, setError] = useState<string | null>(null);

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError(null);
    setStatus("submitting");
    const data = Object.fromEntries(new FormData(e.currentTarget).entries());
    try {
      const res = await fetch("/api/lead", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      });
      const body = (await res.json().catch(() => ({}))) as { error?: string; queued?: boolean };
      if (!res.ok) throw new Error(body.error || "Something went wrong. Please try again.");
      // Never show "we're on it" for a request that wasn't stored.
      if (body.queued === false) {
        throw new Error("We couldn't store your request just now. Email help@growvera.com.au with your business name and suburb if you still want to send it. That email is not a promise of a finished check.");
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
    padding: "0.75rem 0.95rem",
    color: "var(--color-text)",
    fontSize: "0.95rem",
    outline: "none",
  };
  const label: React.CSSProperties = { fontSize: "0.78rem", color: "var(--color-text-muted)", marginBottom: "0.3rem", display: "block" };
  const fid = (k: string) => `${id}-${k}`;

  if (status === "done") {
    return (
      <div id={id} style={{ background: "var(--color-bg-card)", border: "1px solid var(--color-accent-border)", borderRadius: "1.25rem", padding: "2.25rem", textAlign: "center", scrollMarginTop: "6rem" }}>
        <CheckCircle size={40} weight="fill" style={{ color: "var(--color-accent)", marginBottom: "1rem" }} />
        <h3 style={{ fontFamily: "var(--font-cabinet), Outfit, sans-serif", fontSize: "1.35rem", fontWeight: 800, color: "var(--color-text)", marginBottom: "0.5rem" }}>Request received.</h3>
        <p style={{ color: "var(--color-text-muted)", fontSize: "0.95rem", lineHeight: 1.6 }}>
          This confirmation only means the form was accepted. It is not a finished check, and it is not a promise of an emailed report or a turnaround time.
        </p>
      </div>
    );
  }

  return (
    <form id={id} onSubmit={onSubmit} aria-label="Free AI Visibility Check" style={{ background: "var(--color-bg-card)", border: "1px solid var(--color-border)", borderRadius: "1.25rem", padding: "clamp(1.25rem, 3vw, 1.75rem)", boxShadow: "0 12px 40px rgba(21,24,26,0.08)", scrollMarginTop: "6rem" }}>
      <div style={{ display: "grid", gap: "0.85rem", gridTemplateColumns: "repeat(auto-fit, minmax(min(100%, 12rem), 1fr))" }}>
        <div>
          <label style={label} htmlFor={fid("business")}>Business name</label>
          <input style={field} id={fid("business")} name="business" required autoComplete="organization" />
        </div>
        <div>
          <label style={label} htmlFor={fid("trade")}>Trade</label>
          <input style={field} id={fid("trade")} name="trade" required placeholder="e.g. Plumber" />
        </div>
        <div>
          <label style={label} htmlFor={fid("suburb")}>Suburb</label>
          <input style={field} id={fid("suburb")} name="suburb" required placeholder="e.g. Cronulla NSW" />
        </div>
        <div>
          <label style={label} htmlFor={fid("email")}>Email</label>
          <input style={field} id={fid("email")} name="email" type="email" required autoComplete="email" />
        </div>
      </div>
      <div style={{ marginTop: "0.85rem" }}>
        <label style={label} htmlFor={fid("website")}>Website <span style={{ color: "var(--color-text-faint)" }}>(optional)</span></label>
        <input style={field} id={fid("website")} name="website" placeholder="yourbusiness.com.au" />
      </div>
      {/* honeypot */}
      <input type="text" name="company_url" tabIndex={-1} autoComplete="off" aria-hidden="true" style={{ position: "absolute", left: "-9999px", width: 1, height: 1, opacity: 0 }} />

      {error && <p role="alert" style={{ color: "var(--color-danger-light)", fontSize: "0.85rem", marginTop: "0.85rem" }}>{error}</p>}

      <button
        type="submit"
        disabled={status === "submitting"}
        className="inline-flex items-center justify-center gap-2"
        style={{ width: "100%", marginTop: "1.1rem", padding: "0.95rem 1.25rem", borderRadius: 999, fontSize: "0.95rem", fontWeight: 700, border: "none", background: "var(--color-accent)", color: "var(--color-on-accent)", cursor: status === "submitting" ? "wait" : "pointer" }}
      >
        {status === "submitting" ? "Sending…" : <>Get my free AI check <ArrowRight size={15} weight="bold" /></>}
      </button>
      <p style={{ fontSize: "0.75rem", color: "var(--color-text-faint)", textAlign: "center", marginTop: "0.75rem" }}>
        Free · No call · No logins · Request only
      </p>
      <p style={{ fontSize: "0.8rem", textAlign: "center", marginTop: "0.85rem" }}>
        <a href="https://cal.com/growvera/book-audit" rel="noopener noreferrer" style={{ color: "var(--color-accent)", fontWeight: 700 }}>Book a review</a>
        <span style={{ color: "var(--color-text-faint)" }}> if you would rather talk it through. No call length is promised here.</span>
      </p>
    </form>
  );
}
