"use client";

import { useRef, useState, type KeyboardEvent, type ReactNode } from "react";

export interface TabItem {
  id: string;
  label: string;
  content: ReactNode;
}

/**
 * WAI-ARIA tabs: buttons with role="tab", aria-selected and aria-controls;
 * arrow keys, Home and End move between tabs. Every panel is in the HTML (the
 * inactive ones carry `hidden`), so the content is there without JavaScript
 * for crawlers and the rendered-page checks. `variant="slides"` is the same
 * pattern styled as a two-slide carousel with previous / next buttons.
 */
export default function Tabs({ items, label, variant = "tabs" }: { items: TabItem[]; label: string; variant?: "tabs" | "slides" }) {
  const [active, setActive] = useState(0);
  const refs = useRef<(HTMLButtonElement | null)[]>([]);

  function select(i: number, focus = false) {
    const next = (i + items.length) % items.length;
    setActive(next);
    if (focus) refs.current[next]?.focus();
  }

  function onKey(e: KeyboardEvent<HTMLButtonElement>, i: number) {
    const keys: Record<string, number> = { ArrowRight: i + 1, ArrowDown: i + 1, ArrowLeft: i - 1, ArrowUp: i - 1, Home: 0, End: items.length - 1 };
    if (!(e.key in keys)) return;
    e.preventDefault();
    select(keys[e.key], true);
  }

  const slides = variant === "slides";
  return (
    <div className={slides ? "gv-slides" : "gv-tabs"}>
      <div role="tablist" aria-label={label} style={{ display: "flex", flexWrap: "wrap", gap: "0.5rem", marginBottom: "1.1rem", justifyContent: slides ? "center" : "flex-start" }}>
        {items.map((item, i) => (
          <button
            key={item.id}
            ref={(el) => {
              refs.current[i] = el;
            }}
            id={`tab-${item.id}`}
            role="tab"
            type="button"
            aria-selected={active === i}
            aria-controls={`panel-${item.id}`}
            tabIndex={active === i ? 0 : -1}
            onClick={() => select(i)}
            onKeyDown={(e) => onKey(e, i)}
            className="gv-tab"
          >
            {slides ? <span aria-hidden="true" style={{ fontFamily: "ui-monospace, SFMono-Regular, Menlo, monospace", marginRight: "0.4rem" }}>{String(i + 1).padStart(2, "0")}</span> : null}
            {item.label}
          </button>
        ))}
      </div>
      {items.map((item, i) => (
        <div key={item.id} id={`panel-${item.id}`} role="tabpanel" aria-labelledby={`tab-${item.id}`} tabIndex={0} hidden={active !== i} className="gv-tabpanel">
          {item.content}
        </div>
      ))}
      {slides ? (
        <div style={{ display: "flex", justifyContent: "center", gap: "0.6rem", marginTop: "1rem" }}>
          <button type="button" className="gv-tab" onClick={() => select(active - 1)} aria-controls={items.map((it) => `panel-${it.id}`).join(" ")}>
            <span aria-hidden="true">←</span> Previous
          </button>
          <button type="button" className="gv-tab" onClick={() => select(active + 1)} aria-controls={items.map((it) => `panel-${it.id}`).join(" ")}>
            Next <span aria-hidden="true">→</span>
          </button>
        </div>
      ) : null}
    </div>
  );
}
