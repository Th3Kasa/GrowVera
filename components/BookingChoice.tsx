"use client";

import { useState } from "react";
import { CalendarBlank, PhoneCall } from "@phosphor-icons/react";
import CalEmbed from "@/components/CalEmbed";
import LeadForm from "@/components/LeadForm";

type Mode = "calendar" | "callback";

/**
 * Presents Cal.com booking and the "rather we reach out?" callback form as a
 * visible either/or choice, right at the top of the booking block — so the
 * callback option is never buried under the ~700px calendar embed. Reuses
 * CalEmbed and LeadForm as-is; this component only supplies the toggle.
 */
export default function BookingChoice() {
  const [mode, setMode] = useState<Mode>("calendar");

  const tabStyle = (active: boolean): React.CSSProperties => ({
    display: "inline-flex",
    alignItems: "center",
    gap: "0.5rem",
    padding: "0.75rem 1.5rem",
    borderRadius: "2rem",
    fontSize: "0.9rem",
    fontWeight: 700,
    border: active ? "1px solid var(--color-accent-border-strong)" : "1px solid var(--color-border)",
    background: active ? "var(--color-accent-soft)" : "var(--color-bg-card)",
    color: active ? "var(--color-accent)" : "var(--color-text-muted)",
    cursor: "pointer",
    transition: "all 0.2s ease",
  });

  return (
    <div>
      <div style={{ display: "flex", justifyContent: "center", gap: "0.75rem", flexWrap: "wrap", marginBottom: "1.75rem" }}>
        <button type="button" onClick={() => setMode("calendar")} style={tabStyle(mode === "calendar")} aria-pressed={mode === "calendar"}>
          <CalendarBlank size={16} weight="bold" /> Pick a time
        </button>
        <button type="button" onClick={() => setMode("callback")} style={tabStyle(mode === "callback")} aria-pressed={mode === "callback"}>
          <PhoneCall size={16} weight="bold" /> Prefer we call you?
        </button>
      </div>
      {mode === "calendar" ? <CalEmbed /> : <LeadForm />}
    </div>
  );
}
