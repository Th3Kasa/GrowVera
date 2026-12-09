"use client";

import { useState } from "react";
import { ArrowRight, CalendarBlank } from "@phosphor-icons/react";

/**
 * Click-to-load Cal.com calendar in a card. Nothing is requested from Cal.com
 * until the visitor presses the button (privacy policy: nothing reaches Cal.com
 * unless the visitor opens it). Once loading, a grey skeleton shows until the
 * iframe has loaded, and the "Open calendar in new tab" button is always there.
 */
export default function CalendarEmbed({ url, title }: { url: string; title: string }) {
  const [open, setOpen] = useState(false);
  const [loaded, setLoaded] = useState(false);
  const embed = `${url}${url.includes("?") ? "&" : "?"}embed=true&layout=month_view`;

  return (
    <div style={{ border: "1px solid var(--color-border-strong)", borderRadius: "1rem", background: "var(--color-bg-card)", overflow: "hidden" }}>
      {open ? (
        <div style={{ position: "relative", minHeight: "34rem" }}>
          {loaded ? null : (
            <div aria-hidden="true" data-calendar-skeleton="" className="animate-pulse" style={{ position: "absolute", inset: 0, padding: "1.25rem", display: "grid", gap: "0.9rem", alignContent: "start", background: "var(--color-bg-card)" }}>
              <div style={{ height: "2.25rem", width: "45%", borderRadius: "0.5rem", background: "#e5e5e5" }} />
              <div style={{ display: "grid", gridTemplateColumns: "repeat(7, 1fr)", gap: "0.5rem" }}>
                {Array.from({ length: 35 }, (_, i) => (
                  <div key={i} style={{ height: "2.5rem", borderRadius: "0.45rem", background: "#f0f0f0" }} />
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
          <CalendarBlank size={28} weight="regular" aria-hidden="true" style={{ color: "var(--ink-700)" }} />
          <p style={{ margin: 0, color: "var(--color-text)", fontWeight: 600 }}>Pick a time that suits you. The calendar is run by Cal.com.</p>
          <button type="button" className="gv-btn gv-js-only" onClick={() => setOpen(true)}>
            Load the calendar
          </button>
          <p style={{ margin: 0, fontSize: "var(--step-1)", color: "var(--color-text-muted)" }}>Loading the calendar connects to Cal.com. Nothing is sent to Cal.com before you press the button.</p>
        </div>
      )}
      <div style={{ padding: "0.9rem clamp(1.25rem, 3vw, 2rem)", borderTop: "1px solid var(--color-border)" }}>
        <a href={url} target="_blank" rel="noopener noreferrer" className="gv-link" style={{ fontWeight: 700 }}>
          Open calendar in new tab <ArrowRight size={15} weight="bold" aria-hidden="true" /><span className="sr-only"> (Cal.com)</span>
        </a>
      </div>
    </div>
  );
}
