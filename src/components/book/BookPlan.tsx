"use client";

import { useEffect, useState } from "react";

/** Fired when the visitor picks a plan on /book; CalendarEmbed listens so Cal.com gets the plan in its notes. */
export const PLAN_EVENT = "gv:book-plan";

/**
 * The plan named by ?plan= on /book, or the service named by ?service= (a service slug from src/lib/services.ts),
 * if it is one of `names`. Client only: the page itself stays static.
 */
export function readPlan(names: Record<string, string>): string | null {
  if (typeof window === "undefined") return null;
  const params = new URLSearchParams(window.location.search);
  const id = params.get("plan") ?? params.get("service");
  return id && id in names ? id : null;
}

/**
 * "You're booking about: Booked Plus". Reads ?plan= (set by the plan buttons on
 * /book and home) or ?service= (set by the service pages), marks the matching card below, and follows the "Pick a time for this plan"
 * buttons on this page without reloading it. Renders nothing until a known plan is picked, and
 * nothing at all without JavaScript, where the buttons are plain #book-call anchors.
 */
export default function BookPlan({ names }: { names: Record<string, string> }) {
  const [plan, setPlan] = useState<string | null>(null);

  useEffect(() => {
    const pick = (id: string | null) => {
      setPlan(id);
      document.querySelectorAll("[data-plan-card]").forEach((el) => {
        if (el.getAttribute("data-plan-card") === id) el.setAttribute("data-picked", "");
        else el.removeAttribute("data-picked");
      });
      window.dispatchEvent(new CustomEvent(PLAN_EVENT, { detail: id }));
    };
    pick(readPlan(names));

    const onClick = (event: MouseEvent) => {
      const link = (event.target as Element | null)?.closest?.('[data-plan-card] a[href="#book-call"]');
      const id = link?.closest("[data-plan-card]")?.getAttribute("data-plan-card");
      if (!id || !(id in names)) return;
      const url = new URL(window.location.href);
      url.searchParams.set("plan", id);
      url.hash = "book-call";
      window.history.replaceState(null, "", url);
      pick(id);
    };
    document.addEventListener("click", onClick);
    return () => document.removeEventListener("click", onClick);
  }, [names]);

  if (!plan) return null;
  return (
    <p data-plan-note="" role="status" style={{ margin: "0 0 0.9rem", display: "inline-flex", alignItems: "center", gap: "0.5rem", flexWrap: "wrap", fontSize: "0.92rem", color: "var(--color-text)", background: "var(--color-accent-soft)", border: "1px solid var(--color-accent-border-soft)", borderRadius: 999, padding: "0.35rem 0.85rem" }}>
      You&apos;re booking about: <b style={{ fontWeight: 700 }}>{names[plan]}</b>
    </p>
  );
}
