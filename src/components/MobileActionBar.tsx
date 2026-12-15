"use client";

import { useEffect, useState } from "react";
import { usePathname } from "next/navigation";
import { ArrowRight, Phone } from "@phosphor-icons/react";
import { isFocusPath } from "./ChromeGate";
import { SITE } from "@/lib/site";

const HIDDEN_PREFIXES = ["/book", "/buy", "/report", "/admin", "/unsubscribe"];
const SHOW_AFTER_PX = 600;
const BAR_HEIGHT = "4.25rem";

/** Sticky bottom bar on phones: the Scorecard button and tap-to-call. Shows after 600px, hides while the form is in view. */
export default function MobileActionBar() {
  const pathname = usePathname();
  const [scrolled, setScrolled] = useState(false);
  const [formInView, setFormInView] = useState(false);

  const blocked = isFocusPath(pathname) || HIDDEN_PREFIXES.some((p) => pathname === p || pathname?.startsWith(`${p}/`));
  const visible = !blocked && scrolled && !formInView;

  useEffect(() => {
    if (blocked) return;
    const onScroll = () => setScrolled(window.scrollY > SHOW_AFTER_PX);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, [blocked, pathname]);

  useEffect(() => {
    setFormInView(false);
    if (blocked) return;
    const form = document.getElementById("check");
    if (!form || typeof IntersectionObserver === "undefined") return;
    const io = new IntersectionObserver(([entry]) => setFormInView(entry.isIntersecting), { threshold: 0.05 });
    io.observe(form);
    return () => io.disconnect();
  }, [blocked, pathname]);

  // Reserve the bar's height so it never covers the footer or content.
  useEffect(() => {
    // The bar is lg:hidden, so only reserve space below the lg breakpoint (1024px).
    if (!visible || window.matchMedia("(min-width: 1024px)").matches) return;
    const prev = document.body.style.paddingBottom;
    document.body.style.paddingBottom = `calc(${BAR_HEIGHT} + env(safe-area-inset-bottom, 0px))`;
    return () => {
      document.body.style.paddingBottom = prev;
    };
  }, [visible]);

  if (blocked) return null;

  const href = pathname === "/" ? "#check" : "/audit#check";

  return (
    <div
      className="lg:hidden fixed inset-x-0 bottom-0 z-40 flex items-center gap-2 px-4 pt-2 transition-[opacity,transform,visibility] duration-200 motion-reduce:transition-none"
      style={{
        paddingBottom: "calc(0.5rem + env(safe-area-inset-bottom, 0px))",
        background: "var(--color-glass-strong)",
        backdropFilter: "blur(16px)",
        WebkitBackdropFilter: "blur(16px)",
        borderTop: "1px solid var(--color-border)",
        opacity: visible ? 1 : 0,
        transform: visible ? "none" : "translateY(100%)",
        pointerEvents: visible ? "auto" : "none",
        visibility: visible ? "visible" : "hidden",
      }}
      aria-hidden={!visible}
    >
      <a href={href} tabIndex={visible ? 0 : -1} className="gv-btn flex-1 justify-center whitespace-nowrap">
        Get my free Scorecard <ArrowRight size={16} weight="bold" aria-hidden="true" />
      </a>
      <a
        href={SITE.phoneHref}
        tabIndex={visible ? 0 : -1}
        className="gv-icon-btn flex items-center justify-center rounded-full shrink-0"
        style={{ width: "2.75rem", height: "2.75rem" }}
        aria-label={`Call GrowVera on ${SITE.phone}`}
      >
        <Phone size={18} weight="bold" aria-hidden="true" />
      </a>
    </div>
  );
}
