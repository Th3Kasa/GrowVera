"use client";

import { useEffect, useRef, useState } from "react";
import { ArrowLeft, ArrowRight, CalendarCheck, CheckCircle } from "@phosphor-icons/react";
import { formatAud, getOffer } from "@/lib/tiers";
import { readFirstTouch } from "@/lib/attribution";
import { CONSENT_V1, CONSENT_VERSION } from "@/lib/consent";
import { isAuPhone } from "@/lib/intake";
import { normalizeWebsite } from "@/lib/website";
import { SITE } from "@/lib/site";
import { bookingLink, pushBooking, QUESTIONS, validateQualification, type Choice, type Qualification } from "@/lib/qualify";
import { PREFILL_EVENT, type PrefillDetail } from "@/lib/stakes";
import { HERO_PREFILL_EVENT, HERO_PREFILL_KEY, prefillFromSearch, readStoredPrefill, type HeroPrefill } from "@/lib/heroPrefill";

type Status = "idle" | "submitting" | "buying" | "done" | "error";
type Answers = Partial<Record<keyof Qualification, string>>;
interface Sent {
  who: { name: string; email: string; phone: string; business: string; trade: string; suburb: string };
  q: Qualification;
  /** The server already had a recent request for this email: nothing new was started. */
  recent: boolean;
}

/**
 * Public audit entry: a two-step free-check request on one card, or the paid
 * full audit.
 *
 * Step 1 is the business (name, trade, suburb, the visitor's name, email;
 * mobile and website optional). Step 2 is five quick qualification questions
 * (lib/qualify.ts) and the two consent boxes. The API re-validates all of it.
 *
 * Without JavaScript the card is one long form that posts to /api/lead and
 * lands on /audit/received. With JavaScript, step 2 is hidden from first paint
 * (CSS `scripting` media query, so there is no layout jump), each step is
 * checked with the browser's own validation messages, and focus moves to the
 * step heading. After a request the card pushes a booking with the founder,
 * prefilled through Cal.com URL parameters.
 *
 * Free posts to /api/lead. Paid posts to /api/checkout for the full audit, and
 * that button exists only when the server passes paidAudit
 * (PAID_AUDIT_ENABLED). No other paid offer is sold here.
 */
