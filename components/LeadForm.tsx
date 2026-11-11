"use client";

import { useState } from "react";
import { ArrowRight, CheckCircle } from "@phosphor-icons/react";
import { formatAud, getOffer } from "@/lib/tiers";
import { readFirstTouch } from "@/lib/attribution";
import { CONSENT_V1, CONSENT_VERSION } from "@/lib/consent";

type Status = "idle" | "submitting" | "buying" | "done" | "error";

/**
 * Public audit entry: a free request or the paid full audit. Both need trade,
 * suburb, email and website (business name optional); the API rejects a blank
 * trade or suburb, and delivery refuses to run without them.
 * Free posts to /api/lead. Paid posts to /api/checkout for the full audit,
 * and that button exists only when the server passes paidAudit
 * (PAID_AUDIT_ENABLED). No other paid offer is sold here.
 */
export default function LeadForm({ id = "check", paidAudit = false }: { id?: string; paidAudit?: boolean }) {
  const [status, setStatus] = useState<Status>("idle");
  const [error, setError] = useState<string | null>(null);
  const fullAudit = getOffer("audit")!;
  const fullAuditPrice = formatAud(fullAudit.price);

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError(null);
    setStatus("submitting");
    const form = new FormData(e.currentTarget);
    const { consentResult, consentMarketing, ...data } = Object.fromEntries(form.entries());
    let attribution = {};
    try {
      attribution = readFirstTouch(window.localStorage);
    } catch {
      /* storage blocked: send without attribution */
    }
    try {
      const res = await fetch("/api/lead", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...data, attribution, consentVersion: CONSENT_VERSION, consentResult: consentResult === "on", consentMarketing: consentMarketing === "on" }),
      });
      const body = (await res.json().catch(() => ({}))) as { error?: string; queued?: boolean; reason?: string };
      if (!res.ok) throw new Error(body.error || "Something went wrong. Please try again.");
      if (body.queued === false) {
        if (body.reason === "recent_request") {
          throw new Error("We already have a recent request for this email address, so we have not started another. If you need help with it, email help@growvera.com.au.");
        }
        throw new Error("We couldn't store your request just now. Please try again, or email help@growvera.com.au with your trade, suburb and website.");
      }
      setStatus("done");
    } catch (err) {
      setError((err as Error).message);
      setStatus("error");
    }
  }

  async function onBuy(e: React.MouseEvent<HTMLButtonElement>) {
    e.preventDefault();
    const form = e.currentTarget.form;
    if (!form || !form.reportValidity()) return;
    const data = Object.fromEntries(new FormData(form).entries());
    if (String(data.company_url ?? "").trim()) return;
    setError(null);
    setStatus("buying");
    try {
      const res = await fetch("/api/checkout", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ offer: "audit", email: data.email, website: data.website, business: data.business, trade: data.trade, suburb: data.suburb }),
      });
      const body = (await res.json().catch(() => ({}))) as { error?: string; url?: string };
      if (!res.ok || !body.url) throw new Error(body.error || "Could not start checkout.");
      window.location.href = body.url;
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
  };
  const label: React.CSSProperties = { fontSize: "0.78rem", color: "var(--color-text-muted)", marginBottom: "0.3rem", display: "block" };
  const fid = (k: string) => `${id}-${k}`;
  const busy = status === "submitting" || status === "buying";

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
    <form id={id} onSubmit={onSubmit} aria-label="Free audit" style={{ background: "var(--color-bg-card)", border: "1px solid var(--color-border)", borderRadius: "1.25rem", padding: "clamp(1.25rem, 3vw, 1.75rem)", boxShadow: "0 12px 40px rgba(21,24,26,0.08)", scrollMarginTop: "6rem" }}>
      <p style={{ fontFamily: "var(--font-cabinet), Outfit, sans-serif", fontWeight: 800, color: "var(--color-text)", marginBottom: "0.85rem" }}>Free audit</p>
      <div style={{ display: "grid", gap: "0.85rem" }}>
        <div>
          <label style={label} htmlFor={fid("business")}>Business name <span style={{ color: "var(--color-text-faint)" }}>(optional)</span></label>
          <input style={field} id={fid("business")} name="business" type="text" autoComplete="organization" maxLength={300} />
        </div>
        <div>
          <label style={label} htmlFor={fid("trade")}>Trade</label>
          <input style={field} id={fid("trade")} name="trade" type="text" required maxLength={300} placeholder="e.g. Plumber" />
        </div>
        <div>
          <label style={label} htmlFor={fid("suburb")}>Suburb</label>
          <input style={field} id={fid("suburb")} name="suburb" type="text" required maxLength={300} placeholder="e.g. Cronulla NSW" />
        </div>
        <div>
          <label style={label} htmlFor={fid("email")}>Email</label>
          <input style={field} id={fid("email")} name="email" type="email" required autoComplete="email" />
        </div>
        <div>
          <label style={label} htmlFor={fid("website")}>Website</label>
          <input style={field} id={fid("website")} name="website" type="text" inputMode="url" required autoComplete="url" spellCheck={false} placeholder="yourbusiness.com.au" />
        </div>
      </div>
      <div style={{ display: "grid", gap: "0.6rem", marginTop: "1rem" }}>
        <label htmlFor={fid("consent-result")} style={{ display: "flex", gap: "0.6rem", alignItems: "flex-start", fontSize: "0.82rem", color: "var(--color-text)", lineHeight: 1.45 }}>
          <input id={fid("consent-result")} name="consentResult" type="checkbox" required defaultChecked={false} style={{ marginTop: "0.2rem", flexShrink: 0 }} />
          <span>{CONSENT_V1.result}</span>
        </label>
        <label htmlFor={fid("consent-marketing")} style={{ display: "flex", gap: "0.6rem", alignItems: "flex-start", fontSize: "0.82rem", color: "var(--color-text-muted)", lineHeight: 1.45 }}>
          <input id={fid("consent-marketing")} name="consentMarketing" type="checkbox" defaultChecked={false} style={{ marginTop: "0.2rem", flexShrink: 0 }} />
          <span>{CONSENT_V1.marketing}</span>
        </label>
      </div>
      <input type="text" name="company_url" tabIndex={-1} autoComplete="off" aria-hidden="true" style={{ position: "absolute", left: "-9999px", width: 1, height: 1, opacity: 0 }} />

      {error && <p role="alert" style={{ color: "var(--color-danger-light)", fontSize: "0.85rem", marginTop: "0.85rem" }}>{error}</p>}

      <button
        type="submit"
        disabled={busy}
        className="inline-flex items-center justify-center gap-2"
        style={{ width: "100%", marginTop: "1.1rem", padding: "0.95rem 1.25rem", borderRadius: 999, fontSize: "0.95rem", fontWeight: 700, border: "none", background: "var(--color-accent)", color: "var(--color-on-accent)", cursor: busy ? "wait" : "pointer" }}
      >
        {status === "submitting" ? "Sending…" : <>Get my free audit <ArrowRight size={15} weight="bold" /></>}
      </button>
      {paidAudit && (
        <button
          id="full-audit"
          type="button"
          onClick={onBuy}
          disabled={busy}
          className="inline-flex items-center justify-center gap-2"
          style={{ width: "100%", marginTop: "0.65rem", padding: "0.9rem 1.25rem", borderRadius: 999, fontSize: "0.95rem", fontWeight: 700, background: "transparent", color: "var(--color-accent-deepest)", border: "1px solid var(--color-accent)", cursor: busy ? "wait" : "pointer", scrollMarginTop: "6rem" }}
        >
          {status === "buying" ? "Starting checkout…" : <>Full Audit · {fullAuditPrice}</>}
        </button>
      )}
      <p style={{ fontSize: "0.75rem", color: "var(--color-text-muted)", textAlign: "center", marginTop: "0.75rem" }}>
        Free check · No call · No logins · Request only.{paidAudit ? <> The {fullAudit.name} is {fullAuditPrice}, paid at Stripe Checkout.</> : null}
      </p>
      <p style={{ fontSize: "0.8rem", textAlign: "center", marginTop: "0.85rem" }}>
        <a href="https://cal.com/growvera/book-audit" rel="noopener noreferrer" style={{ color: "var(--color-accent)", fontWeight: 700 }}>Book a review</a>
        <span style={{ color: "var(--color-text-faint)" }}> if you would rather talk it through. No call length is promised here.</span>
      </p>
    </form>
  );
}
