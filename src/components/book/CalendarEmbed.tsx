"use client";

import { useEffect, useState } from "react";
import { ArrowRight, CalendarBlank } from "@phosphor-icons/react";
import { PLAN_EVENT, readPlan } from "./BookPlan";

/**
 * Click-to-load Cal.com calendar in a card. Nothing is requested from Cal.com
 * until the visitor presses the button (privacy policy: nothing reaches Cal.com
 * unless the visitor opens it). Once loading, a grey skeleton shows until the
 * iframe has loaded, and the "Open calendar in new tab" button is always there.
 * With a plan picked on /book (`planNames`, ?plan=), the plan name goes into the booking notes.
 * The frame is sized to Cal.com's month view so the dates and times show without an inner scrollbar.
 */
export default function CalendarEmbed({ url, title, planNames }: { url: string; title: string; planNames?: Record<string, string> }) {
  const [open, setOpen] = useState(false);
  const [loaded, setLoaded] = useState(false);
  const [plan, setPlan] = useState<string | null>(null);

  useEffect(() => {
    if (!planNames) return;
    setPlan(readPlan(planNames));
    const onPlan = (event: Event) => setPlan((event as CustomEvent<string | null>).detail ?? null);
    window.addEventListener(PLAN_EVENT, onPlan);
    return () => window.removeEventListener(PLAN_EVENT, onPlan);
  }, [planNames]);

  const withPlan = (base: string) => {
    if (!plan || !planNames?.[plan]) return base;
    const u = new URL(base);
    u.searchParams.set("notes", `Plan: ${planNames[plan]}`);
    return u.toString();
  };
  const link = withPlan(url);
  const embedUrl = new URL(link);
  embedUrl.searchParams.set("embed", "true");
  embedUrl.searchParams.set("layout", "month_view");
  const embed = embedUrl.toString();

  return (
    <div style={{ border: "1px solid var(--color-border-strong)", borderRadius: "var(--radius-1)", background: "var(--color-bg-card)", overflow: "hidden" }}>
      {open ? (
        <div style={{ position: "relative" }}>
          {loaded ? null : (
            <div aria-hidden="true" data-calendar-skeleton="" className="motion-safe:animate-pulse" style={{ position: "absolute", inset: 0, padding: "1.25rem", display: "grid", gap: "0.9rem", alignContent: "start", background: "var(--color-bg-card)" }}>
              <div style={{ height: "2.25rem", width: "45%", borderRadius: "0.5rem", background: "var(--paper-200)" }} />
              <div style={{ display: "grid", gridTemplateColumns: "repeat(7, 1fr)", gap: "0.5rem" }}>
                {Array.from({ length: 35 }, (_, i) => (
                  <div key={i} style={{ height: "2.5rem", borderRadius: "0.45rem", background: "var(--paper-100)" }} />
                ))}
              </div>
            </div>
          )}
          <iframe
            src={embed}
            title={title}
            className="gv-cal-frame"
            loading="lazy"
            onLoad={() => setLoaded(true)}
            style={{ opacity: loaded ? 1 : 0, transition: "opacity 200ms ease" }}
          />
        </div>
      ) : (
        <div style={{ padding: "clamp(1.25rem, 3vw, 2rem)", display: "grid", gap: "1rem", justifyItems: "start" }}>
          <CalendarBlank size={28} weight="regular" aria-hidden="true" style={{ color: "var(--color-accent-deep)" }} />
          <p style={{ margin: 0, color: "var(--color-text)", fontWeight: 600 }}>Pick a time that suits you. The calendar is run by Cal.com.</p>
          <button type="button" className="gv-btn gv-js-only" onClick={() => setOpen(true)}>
            Load the calendar
          </button>
          <small style={{ display: "block", margin: 0, fontSize: "0.95rem", lineHeight: 1.5, color: "var(--color-text-muted)" }}>Loading the calendar connects to Cal.com. Nothing is sent to Cal.com before you press the button.</small>
        </div>
      )}
      <div style={{ padding: "0.9rem clamp(1.25rem, 3vw, 2rem)", borderTop: "1px solid var(--color-border)" }}>
        <a href={link} target="_blank" rel="noopener noreferrer" className="gv-link gv-link-arrow">
          Open calendar in new tab <ArrowRight size={15} weight="bold" aria-hidden="true" /><span className="sr-only"> (Cal.com)</span>
        </a>
      </div>
    </div>
  );
}