export default function LeadForm({ id = "check", paidAudit = false }: { id?: string; paidAudit?: boolean }) {
  const [hydrated, setHydrated] = useState(false);
  const [step, setStep] = useState<1 | 2>(1);
  const [status, setStatus] = useState<Status>("idle");
  const [error, setError] = useState<string | null>(null);
  const [answers, setAnswers] = useState<Answers>({});
  const [prefilled, setPrefilled] = useState(false);
  /** "trade" when an industry page also handed over the trade. */
  const [heroFilled, setHeroFilled] = useState<false | "business" | "trade">(false);
  const formRef = useRef<HTMLFormElement>(null);
  const [sent, setSent] = useState<Sent | null>(null);
  const step1Ref = useRef<HTMLDivElement>(null);
  const step2Ref = useRef<HTMLDivElement>(null);
  const step2Heading = useRef<HTMLParagraphElement>(null);
  const step1Heading = useRef<HTMLParagraphElement>(null);
  const doneHeading = useRef<HTMLHeadingElement>(null);
  const moved = useRef(false);
  const fullAudit = getOffer("audit")!;
  const fullAuditPrice = formatAud(fullAudit.price);
  const founder = SITE.founderFirstName;

  useEffect(() => setHydrated(true), []);

  // The estimator's "Check whether assistants name you" button prefills the job value and capacity bands.
  useEffect(() => {
    const onPrefill = (e: Event) => {
      const d = (e as CustomEvent<PrefillDetail>).detail;
      if (!d) return;
      setAnswers((a) => ({ ...a, jobValue: d.jobValue, capacity: d.capacity }));
      setPrefilled(true);
    };
    window.addEventListener(PREFILL_EVENT, onPrefill);
    return () => window.removeEventListener(PREFILL_EVENT, onPrefill);
  }, []);

  // The homepage hero hands over business name, website and suburb; an industry page also hands over the trade (lib/heroPrefill.ts).
  useEffect(() => {
    const apply = (v: HeroPrefill | null) => {
      const form = formRef.current;
      if (!v || !form) return;
      for (const key of ["business", "website", "suburb", "trade"] as const) {
        const input = form.querySelector<HTMLInputElement>(`input[name="${key}"]`);
        if (input && v[key]) input.value = v[key];
      }
      moved.current = false;
      setStep(1);
      setHeroFilled(v.trade ? "trade" : "business");
    };
    let stored: HeroPrefill | null = null;
    try {
      stored = readStoredPrefill(window.sessionStorage);
    } catch {
      /* storage blocked */
    }
    apply(prefillFromSearch(window.location.search) ?? stored);
    const onHero = (e: Event) => apply((e as CustomEvent<HeroPrefill>).detail ?? null);
    window.addEventListener(HERO_PREFILL_EVENT, onHero);
    return () => window.removeEventListener(HERO_PREFILL_EVENT, onHero);
  }, []);

  useEffect(() => {
    if (!moved.current) return;
    (step === 2 ? step2Heading : step1Heading).current?.focus();
  }, [step]);

  useEffect(() => {
    if (status === "done") doneHeading.current?.focus();
  }, [status]);

  /** Browser validation for one step, with the extra website and phone checks. Shows the first problem. */
  function stepValid(root: HTMLElement | null): boolean {
    if (!root) return true;
    const inputs = [...root.querySelectorAll<HTMLInputElement>("input")];
    for (const el of inputs) {
      if (el.name === "website") el.setCustomValidity(el.value.trim() && !normalizeWebsite(el.value) ? "Please enter a website address like yourbusiness.com.au, or leave it blank." : "");
      if (el.name === "phone") el.setCustomValidity(el.value.trim() && !isAuPhone(el.value) ? "Please enter an Australian number like 0412 345 678, or leave it blank." : "");
    }
    const bad = inputs.find((el) => !el.checkValidity());
    if (bad) {
      bad.reportValidity();
      return false;
    }
    return true;
  }

  function goTo(next: 1 | 2) {
    if (next === 2 && !stepValid(step1Ref.current)) return;
    moved.current = true;
    setError(null);
    setStep(next);
  }

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (step === 1) return goTo(2); // Enter in a step-1 field moves on
    if (!stepValid(step1Ref.current)) {
      setStep(1);
      return;
    }
    if (!stepValid(step2Ref.current)) return;
    setError(null);
    const form = new FormData(e.currentTarget);
    const { consentResult, consentMarketing, consentVersion: _v, ...data } = Object.fromEntries(form.entries()) as Record<string, string>;
    void _v;
    const q = validateQualification(data);
    if (!q.ok) {
      setError(q.error);
      setStatus("error");
      return;
    }
    setStatus("submitting");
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
      const recent = body.queued === false && body.reason === "recent_request";
      if (body.queued === false && !recent) {
        throw new Error(`We couldn't store your request just now. Please try again, or email ${SITE.email} with your business name, trade and suburb.`);
      }
      // A recent request is already on file: nothing new is started, but the booking is still offered.
      try {
        window.sessionStorage.removeItem(HERO_PREFILL_KEY);
      } catch {
        /* storage blocked */
      }
      setSent({ who: { name: data.name ?? "", email: data.email ?? "", phone: data.phone ?? "", business: data.business ?? "", trade: data.trade ?? "", suburb: data.suburb ?? "" }, q: q.value, recent });
      setStatus("done");
    } catch (err) {
      setError((err as Error).message);
      setStatus("error");
    }
  }

  async function onBuy(e: React.MouseEvent<HTMLButtonElement>) {
    e.preventDefault();
    const form = e.currentTarget.form;
    if (!form || !stepValid(step1Ref.current) || !form.reportValidity()) return;
    const data = Object.fromEntries(new FormData(form).entries());
    if (String(data.company_url ?? "").trim()) return;
    setError(null);
    setStatus("buying");
    try {
      const res = await fetch("/api/checkout", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ offer: "audit", email: data.email, website: data.website, business: data.business, trade: data.trade, suburb: data.suburb, name: data.name, phone: data.phone }),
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
    border: "1px solid var(--color-border-input)",
    borderRadius: "0.75rem",
    padding: "0.75rem 0.95rem",
    color: "var(--color-text)",
    fontSize: "0.95rem",
  };
  const label: React.CSSProperties = { fontSize: "0.78rem", color: "var(--color-text-muted)", marginBottom: "0.3rem", display: "block" };
  const faint: React.CSSProperties = { color: "var(--color-text-faint)" };
  const stepTitle: React.CSSProperties = { fontFamily: "var(--font-cabinet), Outfit, sans-serif", fontWeight: 800, color: "var(--color-text)", marginBottom: "0.15rem", outline: "none" };
  const stepMeta: React.CSSProperties = { fontSize: "0.75rem", color: "var(--color-text-faint)", marginBottom: "0.85rem" };
  const primary: React.CSSProperties = { width: "100%", padding: "0.95rem 1.25rem", borderRadius: 999, fontSize: "0.95rem", fontWeight: 700, border: "none", background: "var(--color-accent)", color: "var(--color-on-accent)", cursor: "pointer" };
  const fid = (k: string) => `${id}-${k}`;
  const busy = status === "submitting" || status === "buying";
  const card: React.CSSProperties = { background: "var(--color-bg-card)", border: "1px solid var(--color-border)", borderRadius: "1.25rem", padding: "clamp(1.25rem, 3vw, 1.75rem)", boxShadow: "0 12px 40px rgba(21,24,26,0.08)", scrollMarginTop: "6rem" };

  if (status === "done" && sent) {
    const strong = sent.recent || pushBooking(sent.q);
    const href = bookingLink(SITE.bookingUrl, sent.who, sent.q);
    return (
      <div data-lead-form="">
      <div id={id} style={{ ...card, border: "1px solid var(--color-accent-border)" }} data-booking={strong ? "primary" : "soft"} data-state={sent.recent ? "recent" : "received"}>
        <CheckCircle size={36} weight="fill" style={{ color: "var(--color-accent)", marginBottom: "0.75rem" }} />
        <h3 ref={doneHeading} tabIndex={-1} style={{ fontFamily: "var(--font-cabinet), Outfit, sans-serif", fontSize: "1.35rem", fontWeight: 800, color: "var(--color-text)", marginBottom: "0.5rem", outline: "none" }}>
          {sent.recent ? "We already have your request." : "Request received."}
        </h3>
        {sent.recent ? (
          <p style={{ color: "var(--color-text-muted)", fontSize: "0.92rem", lineHeight: 1.6 }}>
            We already have a recent request for <b style={{ color: "var(--color-text)" }}>{sent.who.email}</b>, so we have not started another. If that check is completed, the result is sent to that address. No turnaround is promised. If you need help with it, email {SITE.email}.
          </p>
        ) : (
          <p style={{ color: "var(--color-text-muted)", fontSize: "0.92rem", lineHeight: 1.6 }}>
            If the check is completed, the result is sent to <b style={{ color: "var(--color-text)" }}>{sent.who.email}</b>. This confirmation only means the form was accepted. It is not a finished check, and no turnaround is promised.
          </p>
        )}
        <div style={{ marginTop: "1.25rem", paddingTop: "1.25rem", borderTop: "1px solid var(--color-border)" }}>
          {strong ? (
            <>
              <p style={{ fontFamily: "var(--font-cabinet), Outfit, sans-serif", fontWeight: 800, fontSize: "1.1rem", color: "var(--color-text)", marginBottom: "0.4rem" }}>Next: book a call with {founder}.</p>
              <p style={{ color: "var(--color-text-muted)", fontSize: "0.9rem", lineHeight: 1.6, marginBottom: "1rem" }}>
                Go through what the check covers for {sent.who.business || "your business"}, and whether done-for-you work on how assistants describe you makes sense. The call is free and there is no obligation.
              </p>
              <a id={fid("book")} href={href} target="_blank" rel="noopener noreferrer" className="inline-flex items-center justify-center gap-2" style={{ ...primary, textDecoration: "none", fontSize: "1rem", padding: "1.05rem 1.25rem" }}>
                <CalendarCheck size={18} weight="bold" /> Book a call with {founder}
              </a>
            </>
          ) : (
            <>
              <p style={{ color: "var(--color-text-muted)", fontSize: "0.9rem", lineHeight: 1.6, marginBottom: "0.75rem" }}>
                Would you rather talk it through? You can book a call with {founder}. It is optional.
              </p>
              <a id={fid("book")} href={href} target="_blank" rel="noopener noreferrer" className="inline-flex items-center justify-center gap-2" style={{ ...primary, background: "transparent", color: "var(--color-accent-deepest)", border: "1px solid var(--color-accent)", textDecoration: "none" }}>
                <CalendarCheck size={17} weight="bold" /> Book a call with {founder}
              </a>
            </>
          )}
          <p style={{ fontSize: "0.75rem", color: "var(--color-text-faint)", textAlign: "center", marginTop: "0.6rem" }}>Opens Cal.com in a new tab with your details filled in.</p>
        </div>
      </div>
      </div>
    );
  }

  const choices = (q: (typeof QUESTIONS)[number]) => (
    <fieldset key={q.key} style={{ border: "none", padding: 0, margin: 0, minWidth: 0 }}>
      <legend style={{ ...label, color: "var(--color-text)", fontWeight: 600, fontSize: "0.85rem", marginBottom: "0.45rem", padding: 0 }}>{q.question}</legend>
      <div style={{ display: "flex", flexWrap: "wrap", gap: "0.4rem" }}>
        {(q.options as readonly Choice[]).map((o) => (
          <label key={o.value} className="gv-choice" style={q.key === "interest" ? { width: "100%" } : undefined}>
            <input type="radio" name={q.key} value={o.value} required checked={answers[q.key] === o.value} onChange={() => setAnswers((a) => ({ ...a, [q.key]: o.value }))} />
            <span style={q.key === "interest" ? { width: "100%", borderRadius: "0.75rem" } : undefined}>{o.label}</span>
          </label>
        ))}
      </div>
    </fieldset>
  );

  return (
    <div data-lead-form="">
    <form ref={formRef} id={id} method="post" action="/api/lead" noValidate={hydrated} onSubmit={onSubmit} aria-label="Free AI visibility check" style={card}>
      <input type="hidden" name="consentVersion" value={CONSENT_VERSION} />

      <div ref={step1Ref} hidden={hydrated && step !== 1}>
        <p ref={step1Heading} tabIndex={-1} style={stepTitle}>Free AI visibility check</p>
        <p style={stepMeta}>
          <span className="gv-js-only">Step 1 of 2 · </span>Your business
        </p>
        <p role="status" style={heroFilled ? { ...stepMeta, color: "var(--color-accent-deep)", fontWeight: 600, marginTop: "-0.5rem" } : { margin: 0 }}>
          {heroFilled === "trade" ? "We filled in the business details you gave us and your trade. Check them, then add your name and your email." : heroFilled ? "We filled in the business details you gave us. Check them, then add your trade, your name and your email." : ""}
        </p>
        <div style={{ display: "grid", gap: "0.85rem" }}>
          <div>
            <label style={label} htmlFor={fid("business")}>Business name</label>
            <input style={field} id={fid("business")} name="business" type="text" required autoComplete="organization" maxLength={300} />
          </div>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(10.5rem, 1fr))", gap: "0.85rem" }}>
            <div>
              <label style={label} htmlFor={fid("trade")}>Trade</label>
              <input style={field} id={fid("trade")} name="trade" type="text" required maxLength={300} placeholder="e.g. Plumber" />
            </div>
            <div>
              <label style={label} htmlFor={fid("suburb")}>Suburb</label>
              <input style={field} id={fid("suburb")} name="suburb" type="text" required maxLength={300} placeholder="e.g. Cronulla NSW" />
            </div>
            <div>
              <label style={label} htmlFor={fid("name")}>Your name</label>
              <input style={field} id={fid("name")} name="name" type="text" required autoComplete="name" maxLength={300} />
            </div>
            <div>
              <label style={label} htmlFor={fid("email")}>Email</label>
              <input style={field} id={fid("email")} name="email" type="email" required autoComplete="email" maxLength={300} />
            </div>
            <div>
              <label style={label} htmlFor={fid("phone")}>Mobile <span style={faint}>(optional, recommended)</span></label>
              <input style={field} id={fid("phone")} name="phone" type="tel" autoComplete="tel" inputMode="tel" maxLength={40} placeholder="0412 345 678" />
            </div>
            <div>
              <label style={label} htmlFor={fid("website")}>Website <span style={faint}>(optional)</span></label>
              <input style={field} id={fid("website")} name="website" type="text" inputMode="url" autoComplete="url" spellCheck={false} maxLength={300} placeholder="yourbusiness.com.au" />
            </div>
          </div>
        </div>
        <button type="button" onClick={() => goTo(2)} className="gv-js-only inline-flex items-center justify-center gap-2" style={{ ...primary, marginTop: "1.1rem" }}>
          Continue <ArrowRight size={15} weight="bold" />
        </button>
      </div>

      <div ref={step2Ref} className={hydrated ? undefined : "gv-js-later"} hidden={hydrated && step !== 2} style={{ marginTop: hydrated ? 0 : "1.5rem" }}>
        <p ref={step2Heading} tabIndex={-1} style={stepTitle}>A few quick questions</p>
        <p style={stepMeta}>
          <span className="gv-js-only">Step 2 of 2 · </span>So the check and any call are about your business
          {prefilled ? ". Two answers were filled in from your estimate; change them if they are not right." : null}
        </p>
        <div style={{ display: "grid", gap: "1rem" }}>{QUESTIONS.map(choices)}</div>

        <div style={{ display: "grid", gap: "0.6rem", marginTop: "1.1rem" }}>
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

        <button type="submit" disabled={busy} className="inline-flex items-center justify-center gap-2" style={{ ...primary, marginTop: "1.1rem", cursor: busy ? "wait" : "pointer" }}>
          {status === "submitting" ? "Sending…" : <>Send my request <ArrowRight size={15} weight="bold" /></>}
        </button>
        <p style={{ fontSize: "0.75rem", color: "var(--color-text-muted)", lineHeight: 1.45, marginTop: "0.6rem" }}>
          By sending, you confirm you are 18 or older and asking for a business. We use your details to run the check and reply, as set out in our{" "}
          <a href="/privacy" style={{ color: "var(--color-accent-hover)", textDecoration: "underline" }}>Privacy Policy</a> and{" "}
          <a href="/terms" style={{ color: "var(--color-accent-hover)", textDecoration: "underline" }}>Terms</a>.
        </p>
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
        <button type="button" onClick={() => goTo(1)} className="gv-js-only inline-flex items-center gap-1" style={{ marginTop: "0.75rem", background: "none", border: "none", padding: 0, color: "var(--color-text-muted)", fontSize: "0.82rem", fontWeight: 600, cursor: "pointer" }}>
          <ArrowLeft size={13} weight="bold" /> Back to your business details
        </button>
      </div>

      <p style={{ fontSize: "0.75rem", color: "var(--color-text-muted)", textAlign: "center", marginTop: "0.85rem" }}>
        Free check · No logins · Optional call{paidAudit ? <> · The {fullAudit.name} is {fullAuditPrice}, paid at Stripe Checkout.</> : null}
      </p>
      <p style={{ fontSize: "0.8rem", textAlign: "center", marginTop: "0.5rem" }}>
        <span style={{ color: "var(--color-text-faint)" }}>Rather talk first? </span>
        <a href={SITE.bookingUrl} target="_blank" rel="noopener noreferrer" style={{ color: "var(--color-accent)", fontWeight: 700 }}>Book a call with {founder}</a>
      </p>
    </form>
    </div>
  );
}
