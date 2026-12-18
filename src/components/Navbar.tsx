"use client";

import { useState, useEffect, useRef, type KeyboardEvent as ReactKeyboardEvent } from "react";
import { usePathname } from "next/navigation";
import { ArrowRight, CaretDown, List, Phone, X } from "@phosphor-icons/react";
import Logo from "./Logo";
import { isFocusPath } from "./ChromeGate";
import { SITE } from "@/lib/site";
import { CTA_HREF, CTA_LABEL, NAV_ITEMS, type NavItem } from "@/lib/navigation";

/**
 * Primary nav, left to right: logo | Services (menu) | Who We Service (menu) | About | Blogs | Talk to Basem.
 * The items live in src/lib/navigation.ts, shared with the footer.
 * The two menus are always in the DOM and hidden until opened, so every link is in the server HTML for crawlers
 * and for visitors without JavaScript. Amber stays off buttons and links (design system), so the button is a plain gv-btn.
 */
const MENUS = NAV_ITEMS.filter((item): item is Extract<NavItem, { kind: "menu" }> => item.kind === "menu");
const PLAIN_LINKS = NAV_ITEMS.filter((item): item is Extract<NavItem, { kind: "link" }> => item.kind === "link");

export default function Navbar() {
  const pathname = usePathname();
  const focus = isFocusPath(pathname);
  const [scrolled, setScrolled] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [openGroup, setOpenGroup] = useState<string | null>(null);
  const navRef = useRef<HTMLElement>(null);
  const triggerRefs = useRef<Record<string, HTMLButtonElement | null>>({});
  const panelRefs = useRef<Record<string, HTMLUListElement | null>>({});
  // Which item to focus once a dropdown has rendered open (keyboard opens only).
  const focusOnOpen = useRef<"first" | "last" | null>(null);

  const closeGroup = (id: string, returnFocus: boolean) => {
    setOpenGroup(null);
    if (returnFocus) triggerRefs.current[id]?.focus();
  };

  const panelItems = (id: string): HTMLAnchorElement[] =>
    Array.from(panelRefs.current[id]?.querySelectorAll<HTMLAnchorElement>("a[href]") ?? []);

  /** On the trigger: Down/Up opens the menu and lands on the first/last item (or jumps into it when already open). */
  const onTriggerKeyDown = (e: ReactKeyboardEvent<HTMLButtonElement>, id: string, isOpen: boolean) => {
    if (e.key !== "ArrowDown" && e.key !== "ArrowUp") return;
    e.preventDefault();
    if (isOpen) {
      const items = panelItems(id);
      (e.key === "ArrowDown" ? items[0] : items[items.length - 1])?.focus();
    } else {
      focusOnOpen.current = e.key === "ArrowDown" ? "first" : "last";
      setOpenGroup(id);
    }
  };

  /** Inside the menu: Up/Down move (wrapping), Home/End jump, Escape closes and returns focus to the trigger. */
  const onPanelKeyDown = (e: ReactKeyboardEvent<HTMLUListElement>, id: string) => {
    const items = panelItems(id);
    const idx = items.indexOf(document.activeElement as HTMLAnchorElement);
    if (e.key === "ArrowDown") {
      e.preventDefault();
      items[(idx + 1) % items.length]?.focus();
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      items[(idx - 1 + items.length) % items.length]?.focus();
    } else if (e.key === "Home") {
      e.preventDefault();
      items[0]?.focus();
    } else if (e.key === "End") {
      e.preventDefault();
      items[items.length - 1]?.focus();
    } else if (e.key === "Escape") {
      e.preventDefault();
      e.stopPropagation();
      closeGroup(id, true);
    } else if (e.key === "Tab") {
      setOpenGroup(null);
    }
  };

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    const background = [document.getElementById("content"), document.querySelector("footer")].filter((el): el is HTMLElement => el instanceof HTMLElement);
    if (menuOpen) {
      document.body.style.overflow = "hidden";
      for (const el of background) el.setAttribute("inert", "");
    } else {
      document.body.style.overflow = "";
      for (const el of background) el.removeAttribute("inert");
    }
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setMenuOpen(false);
    };
    if (menuOpen) window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = "";
      for (const el of background) el.removeAttribute("inert");
      window.removeEventListener("keydown", onKey);
    };
  }, [menuOpen]);

  // Desktop dropdowns: focus the requested item after a keyboard open; close on Escape or a click outside the nav.
  useEffect(() => {
    if (!openGroup) return;
    if (focusOnOpen.current) {
      const items = panelItems(openGroup);
      (focusOnOpen.current === "first" ? items[0] : items[items.length - 1])?.focus();
      focusOnOpen.current = null;
    }
    const onDown = (e: MouseEvent) => {
      if (navRef.current && !navRef.current.contains(e.target as Node)) setOpenGroup(null);
    };
    const onKey = (e: KeyboardEvent) => {
      // Escape while focus is on the trigger (not inside the panel): close and keep focus on the trigger.
      if (e.key === "Escape") closeGroup(openGroup, true);
    };
    document.addEventListener("mousedown", onDown);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("mousedown", onDown);
      document.removeEventListener("keydown", onKey);
    };
  }, [openGroup]);

  if (focus) {
    return (
      <header className="fixed inset-x-0 top-0 z-50" style={{ background: "var(--color-glass-strong)", borderBottom: "1px solid var(--color-border)" }}>
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex items-center" style={{ height: "4rem" }}>
          <a href="/" aria-label="GrowVera home" className="inline-flex items-center" style={{ minHeight: "2.75rem" }}><Logo size="sm" dark /></a>
        </div>
      </header>
    );
  }

  return (
    <>
      <header
        className="nav-shell fixed inset-x-0 top-0 z-50"
        style={{
          background: scrolled || menuOpen ? "var(--color-glass-strong)" : "var(--color-glass)",
          backdropFilter: "blur(16px)",
          WebkitBackdropFilter: "blur(16px)",
          borderBottom: `1px solid ${scrolled ? "var(--color-border)" : "transparent"}`,
        }}
      >
        <nav ref={navRef} aria-label="Primary" className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex items-center justify-between gap-3 sm:gap-6" style={{ height: "4.5rem" }}>
          <a href="/" aria-label="GrowVera home" className="inline-flex items-center" style={{ minHeight: "2.75rem" }}><Logo size="sm" dark /></a>

          <ul className="hidden lg:flex items-center gap-1" style={{ listStyle: "none", margin: 0, padding: 0 }}>
            {NAV_ITEMS.map((item) => {
              if (item.kind === "link") {
                return (
                  <li key={item.id}>
                    <a
                      href={item.href}
                      className="gv-navlink text-sm font-medium inline-flex items-center px-2"
                      style={{ minHeight: "2.75rem" }}
                      aria-current={pathname === item.href || pathname?.startsWith(`${item.href}/`) ? "page" : undefined}
                    >
                      {item.label}
                    </a>
                  </li>
                );
              }
              const isOpen = openGroup === item.id;
              const panelId = `nav-${item.id}`;
              return (
                <li key={item.id} className="relative">
                  <button
                    type="button"
                    className="gv-navlink text-sm font-medium inline-flex items-center gap-1 px-2"
                    style={{ minHeight: "2.75rem" }}
                    ref={(el) => { triggerRefs.current[item.id] = el; }}
                    aria-expanded={isOpen}
                    aria-controls={panelId}
                    onClick={() => setOpenGroup(isOpen ? null : item.id)}
                    onKeyDown={(e) => onTriggerKeyDown(e, item.id, isOpen)}
                  >
                    {item.label} <CaretDown size={14} weight="bold" aria-hidden="true" />
                  </button>
                  <ul
                      id={panelId}
                      hidden={!isOpen}
                      ref={(el) => { panelRefs.current[item.id] = el; }}
                      onKeyDown={(e) => onPanelKeyDown(e, item.id)}
                      className="absolute left-0 top-full min-w-[16rem] rounded-xl p-2"
                      style={{ listStyle: "none", margin: "0.5rem 0 0", background: "var(--color-bg)", border: "1px solid var(--color-border)", boxShadow: "0 12px 32px rgba(15, 81, 50, 0.12)" }}
                    >
                      {item.links.map((link) => (
                        <li key={`${item.id}-${link.href}`}>
                          <a
                            href={link.href}
                            onClick={() => setOpenGroup(null)}
                            className="gv-navlink flex items-center text-sm font-medium px-3 rounded-lg"
                            style={{ minHeight: "2.75rem" }}
                          >
                            {link.label}
                          </a>
                        </li>
                      ))}
                      {item.href && (
                        <li style={{ borderTop: "1px solid var(--color-border)", marginTop: "0.25rem", paddingTop: "0.25rem" }}>
                          <a
                            href={item.href}
                            onClick={() => setOpenGroup(null)}
                            className="gv-navlink flex items-center text-sm font-medium px-3 rounded-lg"
                            style={{ minHeight: "2.75rem" }}
                          >
                            All {item.label.toLowerCase()}
                          </a>
                        </li>
                      )}
                  </ul>
                </li>
              );
            })}
          </ul>

          <div className="flex items-center gap-2">
            <a href={SITE.phoneHref} className="gv-navlink hidden xl:inline-flex items-center gap-1.5 text-[0.95rem] font-medium whitespace-nowrap mr-2">
              <Phone size={16} weight="bold" aria-hidden="true" /> {SITE.phone}
            </a>
            <a
              href={SITE.phoneHref}
              className="gv-icon-btn xl:hidden flex items-center justify-center rounded-full"
              style={{ width: "2.75rem", height: "2.75rem" }}
              aria-label={`Call GrowVera on ${SITE.phone}`}
            >
              <Phone size={18} weight="bold" aria-hidden="true" />
            </a>
            <a
              href={CTA_HREF}
              className="gv-btn gv-btn--sm hidden lg:inline-flex whitespace-nowrap"
            >
              {CTA_LABEL} <ArrowRight size={15} weight="bold" aria-hidden="true" />
            </a>
            <button
              type="button"
              className="gv-icon-btn lg:hidden flex items-center justify-center rounded-full"
              style={{ width: "2.75rem", height: "2.75rem" }}
              onClick={() => setMenuOpen(!menuOpen)}
              aria-label={menuOpen ? "Close menu" : "Open menu"}
              aria-expanded={menuOpen}
              aria-controls="mobile-nav"
            >
              {menuOpen ? <X size={18} weight="bold" aria-hidden="true" /> : <List size={18} weight="bold" aria-hidden="true" />}
            </button>
          </div>
        </nav>
      </header>

      {menuOpen && (
        <div id="mobile-nav" className="fixed inset-x-0 bottom-0 z-40 lg:hidden flex flex-col" style={{ top: "4.5rem", background: "var(--color-bg)" }}>
          {/* Only the link list scrolls; the Talk to Basem button stays pinned at the bottom of the panel. */}
          <div className="flex-1 overflow-y-auto">
          <div className="flex flex-col px-6 py-6 gap-6">
            {MENUS.map((group) => (
              <section key={group.id} aria-labelledby={`mobile-${group.id}`}>
                <h2 id={`mobile-${group.id}`} className="text-sm font-semibold uppercase tracking-wide" style={{ color: "var(--color-text-muted)", margin: "0 0 0.25rem" }}>
                  {group.label}
                </h2>
                <ul style={{ listStyle: "none", margin: 0, padding: 0 }}>
                  {group.links.map((link) => (
                    <li key={`${group.id}-${link.href}`}>
                      <a
                        href={link.href}
                        onClick={() => setMenuOpen(false)}
                        className="block text-xl font-bold py-3"
                        style={{ fontFamily: "var(--font-display), system-ui, sans-serif", color: "var(--color-text)", borderBottom: "1px solid var(--color-border)", minHeight: "2.75rem" }}
                      >
                        {link.label}
                      </a>
                    </li>
                  ))}
                  {group.href && (
                    <li>
                      <a
                        href={group.href}
                        onClick={() => setMenuOpen(false)}
                        className="block text-xl font-bold py-3"
                        style={{ fontFamily: "var(--font-display), system-ui, sans-serif", color: "var(--color-text)", borderBottom: "1px solid var(--color-border)", minHeight: "2.75rem" }}
                      >
                        All {group.label.toLowerCase()}
                      </a>
                    </li>
                  )}
                </ul>
              </section>
            ))}
            <ul style={{ listStyle: "none", margin: 0, padding: 0 }}>
              {PLAIN_LINKS.map((link) => (
                <li key={link.id}>
                  <a
                    href={link.href}
                    onClick={() => setMenuOpen(false)}
                    className="block text-xl font-bold py-3"
                    style={{ fontFamily: "var(--font-display), system-ui, sans-serif", color: "var(--color-text)", borderBottom: "1px solid var(--color-border)", minHeight: "2.75rem" }}
                  >
                    {link.label}
                  </a>
                </li>
              ))}
            </ul>
          </div>
          <div className="px-6 pb-6">
            <p className="text-sm" style={{ color: "var(--color-text-muted)" }}>
              <a href={SITE.phoneHref} style={{ color: "inherit", display: "inline-block", padding: "0.5rem 0" }}>{SITE.phone}</a>
              {" · "}
              {SITE.email}
            </p>
          </div>
          </div>
          <div className="px-6 py-3" style={{ borderTop: "1px solid var(--color-border)", background: "var(--color-bg)" }}>
            <a
              href={CTA_HREF}
              onClick={() => setMenuOpen(false)}
              className="gv-btn gv-btn--block"
            >
              {CTA_LABEL} <ArrowRight size={16} weight="bold" aria-hidden="true" />
            </a>
          </div>
        </div>
      )}
    </>
  );
}
