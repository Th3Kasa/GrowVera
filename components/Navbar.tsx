"use client";

import { useState, useEffect } from "react";
import { List, X } from "@phosphor-icons/react";
import Logo from "./Logo";
import { SITE } from "@/lib/site";
import { formatAud, getOffer } from "@/lib/tiers";

/** `paidAudit` comes from the server (PAID_AUDIT_ENABLED); the link and price show only while the audit is on sale. */
export default function Navbar({ paidAudit = false }: { paidAudit?: boolean }) {
  const navLinks = [
    { label: "How it works", href: "/#how-it-works" },
    { label: "SEO vs AI", href: "/#seo-aeo-geo" },
    { label: "Why us", href: "/#why-growvera" },
    { label: "Industries", href: "/ai-visibility/industries" },
    { label: "How we check", href: "/how-we-check" },
    { label: "Pricing", href: "/pricing" },
    { label: "FAQ", href: "/#faq" },
    ...(paidAudit ? [{ label: `Full Audit · ${formatAud(getOffer("audit")!.price)}`, href: "/#full-audit" }] : []),
  ];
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
        <nav aria-label="Primary" className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 flex items-center justify-between gap-6" style={{ height: "4rem" }}>
          <a href="/" aria-label="GrowVera home" className="inline-flex items-center" style={{ minHeight: "2.75rem" }}><Logo size="sm" dark /></a>

          <ul className="hidden lg:flex items-center gap-6" style={{ listStyle: "none", margin: 0, padding: 0 }}>
            {navLinks.map((link) => (
              <li key={link.label}>
                <a href={link.href} className="gv-navlink text-sm font-medium">{link.label}</a>
              </li>
            ))}
          </ul>

          <div className="flex items-center gap-2">
            <a
              href="/#check"
              className="inline-flex items-center gap-1.5 text-sm font-semibold rounded-full"
              style={{ background: "var(--color-accent)", color: "var(--color-on-accent)", padding: "0.6rem 1.1rem" }}
            >
              Free check
            </a>
            <button
              type="button"
              className="lg:hidden flex items-center justify-center rounded-full"
              style={{ color: "var(--color-text)", width: "2.75rem", height: "2.75rem", border: "1px solid var(--color-border-strong)", background: "var(--color-bg-card)" }}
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
            {[...navLinks, { label: "Free check", href: "/#check" }].map((link) => (
              <li key={link.label}>
                <a
                  href={link.href}
                  onClick={() => setMenuOpen(false)}
                  className="block text-2xl font-bold py-3"
                  style={{ fontFamily: "var(--font-cabinet), Outfit, sans-serif", color: link.label === "Free check" ? "var(--color-accent)" : "var(--color-text)", borderBottom: "1px solid var(--color-border)" }}
                >{link.label}</a>
              </li>
            ))}
          </ul>
          <div className="px-6 pb-10">
            <a href={SITE.bookingUrl} target="_blank" rel="noopener noreferrer" className="text-base font-semibold" style={{ color: "var(--color-accent-deep)" }}>
              Book a call with {SITE.founderFirstName}<span className="sr-only"> (opens in a new tab)</span>
            </a>
            <p className="text-sm mt-3" style={{ color: "var(--color-text-muted)" }}>{SITE.email}</p>
          </div>
        </div>
      )}
    </>
  );
}
