"use client";

import { Fragment, useEffect, useRef, useState, type CSSProperties, type FormEvent, type MouseEvent } from "react";
import { ArrowRight, CalendarCheck, CheckCircle } from "@phosphor-icons/react";
import { formatAud, getOffer } from "@/lib/tiers";
import { readFirstTouch } from "@/lib/attribution";
import { CONSENT_LABELS, CONSENT_VERSION } from "@/lib/consent";
import { isAuPhone } from "@/lib/intake";
import { normalizeWebsite } from "@/lib/website";
import { SITE } from "@/lib/site";
import { bookingLink, pushBooking, QUESTIONS, RESPONSE_TEST_LABEL, SCORECARD_NUMBER_FIELDS, SCORECARD_NUMBERS_HELP, SCORECARD_NUMBERS_LEGEND, validateQualification, validateScorecardNumbers, type Choice, type Qualification } from "@/lib/qualify";
import { SCORECARD_NAME } from "@/lib/freeCheck";

/**
 * The trade strings the Scorecard engine already maps (pipeline/aeo/prompts.ts):
 * "solar installer" gives the Solar & Battery questions, "air conditioning installer" the HVAC
 * ones.
 */
export const SCORECARD_TRADES = [
  { value: "solar installer", label: "Solar & Battery" },
  { value: "air conditioning installer", label: "HVAC" },
] as const;
export type ScorecardTrade = (typeof SCORECARD_TRADES)[number]["value"];
const tradeLabel = (value: string) => SCORECARD_TRADES.find((t) => t.value === value)?.label ?? value;

/** The one risk line under every Scorecard button and submit (teardown section 2, rule 8). Only true statements; no delivery time. */
export const SCORECARD_RISK_LINE = `Free, no logins, no call needed. ${SITE.founderFirstName} checks your Scorecard before it is emailed to you.`;

/** What happens after the form is sent (teardown section 2, rule 9). Matches src/lib/freeCheck.ts FREE_CHECK_METHOD. */
const NEXT_STEPS = [
  "You send your business name, trade, suburb and email.",
  `${SITE.founderFirstName} checks your enquiry path, your Google reviews and the AI answer.`,
  "You get your Scorecard by email, with the fixes in order.",
] as const;

/** The risk line as a paragraph, for the buttons that jump to the form. */
export function ScorecardRiskNote({ align = "left", light = false }: { align?: "left" | "center"; light?: boolean }) {
  return (
    <p style={{ fontSize: "0.85rem", lineHeight: 1.5, margin: "0.6rem 0 0", textAlign: align, color: light ? "rgba(255,255,255,0.92)" : "var(--color-text-muted)" }}>
      {SCORECARD_RISK_LINE}
    </p>
  );
}

type Status = "idle" | "submitting" | "buying" | "done" | "error";
type QualStatus = "idle" | "sending" | "sent" | "skipped";

interface Sent {
  who: { name: string; email: string; phone?: string; business: string; trade: string; suburb: string };
  /** The server already had a recent request for this email: nothing new was started. */
  recent: boolean;
  /** Lets this browser add the optional answers (src/lib/unsubscribe.ts, 24 hours). "" when unavailable. */
  qualifyToken: string;
}

/**
 * The Scorecard request, used everywhere a Scorecard form appears (home hero,
 * home closing band, /audit, industry pages). Step 1 is four fields and the
 * trade. Submit stores the lead at once (POST /api/lead). After that the
 * visitor may answer five optional questions (POST /api/lead/qualify), give
 * optional numbers for the Scorecard and tick the response-test box (Scorecard v2, src/lib/qualify.ts).
 *
 * Without JavaScript the form posts natively to /api/lead and lands on
 * /audit/received. Nothing is shown after the post except that page.
 */
