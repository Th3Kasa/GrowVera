"use client";

import { useState, useEffect } from "react";
import { usePathname } from "next/navigation";
import { ArrowRight, List, Phone, X } from "@phosphor-icons/react";
import Logo from "./Logo";
import { isFocusPath } from "./ChromeGate";
import { SITE } from "@/lib/site";

/** Five links, the phone and one primary button (redesign, Dec 2026). "Talk to Basem" stays in the mobile menu and footer. */
const NAV_LINKS = [
  { label: "How it works", href: "/how-we-check" },
  { label: "Solar & Battery", href: "/solar-and-battery" },
  { label: "HVAC", href: "/hvac" },
  { label: "Packages", href: "/packages" },
  { label: "SEO vs AI", href: "/seo-vs-ai-search" },
] as const;
const MOBILE_EXTRA = [{ label: `Talk to ${SITE.founderFirstName}`, href: SITE.bookPath }] as const;
const isActive = (pathname: string | null, href: string) => !!pathname && (pathname === href || pathname.startsWith(`${href}/`));
const CHECK_LABEL = "Get my free Scorecard";
/** The one off-page Scorecard target. On the home page the button stays on the page, at the hero form. */
const CHECK_HREF = "/audit#check";
const checkHref = (pathname: string | null) => (pathname === "/" ? "#check" : CHECK_HREF);

export default function Navbar() {
  const pathname = usePathname();
  const focus = isFocusPath(pathname);
  const [scrolled, setScrolled] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);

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
        <nav aria-label="Primary" className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex items-center justify-between gap-3 sm:gap-6" style={{ height: "4.5rem" }}>
          <a href="/" aria-label="GrowVera home" className="inline-flex items-center" style={{ minHeight: "2.75rem" }}><Logo size="sm" dark /></a>

          <ul className="hidden lg:flex items-center gap-6 xl:gap-8" style={{ listStyle: "none", margin: 0, padding: 0 }}>
            {NAV_LINKS.map((link) => (
              <li key={link.label}>
                <a href={link.href} className="gv-navlink text-[0.95rem] font-medium" aria-current={isActive(pathname, link.href) ? "page" : undefined}>{link.label}</a>
              </li>
            ))}
            {/* Shown from xl up, where it fits; below that it lives in the menu. scripts/seo-html-check.mjs wants /book in this nav. */}
            {MOBILE_EXTRA.map((link) => (
              <li key={link.label} className="hidden xl:list-item">
                <a href={link.href} className="gv-navlink text-[0.95rem] font-medium" aria-current={isActive(pathname, link.href) ? "page" : undefined}>{link.label}</a>
              </li>
            ))}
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
            <a href={checkHref(pathname)} className="gv-btn gv-btn--sm max-[419px]:!hidden whitespace-nowrap px-3 sm:px-[1.05rem]">
              {CHECK_LABEL} <ArrowRight size={15} weight="bold" aria-hidden="true" />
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
        <div id="mobile-nav" className="fixed inset-x-0 bottom-0 z-40 lg:hidden flex flex-col overflow-y-auto" style={{ top: "4.5rem", background: "var(--color-bg)" }}>
          <ul className="flex flex-col px-6 py-6 gap-1" style={{ listStyle: "none", margin: 0 }}>
            {[...NAV_LINKS, ...MOBILE_EXTRA, { label: CHECK_LABEL, href: checkHref(pathname) }].map((link) => (
              <li key={link.label}>
                <a
                  href={link.href}
                  aria-current={isActive(pathname, link.href) ? "page" : undefined}
                  onClick={() => setMenuOpen(false)}
                  className="block text-2xl font-bold py-3"
                  style={{ fontFamily: "var(--font-display), system-ui, sans-serif", color: link.label === CHECK_LABEL ? "var(--color-accent-deep)" : "var(--color-text)", borderBottom: "1px solid var(--color-border)" }}
                >{link.label}</a>
              </li>
            ))}
          </ul>
          <div className="px-6 pb-10">
            <p className="text-sm" style={{ color: "var(--color-text-muted)" }}>
              <a href={SITE.phoneHref} style={{ color: "inherit", display: "inline-block", padding: "0.5rem 0" }}>{SITE.phone}</a>
              {" · "}
              {SITE.email}
            </p>
          </div>
        </div>
      )}
    </>
  );
}
