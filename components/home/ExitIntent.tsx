"use client";

import { useEffect, useRef } from "react";

const KEY = "gv_exit_offer_seen";

/**
 * Offers the free check once per browser session when a desktop visitor's
 * pointer leaves through the top of the window, and only after 8 seconds on
 * the page. A native modal <dialog>: the rest of the page is inert while it is
 * open, focus stays inside it, Escape closes it and focus returns to where it
 * was. No countdown and no urgency wording.
 */
export default function ExitIntent({ href = "#check" }: { href?: string }) {
  const ref = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    const dialog = ref.current;
    if (!dialog || typeof dialog.showModal !== "function") return;
    if (!window.matchMedia("(hover: hover) and (pointer: fine) and (min-width: 1024px)").matches) return;
    try {
      if (window.sessionStorage.getItem(KEY)) return;
    } catch {
      return;
    }
    let armed = false;
    const timer = window.setTimeout(() => (armed = true), 8000);
    const onLeave = (e: MouseEvent) => {
      if (!armed || e.relatedTarget || e.clientY > 0 || dialog.open) return;
      if (document.querySelector("[data-lead-form] :focus")) return; // someone is typing in the form
      try {
        window.sessionStorage.setItem(KEY, "1");
      } catch {
        /* storage blocked */
      }
      document.removeEventListener("mouseout", onLeave);
      dialog.showModal();
    };
    document.addEventListener("mouseout", onLeave);
    return () => {
      window.clearTimeout(timer);
      document.removeEventListener("mouseout", onLeave);
    };
  }, []);

  const close = () => ref.current?.close();

  return (
    <dialog
      ref={ref}
      aria-labelledby="exit-title"
      aria-describedby="exit-text"
      onClick={(e) => {
        if (e.target === e.currentTarget) close();
      }}
      className="gv-exit"
    >
      <div style={{ padding: "1.75rem", maxWidth: "26rem" }}>
        <h2 id="exit-title" style={{ fontFamily: "var(--font-cabinet), Outfit, sans-serif", fontSize: "1.5rem", fontWeight: 800, letterSpacing: "-0.02em", color: "var(--color-text)", lineHeight: 1.15 }}>
          Before you go: ask for a free AI visibility check
        </h2>
        <p id="exit-text" style={{ fontSize: "0.95rem", color: "var(--color-text-muted)", lineHeight: 1.6, marginTop: "0.6rem" }}>
          Tell us your business and area. It is free and needs no logins. Sending the form stores a request; we follow up by email.
        </p>
        <div style={{ display: "flex", flexWrap: "wrap", gap: "0.75rem", marginTop: "1.25rem", alignItems: "center" }}>
          <a href={href} onClick={close} style={{ display: "inline-flex", alignItems: "center", padding: "0.85rem 1.3rem", borderRadius: 999, background: "var(--color-accent)", color: "var(--color-on-accent)", fontWeight: 700, textDecoration: "none" }}>
            Run my free AI visibility check
          </a>
          <button type="button" onClick={close} autoFocus style={{ padding: "0.85rem 1.1rem", borderRadius: 999, background: "transparent", border: "1px solid var(--color-border-input)", color: "var(--color-text)", fontWeight: 600, cursor: "pointer" }}>
            No thanks
          </button>
        </div>
      </div>
    </dialog>
  );
}
