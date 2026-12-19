"use client";

import { useEffect, useState } from "react";
import { ArrowRight } from "@phosphor-icons/react";
import { SERVICE_NAMES } from "@/lib/services";
import { PLAN_EVENT, readPlan } from "./BookPlan";

/**
 * Cal.com calendar in a card, loaded on its own (owner, 17 Dec 2026: no click-to-load button).
 * The frame is added after the page has started in the browser, so its onLoad always fires and the
 * grey skeleton never sticks; a timer clears the skeleton anyway if Cal.com is slow. The privacy
 * policy says Cal.com gets the visitor's IP address and browser details when /book opens.
 * Without JavaScript the "Open calendar in new tab" link still books.
 * With a plan picked on /book (`planNames`, ?plan=), the plan name goes into the booking notes.
 * The frame is sized to Cal.com's month view so the dates and times show without an inner scrollbar.
 */
export default function CalendarEmbed({ url, title, planNames }: { url: string; title: string; planNames?: Record<string, string> }) {
  const [mounted, setMounted] = useState(false);
  const [loaded, setLoaded] = useState(false);
  const [plan, setPlan] = useState<string | null>(null);

  useEffect(() => {
    setMounted(true);
    const t = window.setTimeout(() => setLoaded(true), 8000);
    return () => window.clearTimeout(t);
  }, []);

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
    u.searchParams.set("notes", `${SERVICE_NAMES[plan] ? "Service" : "Plan"}: ${planNames[plan]}`);
    return u.toString();
  };
  const link = withPlan(url);
  const embedUrl = new URL(link);
  embedUrl.searchParams.set("embed", "true");
  embedUrl.searchParams.set("layout", "month_view");
  const embed = embedUrl.toString();

  return (
    <div style={{ borderRadius: "var(--radius-1)", background: "var(--color-bg-card)", overflow: "hidden" }}>
      <div className="gv-cal-box" style={{ position: "relative" }}>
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
        {mounted ? (
          <iframe
            src={embed}
            title={title}
            className="gv-cal-frame"
            onLoad={() => setLoaded(true)}
            style={{ opacity: loaded ? 1 : 0, transition: "opacity 200ms ease" }}
          />
        ) : (
          <div className="gv-cal-frame" />
        )}
      </div>
      <div style={{ padding: "0.9rem clamp(1.25rem, 3vw, 2rem)", borderTop: "1px solid var(--color-border)" }}>
        <a href={link} target="_blank" rel="noopener noreferrer" className="gv-link gv-link-arrow">
          Open calendar in new tab <ArrowRight size={15} weight="bold" aria-hidden="true" /><span className="sr-only"> (Cal.com)</span>
        </a>
      </div>
    </div>
  );
}
