"use client";

import { useState } from "react";
import { CalendarBlank } from "@phosphor-icons/react";

/**
 * Click-to-load Cal.com calendar. Nothing is requested from Cal.com until the
 * visitor presses the button (privacy policy: nothing reaches Cal.com unless the
 * visitor opens it). The plain link works without JavaScript.
 */
export default function CalendarEmbed({ url, title }: { url: string; title: string }) {
  const [open, setOpen] = useState(false);
  const embed = `${url}${url.includes("?") ? "&" : "?"}embed=true&layout=month_view`;
  if (open) {
    return (
      <div>
        <iframe src={embed} title={title} className="gv-cal-frame" loading="lazy" />
        <p style={{ fontSize: "var(--step-1)", color: "var(--color-text-muted)", marginTop: "0.6rem" }}>
          Calendar not showing?{" "}
          <a href={url} target="_blank" rel="noopener noreferrer" className="gv-link">
            Open it in a new tab<span className="sr-only"> (Cal.com)</span>
          </a>
        </p>
      </div>
    );
  }
  return (
    <div className="gv-e1" style={{ padding: "clamp(1.25rem, 3vw, 2rem)", display: "grid", gap: "1rem", justifyItems: "start" }}>
      <CalendarBlank size={28} weight="regular" aria-hidden="true" style={{ color: "var(--ink-700)" }} />
      <p style={{ margin: 0, color: "var(--color-text)", fontWeight: 600 }}>Pick a time that suits you. The calendar is run by Cal.com.</p>
      <button type="button" className="gv-btn gv-js-only" onClick={() => setOpen(true)}>
        Load the calendar
      </button>
      <a href={url} target="_blank" rel="noopener noreferrer" className="gv-link">
        Or open the calendar in a new tab<span className="sr-only"> (Cal.com)</span>
      </a>
      <p style={{ margin: 0, fontSize: "var(--step-1)", color: "var(--color-text-muted)" }}>Loading the calendar connects to Cal.com. Nothing is sent to Cal.com before you press the button.</p>
    </div>
  );
}