export default function ScorecardForm({
  id = "check",
  defaultTrade = "solar installer",
  paidAudit = false,
  compact = false,
}: {
  /** Form id. Each copy on a page needs its own. The closing band uses "check", the anchor for /#check. */
  id?: string;
  /** Which trade the toggle starts on. The industry pages pass their own. */
  defaultTrade?: ScorecardTrade;
  /** Shows the paid Full Audit button. Only when PAID_AUDIT_ENABLED is on (src/lib/tiers.ts). */
  paidAudit?: boolean;
  /** /audit only: the form is the first thing on a phone, so business and suburb share a row and the steps list is left to the page. */
  compact?: boolean;
}) {
  const [status, setStatus] = useState<Status>("idle");
  const [error, setError] = useState<string | null>(null);
  const [sent, setSent] = useState<Sent | null>(null);
  const [qualStatus, setQualStatus] = useState<QualStatus>("idle");
  const [qualError, setQualError] = useState<string | null>(null);
  const [qual, setQual] = useState<Qualification | null>(null);
  const [answers, setAnswers] = useState<Partial<Record<keyof Qualification, string>>>({});
  const doneHeading = useRef<HTMLHeadingElement>(null);
  const fullAudit = getOffer("audit")!;
  const fullAuditPrice = formatAud(fullAudit.price);
  const founder = SITE.founderFirstName;
  const busy = status === "submitting" || status === "buying";

  // After a request, focus moves to the confirmation heading (the form it replaces is gone).
  useEffect(() => {
    if (status === "done") doneHeading.current?.focus();
  }, [status]);

  const fid = (k: string) => `${id}-${k}`;
  const label: CSSProperties = { fontSize: "0.95rem", fontWeight: 600, color: "var(--ink-700)", marginBottom: "0.35rem", display: "block" };
  const card: CSSProperties = { background: "var(--color-bg-card)", border: "1px solid var(--color-border-strong)", borderRadius: "var(--radius-2)", padding: "clamp(1.25rem, 3vw, 1.75rem)", scrollMarginTop: "6rem", color: "var(--color-text)" };
  const fieldClass = "h-12 w-full rounded-xl border border-[#d4d4d4] bg-white px-3.5 text-[16px] text-[color:var(--color-text)] outline-none focus:border-[#0f5132] focus:ring-2 focus:ring-[#0f5132]/25";
  const faint: CSSProperties = { color: "var(--color-text-faint)" };
  const small: CSSProperties = { fontSize: "0.85rem", color: "var(--color-text-muted)", lineHeight: 1.5 };

  async function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = e.currentTarget;
    if (!form.reportValidity()) return;
    const data = new FormData(form);
    if (String(data.get("company_url") ?? "").trim()) return; // honeypot
    setError(null);
    setStatus("submitting");
    let attribution = {};
    try {
      attribution = readFirstTouch(window.localStorage);
    } catch {
      /* storage blocked: send without attribution */
    }
    const who = { name: String(data.get("name") ?? "").trim(), email: String(data.get("email") ?? "").trim(), business: String(data.get("business") ?? "").trim(), trade: String(data.get("trade") ?? ""), suburb: String(data.get("suburb") ?? "").trim() };
    try {
      const res = await fetch("/api/lead", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...who, attribution, consentVersion: CONSENT_VERSION, consentMarketing: data.get("consentMarketing") === "on", scorecardName: SCORECARD_NAME }),
      });
      const body = (await res.json().catch(() => ({}))) as { error?: string; queued?: boolean; reason?: string; qualifyToken?: string };
      if (!res.ok) throw new Error(body.error || "Something went wrong. Please try again.");
      const recent = body.queued === false && body.reason === "recent_request";
      if (body.queued === false && !recent) {
        throw new Error(`We couldn't store your request just now. Please try again, or email ${SITE.email} with your business name, trade and suburb.`);
      }
      setSent({ who: { ...who, trade: tradeLabel(who.trade) }, recent, qualifyToken: recent ? "" : (body.qualifyToken ?? "") });
      setStatus("done");
    } catch (err) {
      setError((err as Error).message);
      setStatus("error");
    }
  }

  async function onQualify(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = e.currentTarget;
    for (const el of [...form.querySelectorAll<HTMLInputElement>("input[name=website], input[name=phone]")]) {
      if (el.name === "website") el.setCustomValidity(el.value.trim() && !normalizeWebsite(el.value) ? "Please enter a website address like yourbusiness.com.au, or leave it blank." : "");
      if (el.name === "phone") el.setCustomValidity(el.value.trim() && !isAuPhone(el.value) ? "Please enter an Australian number like 0412 345 678, or leave it blank." : "");
    }
    if (!form.reportValidity()) return;
    const data = Object.fromEntries(new FormData(form).entries()) as Record<string, string>;
    const checked = validateQualification(data);
    if (!checked.ok) {
      setQualError(checked.error);
      return;
    }
    const numbers = validateScorecardNumbers(data);
    if (!numbers.ok) {
      setQualError(numbers.error);
      return;
    }
    setQualError(null);
    setQualStatus("sending");
    try {
      const res = await fetch("/api/lead/qualify", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          token: sent?.qualifyToken,
          website: data.website ?? "",
          phone: data.phone ?? "",
          ...checked.value,
          ...numbers.value,
          ...(data.responseTest === "on" ? { responseTest: "on" } : {}),
        }),
      });
      const body = (await res.json().catch(() => ({}))) as { error?: string };
      if (!res.ok) throw new Error(body.error || "Your answers were not sent. Please try again.");
      setQual(checked.value);
      setSent((s) => (s ? { ...s, who: { ...s.who, phone: data.phone ?? "" } } : s));
      setQualStatus("sent");
    } catch (err) {
      setQualError((err as Error).message);
      setQualStatus("idle");
    }
  }

  async function onBuy(e: MouseEvent<HTMLButtonElement>) {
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
        body: JSON.stringify({ offer: "audit", email: data.email, business: data.business, trade: data.trade, suburb: data.suburb, name: data.name }),
      });
      const body = (await res.json().catch(() => ({}))) as { error?: string; url?: string };
      if (!res.ok || !body.url) throw new Error(body.error || "Could not start checkout.");
      window.location.href = body.url;
    } catch (err) {
      setError((err as Error).message);
      setStatus("error");
    }
  }

  if (status === "done" && sent) {
    const strong = sent.recent || (qual !== null && pushBooking(qual));
    const href = bookingLink(SITE.bookingUrl, sent.who, qual ?? undefined);
    const showQualify = !sent.recent && sent.qualifyToken !== "" && qualStatus !== "skipped" && qualStatus !== "sent";
    const solar = sent.who.trade === tradeLabel("solar installer");
    const choices = (q: (typeof QUESTIONS)[number]) => (
      <fieldset key={q.key} style={{ border: "none", padding: 0, margin: 0, minWidth: 0 }}>
        <legend style={{ ...label, color: "var(--color-text)", fontSize: "0.85rem", marginBottom: "0.45rem", padding: 0 }}>{q.question}</legend>
        <div style={{ display: "flex", flexWrap: "wrap", gap: "0.4rem" }}>
          {(q.options as readonly Choice[]).map((o, i) => (
            <Fragment key={o.value}>
              {i > 0 && " "}
              <label className="gv-choice">
                <input type="radio" name={q.key} value={o.value} required checked={answers[q.key] === o.value} onChange={() => setAnswers((a) => ({ ...a, [q.key]: o.value }))} />
                <span>{o.label}</span>
              </label>
            </Fragment>
          ))}
        </div>
      </fieldset>
    );
    return (
      <div id={id} style={card} data-booking={strong ? "primary" : "soft"} data-state={sent.recent ? "recent" : "received"}>
        <CheckCircle size={36} weight="fill" aria-hidden="true" style={{ color: "var(--color-accent)", marginBottom: "0.75rem" }} />
        <h3 ref={doneHeading} tabIndex={-1} style={{ fontFamily: "var(--font-display), system-ui, sans-serif", fontSize: "1.35rem", fontWeight: 700, color: "var(--color-text)", marginBottom: "0.5rem" }}>
          {sent.recent ? "We already have your request." : `Thanks. ${founder} will check your Scorecard and email it to you.`}
        </h3>
        {sent.recent ? (
          <p style={{ color: "var(--color-text-muted)", fontSize: "0.92rem", lineHeight: 1.6 }}>
            We already have a recent request for <b style={{ color: "var(--color-text)" }}>{sent.who.email}</b>, so we have not started another. We follow up at that address. No turnaround is promised. If you need help with it, email {SITE.email}.
          </p>
        ) : (
          <p style={{ color: "var(--color-text-muted)", fontSize: "0.92rem", lineHeight: 1.6 }}>
            It goes to <b style={{ color: "var(--color-text)" }}>{sent.who.email}</b>. No turnaround is promised.
          </p>
        )}

        {showQualify && (
          <form onSubmit={onQualify} style={{ marginTop: "1.25rem", paddingTop: "1.25rem", borderTop: "1px solid var(--color-border)", display: "grid", gap: "1rem" }}>
            <div>
              <p style={{ fontFamily: "var(--font-display), system-ui, sans-serif", fontWeight: 700, fontSize: "1.1rem", color: "var(--color-text)", marginBottom: "0.25rem" }}>Want a sharper Scorecard?</p>
              <p style={small}>Answer 5 quick questions (60 sec). Both answers below are optional.</p>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-4 gap-y-3">
              <div>
                <label style={label} htmlFor={fid("q-website")}>Website <span style={faint}>(optional)</span></label>
                <input id={fid("q-website")} name="website" type="text" inputMode="url" autoComplete="url" spellCheck={false} maxLength={300} placeholder="yourbusiness.com.au" className={fieldClass} />
              </div>
              <div>
                <label style={label} htmlFor={fid("q-phone")}>Mobile <span style={faint}>(optional)</span></label>
                <input id={fid("q-phone")} name="phone" type="tel" autoComplete="tel" inputMode="tel" maxLength={40} placeholder="0412 345 678" className={fieldClass} />
              </div>
            </div>
            {QUESTIONS.map(choices)}
            <fieldset style={{ border: "none", padding: 0, margin: 0, minWidth: 0 }}>
              <legend style={{ ...label, color: "var(--color-text)", marginBottom: "0.25rem", padding: 0 }}>{SCORECARD_NUMBERS_LEGEND}</legend>
              <p style={{ ...small, marginBottom: "0.6rem" }}>{SCORECARD_NUMBERS_HELP}</p>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-4 gap-y-3">
                {SCORECARD_NUMBER_FIELDS.filter((f) => !f.solarOnly || solar).map((f) => (
                  <div key={f.key}>
                    <label style={label} htmlFor={fid(`n-${f.key}`)}>
                      {f.label} <span style={faint}>(optional)</span>
                    </label>
                    <input id={fid(`n-${f.key}`)} name={f.key} type="text" inputMode="numeric" autoComplete="off" maxLength={12} className={fieldClass} />
                  </div>
                ))}
              </div>
            </fieldset>
            <label htmlFor={fid("response-test")} style={{ display: "flex", gap: "0.6rem", alignItems: "flex-start", fontSize: "0.85rem", color: "var(--color-text-muted)", lineHeight: 1.45 }}>
              <input id={fid("response-test")} name="responseTest" type="checkbox" defaultChecked={false} style={{ marginTop: "0.2rem", flexShrink: 0, width: "1.1rem", height: "1.1rem" }} />
              <span>{RESPONSE_TEST_LABEL}</span>
            </label>
            {qualError && <p role="alert" style={{ color: "var(--color-danger-light)", background: "var(--color-danger-soft)", borderLeft: "3px solid var(--color-danger)", padding: "0.6rem 0.8rem", fontSize: "0.9rem" }}>{qualError}</p>}
            <div style={{ display: "flex", flexWrap: "wrap", alignItems: "center", gap: "0.75rem" }}>
              <button type="submit" disabled={qualStatus === "sending"} aria-busy={qualStatus === "sending"} className="gv-btn">
                {qualStatus === "sending" ? "Sending…" : <>Send answers <ArrowRight size={15} weight="bold" aria-hidden="true" /></>}
              </button>
              <button type="button" onClick={() => setQualStatus("skipped")} className="gv-link" style={{ background: "none", border: "none", padding: "0.4rem 0", minHeight: "2.75rem", fontSize: "0.95rem", cursor: "pointer" }}>
                Skip
              </button>
            </div>
          </form>
        )}

        <div style={{ marginTop: "1.25rem", paddingTop: "1.25rem", borderTop: showQualify ? "none" : "1px solid var(--color-border)" }}>
          {qualStatus === "sent" && <p style={{ color: "var(--color-text-muted)", fontSize: "0.92rem", marginBottom: "0.75rem" }}>Thanks, your answers are in.</p>}
          {strong ? (
            <>
              <p style={{ fontFamily: "var(--font-display), system-ui, sans-serif", fontWeight: 700, fontSize: "1.1rem", color: "var(--color-text)", marginBottom: "0.4rem" }}>Next: pick a time with {founder}.</p>
              <p style={{ color: "var(--color-text-muted)", fontSize: "0.9rem", lineHeight: 1.6, marginBottom: "1rem" }}>
                Go through the Scorecard for {sent.who.business || "your business"}, where your leads come from, and whether paid work makes sense. The call is free and there is no obligation.
              </p>
              <a id={fid("book")} href={href} target="_blank" rel="noopener noreferrer" className="gv-btn gv-btn--block">
                <CalendarCheck size={18} weight="bold" aria-hidden="true" /> Pick a time with {founder}<span className="sr-only"> (opens Cal.com in a new tab)</span>
              </a>
            </>
          ) : (
            <>
              <p style={{ color: "var(--color-text-muted)", fontSize: "0.9rem", lineHeight: 1.6, marginBottom: "0.75rem" }}>
                Would you rather talk it through? You can pick a time with {founder}. It is optional.
              </p>
              <a id={fid("book")} href={href} target="_blank" rel="noopener noreferrer" className="gv-btn gv-btn--ghost gv-btn--block">
                <CalendarCheck size={17} weight="bold" aria-hidden="true" /> Pick a time with {founder}<span className="sr-only"> (opens Cal.com in a new tab)</span>
              </a>
            </>
          )}
        </div>
      </div>
    );
  }

  return (
    <form id={id} method="post" action="/api/lead" onSubmit={onSubmit} aria-label="Free Enquiry & Visibility Scorecard" style={card}>
      <input type="hidden" name="consentVersion" value={CONSENT_VERSION} />
      <input type="hidden" name="scorecardName" value={SCORECARD_NAME} />

      <fieldset style={{ border: "none", padding: 0, margin: "0 0 1rem", minWidth: 0 }}>
        <legend style={{ ...label, marginBottom: "0.45rem", padding: 0 }}>Trade</legend>
        <div style={{ display: "flex", flexWrap: "wrap", gap: "0.4rem" }}>
          {SCORECARD_TRADES.map((t, i) => (
            <Fragment key={t.value}>
              {i > 0 && " "}
              <label className="gv-choice">
                <input type="radio" name="trade" value={t.value} required defaultChecked={t.value === defaultTrade} />
                <span>{t.label}</span>
              </label>
            </Fragment>
          ))}
        </div>
      </fieldset>

      <div className={compact ? "grid grid-cols-2 gap-x-3 gap-y-3 sm:gap-x-4 sm:gap-y-4" : "grid grid-cols-1 sm:grid-cols-2 gap-x-4 gap-y-4"}>
        <div>
          <label style={label} htmlFor={fid("business")}>Business name</label>
          <input id={fid("business")} name="business" type="text" required autoComplete="organization" maxLength={300} className={fieldClass} />
        </div>
        <div>
          <label style={label} htmlFor={fid("suburb")}>Suburb</label>
          <input id={fid("suburb")} name="suburb" type="text" required maxLength={300} placeholder="e.g. Cronulla NSW" className={fieldClass} />
        </div>
        <div className={compact ? "col-span-2 sm:col-span-1" : undefined}>
          <label style={label} htmlFor={fid("name")}>Your name</label>
          <input id={fid("name")} name="name" type="text" required autoComplete="name" maxLength={300} className={fieldClass} />
        </div>
        <div className={compact ? "col-span-2 sm:col-span-1" : undefined}>
          <label style={label} htmlFor={fid("email")}>Email</label>
          <input id={fid("email")} name="email" type="email" required autoComplete="email" maxLength={300} className={fieldClass} />
        </div>
      </div>

      <input type="text" name="company_url" tabIndex={-1} autoComplete="off" aria-hidden="true" style={{ position: "absolute", left: "-9999px", width: 1, height: 1, opacity: 0 }} />

      <label htmlFor={fid("consent-marketing")} style={{ display: "flex", gap: "0.6rem", alignItems: "flex-start", fontSize: "0.85rem", color: "var(--color-text-muted)", lineHeight: 1.45, marginTop: "1rem" }}>
        <input id={fid("consent-marketing")} name="consentMarketing" type="checkbox" defaultChecked={false} style={{ marginTop: "0.2rem", flexShrink: 0, width: "1.1rem", height: "1.1rem" }} />
        <span>{CONSENT_LABELS.marketing}</span>
      </label>

      {error && <p role="alert" style={{ color: "var(--color-danger-light)", background: "var(--color-danger-soft)", borderLeft: "3px solid var(--color-danger)", padding: "0.6rem 0.8rem", fontSize: "0.9rem", marginTop: "0.85rem" }}>{error}</p>}

      <button type="submit" disabled={busy} aria-busy={status === "submitting"} className="gv-btn gv-btn--block" style={{ marginTop: "1.1rem" }}>
        {status === "submitting" ? "Sending…" : <>Get my free Scorecard <ArrowRight size={15} weight="bold" aria-hidden="true" /></>}
      </button>
      <p style={{ ...small, textAlign: "center", marginTop: "0.6rem" }}>{SCORECARD_RISK_LINE}</p>
      <p style={{ ...small, textAlign: "center", marginTop: "0.35rem" }}>
        Prefer to chat first? <a href={SITE.bookPath} className="gv-link">Talk to {founder}</a>
      </p>
      <p style={{ ...small, fontSize: "0.75rem", marginTop: "0.6rem" }}>
        {/* The first sentence is the recorded consent-v3 wording (src/lib/consent.ts CONSENT_V3.result): never edit it in place. */}
        By sending, you ask us to email your Scorecard. See our <a href="/terms" className="gv-link" style={{ fontWeight: 600 }}>Terms</a> and <a href="/privacy" className="gv-link" style={{ fontWeight: 600 }}>Privacy Policy</a>.
      </p>

      {compact ? null : <div style={{ marginTop: "1rem", paddingTop: "1rem", borderTop: "1px solid var(--color-border)" }}>
        <p style={{ fontWeight: 700, fontSize: "0.95rem", color: "var(--color-text)", margin: "0 0 0.4rem" }}>What happens next</p>
        <ol style={{ margin: 0, paddingLeft: "1.25rem", display: "grid", gap: "0.25rem", ...small, listStyle: "decimal" }}>
          {NEXT_STEPS.map((step) => (
            <li key={step}>{step}</li>
          ))}
        </ol>
      </div>}

      {paidAudit && (
        <button id="full-audit" type="button" onClick={onBuy} disabled={busy} aria-busy={status === "buying"} className="gv-btn gv-btn--ghost gv-btn--block" style={{ marginTop: "0.65rem", scrollMarginTop: "6rem" }}>
          {status === "buying" ? "Starting checkout…" : <>Full Audit · {fullAuditPrice} <span style={{ fontWeight: 400 }}>(no GST added)</span></>}
        </button>
      )}
    </form>
  );
}
