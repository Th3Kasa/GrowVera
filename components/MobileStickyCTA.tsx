"use client";

import { useEffect, useState } from "react";
import { usePathname } from "next/navigation";
import { ArrowRight } from "@phosphor-icons/react";
import { formatAud, getOffer } from "@/lib/tiers";
import { isFocusPath } from "./ChromeGate";

/**
 * Persistent mobile-only audit bar. The desktop nav already
 * has an always-visible accent pill (Navbar.tsx); on mobile that pill is
 * hidden behind the hamburger menu, so this fills the gap with a fixed bottom
 * CTA that's on screen for the whole scroll. Fades out once the footer (which
 * has its own audit link) scrolls into view, so it never sits awkwardly on
 * top of it — and hides on /audit itself, where the booking block is already
 * the whole page.
 */
export default function MobileStickyCTA({ paidAudit = false }: { paidAudit?: boolean }) {
  const pathname = usePathname();
  const [footerVisible, setFooterVisible] = useState(false);
  const [formVisible, setFormVisible] = useState(false);
  // Starts hidden on the homepage, where the hero form is on screen at load (no flash of the bar).
  const [heroVisible, setHeroVisible] = useState(pathname === "/");
  /** The form on this page (#check) when there is one, so the bar never leaves the page. */
  const [checkHref, setCheckHref] = useState("/#check");
  useEffect(() => {
    setCheckHref(document.getElementById("check") ? "#check" : "/#check");
  }, [pathname]);

  useEffect(() => {
    const footer = document.querySelector("footer");
    if (!footer) return;
    const observer = new IntersectionObserver(
      ([entry]) => setFooterVisible(entry.isIntersecting),
      { rootMargin: "0px", threshold: 0 }
    );
    observer.observe(footer);
    return () => observer.disconnect();
  }, [pathname]);

  // The bar points at the free-check form; hide it while that form is on screen.
  useEffect(() => {
    // LeadForm swaps the form for its success card; the wrapper stays, so watch that.
    const form = document.querySelector("[data-lead-form]") ?? document.getElementById("check");
    if (!form) return;
    const observer = new IntersectionObserver(([entry]) => setFormVisible(entry.isIntersecting), { threshold: 0 });
    observer.observe(form);
    return () => observer.disconnect();
  }, [pathname]);

  // The homepage hero has its own step-1 form and button; hide the bar while it is on screen.
  useEffect(() => {
    const hero = document.querySelector("[data-hero-check]");
    if (!hero) {
      setHeroVisible(false);
      return;
    }
    const observer = new IntersectionObserver(([entry]) => setHeroVisible(entry.isIntersecting), { threshold: 0 });
    observer.observe(hero);
    return () => observer.disconnect();
  }, [pathname]);

  // /audit is the form. /pricing has its own plan buttons, which this bar would cover.
  if (pathname?.startsWith("/audit") || pathname === "/pricing" || isFocusPath(pathname)) return null;
  const hidden = footerVisible || formVisible || heroVisible;

  return (
    <nav
      aria-label="Free check"
      aria-hidden={hidden}
      inert={hidden ? true : undefined}
      className="md:hidden fixed inset-x-0 bottom-0 z-40 px-4"
      style={{
        paddingTop: "0.75rem",
        paddingBottom: "calc(env(safe-area-inset-bottom, 0px) + 0.85rem)",
        background: "var(--color-glass-strong)",
        borderTop: "1px solid var(--color-border-strong)",
        opacity: hidden ? 0 : 1,
        transform: hidden ? "translateY(100%)" : "translateY(0)",
        transition: "opacity 0.25s ease, transform 0.25s ease",
        pointerEvents: hidden ? "none" : "auto",
      }}
    >
      <div style={{ display: "flex", gap: "0.5rem" }}>
        <a href={checkHref} className="gv-btn" style={{ flex: "2 1 0" }}>
          Check my business
          <ArrowRight size={15} weight="bold" aria-hidden="true" />
        </a>
        <a href="/book" className="gv-btn gv-btn--ghost" style={{ flex: "1 1 0", background: "var(--color-bg-card)" }}>
          Talk first
        </a>
      </div>
      {paidAudit && (
        <a
          href="/#full-audit"
          className="block w-full text-center text-sm font-bold"
          style={{ color: "var(--color-text)", marginTop: "0.55rem", textDecoration: "none" }}
        >
          Full Audit · {formatAud(getOffer("audit")!.price)}
        </a>
      )}
    </nav>
  );
}
