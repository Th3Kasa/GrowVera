"use client";

import { useState, useEffect, useRef } from "react";
import { usePathname } from "next/navigation";
import { ArrowRight, CaretDown, List, Phone, X } from "@phosphor-icons/react";
import Logo from "./Logo";
import { isFocusPath } from "./ChromeGate";
import { SITE } from "@/lib/site";

type NavLink = { label: string; href: string };
type NavGroup = { id: string; label: string; links: readonly NavLink[] };

/**
 * Primary nav, left to right: logo | Services | Who We Help | Company | Resources | CTA.
 * Only links to pages that exist on main. Services slugs from CHLOE's copy are not in the repo yet.
 */
const NAV_GROUPS: readonly NavGroup[] = [
  {
    id: "services",
    label: "Services",
    links: [
      { label: "Solar and battery", href: "/solar-and-battery" },
      { label: "HVAC", href: "/hvac" },
    ],
  },
  {
    id: "who",
    label: "Who We Help",
    links: [
      { label: "Solar and battery installers", href: "/solar-and-battery" },
      { label: "HVAC installers", href: "/hvac" },
    ],
  },
  {
    id: "company",
    label: "Company",
    links: [
      { label: "About", href: "/about" },
      { label: "Contact", href: "/contact" },
      { label: "Book", href: "/book" },
    ],
  },
  {
    id: "resources",
    label: "Resources",
    links: [
      { label: "How it works", href: "/how-we-check" },
      { label: "Calculator", href: "/#calculator" },
      { label: "FAQ", href: "/#faq" },
    ],
  },
];
const CTA_LABEL = "Book a Growth Call";
const CTA_HREF = "/book";
const CTA_STYLE = { background: "#FFB020", color: "#0F5132", minHeight: "2.75rem", padding: "0 1.1rem" } as const;

export default function Navbar() {
  const pathname = usePathname();
  const focus = isFocusPath(pathname);
  const [scrolled, setScrolled] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [openGroup, setOpenGroup] = useState<string | null>(null);
  const navRef = useRef<HTMLElement>(null);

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

  // Desktop dropdowns: close on Escape or on a click outside the nav.
  useEffect(() => {
    if (!openGroup) return;
    const onDown = (e: MouseEvent) => {
      if (navRef.current && !navRef.current.contains(e.target as Node)) setOpenGroup(null);
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpenGroup(null);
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
        <nav ref={navRef} aria-label="Primary" className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex items-center justify-between gap-3 sm:gap-6" style={{ height: "4rem" }}>
          <a href="/" aria-label="GrowVera home" className="inline-flex items-center" style={{ minHeight: "2.75rem" }}><Logo size="sm" dark /></a>

          <ul className="hidden lg:flex items-center gap-1" style={{ listStyle: "none", margin: 0, padding: 0 }}>
            {NAV_GROUPS.map((group) => {
              const isOpen = openGroup === group.id;
              const panelId = `nav-${group.id}`;
              return (
                <li key={group.id} className="relative">
                  <button
                    type="button"
                    className="gv-navlink text-sm font-medium inline-flex items-center gap-1 px-2"
                    style={{ minHeight: "2.75rem" }}
                    aria-expanded={isOpen}
                    aria-controls={panelId}
                    onClick={() => setOpenGroup(isOpen ? null : group.id)}
                  >
                    {group.label} <CaretDown size={14} weight="bold" aria-hidden="true" />
                  </button>
                  {isOpen && (
                    <ul
                      id={panelId}
                      className="absolute left-0 top-full min-w-[16rem] rounded-xl p-2"
                      style={{ listStyle: "none", margin: "0.5rem 0 0", background: "var(--color-bg)", border: "1px solid var(--color-border)", boxShadow: "0 12px 32px rgba(15, 81, 50, 0.12)" }}
                    >
                      {group.links.map((link) => (
                        <li key={`${group.id}-${link.href}-${link.label}`}>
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
                    </ul>
                  )}
                </li>
              );
            })}
          </ul>

          <div className="flex items-center gap-2">
            <a
              href={SITE.phoneHref}
              className="gv-icon-btn lg:hidden flex items-center justify-center rounded-full"
              style={{ width: "2.75rem", height: "2.75rem" }}
              aria-label={`Call GrowVera on ${SITE.phone}`}
            >
              <Phone size={18} weight="bold" aria-hidden="true" />
            </a>
            <a
              href={CTA_HREF}
              className="hidden lg:inline-flex items-center gap-2 rounded-full text-sm font-semibold whitespace-nowrap"
              style={CTA_STYLE}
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
        <div id="mobile-nav" className="fixed inset-x-0 bottom-0 z-40 lg:hidden flex flex-col overflow-y-auto" style={{ top: "4rem", background: "var(--color-bg)" }}>
          <div className="flex flex-col px-6 py-6 gap-6">
            {NAV_GROUPS.map((group) => (
              <section key={group.id} aria-labelledby={`mobile-${group.id}`}>
                <h2 id={`mobile-${group.id}`} className="text-sm font-semibold uppercase tracking-wide" style={{ color: "var(--color-text-muted)", margin: "0 0 0.25rem" }}>
                  {group.label}
                </h2>
                <ul style={{ listStyle: "none", margin: 0, padding: 0 }}>
                  {group.links.map((link) => (
                    <li key={`${group.id}-${link.href}-${link.label}`}>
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
              </section>
            ))}
            <a
              href={CTA_HREF}
              onClick={() => setMenuOpen(false)}
              className="inline-flex items-center justify-center gap-2 rounded-full text-base font-semibold"
              style={CTA_STYLE}
            >
              {CTA_LABEL} <ArrowRight size={16} weight="bold" aria-hidden="true" />
            </a>
          </div>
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
