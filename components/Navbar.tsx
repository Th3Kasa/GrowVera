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
    { label: "How we check", href: "/how-we-check" },
    { label: "Pricing", href: "/pricing" },
    { label: "FAQ", href: "/#faq" },
    ...(paidAudit ? [{ label: `Full Audit · ${formatAud(getOffer("audit")!.price)}`, href: "/#full-audit" }] : []),
  ];
  const [scrolled, setScrolled] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 50);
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
    return () => {
      document.body.style.overflow = "";
      for (const el of background) el.removeAttribute("inert");
    };
  }, [menuOpen]);

  return (
    <>
      <nav
        aria-label="Primary"
        className="nav-shell fixed top-3 left-4 md:left-6 z-50"
        style={{ transform: scrolled ? "scale(0.97)" : undefined }}
      >
        <div
          className="flex items-center gap-6 px-6 py-3 rounded-full"
          style={{
            background: scrolled ? "var(--color-glass-strong)" : "var(--color-glass)",
            backdropFilter: "blur(20px)",
            WebkitBackdropFilter: "blur(20px)",
            border: "1px solid var(--color-border)",
            boxShadow: scrolled ? "0 8px 32px rgba(21,24,26,0.14)" : "0 8px 32px rgba(21,24,26,0.08)",
          }}
        >
          <a href="/" aria-label="GrowVera home"><Logo size="sm" dark /></a>

          <div className="hidden md:flex items-center gap-5">
            {navLinks.map((link) => (
              <a
                key={link.label}
                href={link.href}
                className="text-sm font-medium transition-colors duration-200"
                style={{ color: "var(--color-text-muted)" }}
                onMouseEnter={(e) => ((e.target as HTMLAnchorElement).style.color = "var(--color-text-brightest)")}
                onMouseLeave={(e) => ((e.target as HTMLAnchorElement).style.color = "var(--color-text-muted)")}
              >{link.label}</a>
            ))}
          </div>

          <div className="hidden md:block">
            <a
              href="/#check"
              className="inline-flex items-center gap-1.5 text-sm font-semibold px-4 py-2 rounded-full transition-all duration-200"
              style={{ background: "var(--color-accent)", color: "var(--color-on-accent)" }}
            >
              Free audit
            </a>
          </div>

          <button
            className="md:hidden flex items-center justify-center w-8 h-8 rounded-full transition-colors"
            style={{ color: "var(--color-text)" }}
            onClick={() => setMenuOpen(!menuOpen)}
            aria-label={menuOpen ? "Close menu" : "Open menu"}
            aria-expanded={menuOpen}
            aria-controls="mobile-nav"
          >
            {menuOpen ? <X size={18} weight="bold" /> : <List size={18} weight="bold" />}
          </button>
        </div>
      </nav>

      {menuOpen && (
        <div
          id="mobile-nav"
          className="fixed inset-0 z-40 md:hidden flex flex-col"
          style={{ background: "var(--color-bg)" }}
        >
          <div className="flex flex-col items-center justify-center flex-1 gap-2">
            {[...navLinks, { label: "Free audit", href: "/#check" }].map((link) => (
              <a
                key={link.label}
                href={link.href}
                onClick={() => setMenuOpen(false)}
                className="text-4xl font-bold py-3 px-6 rounded-2xl transition-colors"
                style={{ fontFamily: "var(--font-cabinet), Outfit, sans-serif", color: link.label === "Free audit" ? "var(--color-accent)" : "var(--color-text)", textAlign: "center" }}
              >{link.label}</a>
            ))}
          </div>
          <div className="pb-10 text-center">
            <p className="text-sm" style={{ color: "var(--color-text-muted)" }}>{SITE.email}</p>
          </div>
        </div>
      )}
    </>
  );
}
