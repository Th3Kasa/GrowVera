"use client";

import { useState, useEffect } from "react";
import { usePathname } from "next/navigation";
import { ArrowRight, List, Phone, X } from "@phosphor-icons/react";
import Logo from "./Logo";
import { isFocusPath } from "./ChromeGate";
import { SITE } from "@/lib/site";

/** Five links and one primary button. The paid plans are on /pricing. */
const NAV_LINKS = [
  { label: "How it works", href: "/how-we-check" },
  { label: "Pricing", href: "/pricing" },
  { label: "Calculator", href: "/#calculator" },
  { label: "FAQ", href: "/#faq" },
  { label: `Talk to ${SITE.founderFirstName}`, href: SITE.bookPath },
] as const;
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
      {/* Floating pill on desktop (inset 12px, rounded, bordered); a full-width bar on phones. */}
      <header className="gv-navwrap fixed inset-x-0 top-0 z-50 lg:px-3 lg:pt-3" data-scrolled={scrolled || menuOpen ? "true" : undefined} style={{ pointerEvents: "none" }}>
        <nav
          aria-label="Primary"
          className="nav-shell gv-navpill max-w-7xl mx-auto px-4 sm:px-6 lg:pl-6 lg:pr-2 flex items-center justify-between gap-3 sm:gap-6"
          data-scrolled={scrolled || menuOpen ? "true" : undefined}
          style={{ height: "4rem", pointerEvents: "auto" }}
        >
          <a href="/" aria-label="GrowVera home" className="inline-flex items-center" style={{ minHeight: "2.75rem" }}><Logo size="sm" dark /></a>

          <ul className="hidden lg:flex items-center gap-5" style={{ listStyle: "none", margin: 0, padding: 0 }}>
            {NAV_LINKS.map((link) => (
              <li key={link.label}>
                <a href={link.href} className="gv-navlink text-sm font-medium">{link.label}</a>
              </li>
            ))}
          </ul>

          <div className="flex items-center gap-2">
            <a href={SITE.phoneHref} className="gv-phonepill hidden lg:inline-flex items-center gap-1.5 text-sm font-semibold whitespace-nowrap">
              <Phone size={16} weight="bold" aria-hidden="true" /> {SITE.phone}
            </a>
            <a
              href={SITE.phoneHref}
              className="gv-icon-btn lg:hidden flex items-center justify-center rounded-full"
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
        <div id="mobile-nav" className="fixed inset-x-0 bottom-0 z-40 lg:hidden flex flex-col overflow-y-auto" style={{ top: "4rem", background: "var(--color-bg)" }}>
          <ul className="flex flex-col px-6 py-6 gap-1" style={{ listStyle: "none", margin: 0 }}>
            {[...NAV_LINKS, { label: CHECK_LABEL, href: checkHref(pathname) }].map((link) => (
              <li key={link.label}>
                <a
                  href={link.href}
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
