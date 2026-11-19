"use client";

import { useRef, useState, type CSSProperties, type FormEvent } from "react";
import { ArrowRight } from "@phosphor-icons/react";
import { HERO_PARAMS, HERO_PREFILL_EVENT, HERO_PREFILL_KEY, cleanPrefill } from "@/lib/heroPrefill";
import { normalizeWebsite } from "@/lib/website";

/**
 * Step 1 of the free check, in the hero: business name, website and suburb (or
 * "online or national"). It sends nothing. The button moves the visitor to the
 * full form at #check with these three values filled in (lib/heroPrefill.ts),
 * where the consent boxes, collection notice and honeypot stay as they are.
 * Without JavaScript it is a plain GET to /#check with the values in the URL.
 */
export default function HeroCheck({ formId = "check" }: { formId?: string }) {
  const [online, setOnline] = useState(false);
  const formRef = useRef<HTMLFormElement>(null);

  function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = e.currentTarget;
    const website = form.elements.namedItem(HERO_PARAMS.website) as HTMLInputElement | null;
    if (website) website.setCustomValidity(website.value.trim() && !normalizeWebsite(website.value) ? "Please enter a website address like yourbusiness.com.au, or leave it blank." : "");
    if (!form.reportValidity()) return;
    const data = new FormData(form);
    const value = cleanPrefill({ business: data.get(HERO_PARAMS.business), website: data.get(HERO_PARAMS.website), suburb: data.get(HERO_PARAMS.suburb), online });
    if (!value) return;
    try {
      window.sessionStorage.setItem(HERO_PREFILL_KEY, JSON.stringify(value));
    } catch {
      /* storage blocked: the event below still fills the form on this page */
    }
    window.dispatchEvent(new CustomEvent(HERO_PREFILL_EVENT, { detail: value }));
    const target = document.getElementById(formId);
    if (!target) {
      window.location.href = `/#${formId}`;
      return;
    }
    const reduce = window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
    target.scrollIntoView({ behavior: reduce ? "auto" : "smooth", block: "start" });
    window.history.replaceState(null, "", `#${formId}`);
    // Focus the first required field still empty (usually Trade).
    window.setTimeout(() => {
      const next = [...target.querySelectorAll<HTMLInputElement>("input[required]")].find((el) => !el.value && el.offsetParent !== null);
      next?.focus({ preventScroll: true });
    }, reduce ? 0 : 450);
  }

  const label: CSSProperties = { display: "block", fontFamily: "ui-monospace, SFMono-Regular, Menlo, Consolas, monospace", fontSize: "0.72rem", fontWeight: 700, letterSpacing: "0.08em", textTransform: "uppercase", color: "var(--color-text-muted)" };
  const optional: CSSProperties = { textTransform: "none", letterSpacing: 0, fontWeight: 500 };

  return (
    <form ref={formRef} method="get" action={`/#${formId}`} onSubmit={onSubmit} aria-labelledby="hero-check-title" className="gv-hero-form" data-hero-check="" style={{ background: "var(--color-bg-card)", border: "1px solid var(--color-border)", borderRadius: "1.5rem", padding: "clamp(1.1rem, 3vw, 1.6rem)", boxShadow: "0 18px 48px -24px rgba(21,24,26,0.22)" }}>
      <p id="hero-check-title" style={{ fontFamily: "var(--font-cabinet), Outfit, sans-serif", fontWeight: 800, fontSize: "1.1rem", color: "var(--color-text)", margin: "0 0 0.9rem" }}>
        Start your free AI visibility check
      </p>
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-x-5 gap-y-4">
        <div>
          <label style={label} htmlFor="hero-business">Business name</label>
          <input className="gv-underline" id="hero-business" name={HERO_PARAMS.business} type="text" required autoComplete="organization" maxLength={300} />
        </div>
        <div>
          <label style={label} htmlFor="hero-website">Website <span style={optional}>(optional)</span></label>
          <input className="gv-underline" id="hero-website" name={HERO_PARAMS.website} type="text" inputMode="url" autoComplete="url" spellCheck={false} maxLength={300} placeholder="yourbusiness.com.au" />
        </div>
        <div>
          <label style={label} htmlFor="hero-suburb">Suburb or region</label>
          <input className="gv-underline" id="hero-suburb" name={HERO_PARAMS.suburb} type="text" required={!online} disabled={online} maxLength={300} placeholder={online ? "Not needed" : "e.g. Parramatta NSW"} />
        </div>
      </div>
      <label htmlFor="hero-online" style={{ display: "inline-flex", alignItems: "center", gap: "0.55rem", marginTop: "1rem", minHeight: "1.75rem", fontSize: "0.9rem", color: "var(--color-text)", cursor: "pointer" }}>
        <input id="hero-online" name={HERO_PARAMS.online} type="checkbox" checked={online} onChange={(e) => setOnline(e.target.checked)} style={{ width: "1.25rem", height: "1.25rem", accentColor: "var(--color-accent)", flexShrink: 0 }} />
        I&apos;m an online or national business
      </label>
      <button type="submit" className="inline-flex items-center justify-center gap-2" style={{ width: "100%", marginTop: "1rem", padding: "1rem 1.25rem", borderRadius: 999, border: "none", background: "var(--color-accent)", color: "var(--color-on-accent)", fontWeight: 700, fontSize: "1rem", cursor: "pointer" }}>
        Run my free AI visibility check <ArrowRight size={16} weight="bold" aria-hidden="true" />
      </button>
      <p style={{ fontSize: "0.82rem", color: "var(--color-text-muted)", lineHeight: 1.5, marginTop: "0.75rem" }}>
        Free. No logins. Next you add your trade, your name and your email, and answer a few quick questions. Sending it stores a request: it is not an instant result, and there is no set turnaround.
      </p>
    </form>
  );
}
