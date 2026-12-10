"use client";

import { useEffect, useRef, useState } from "react";

/**
 * Counts a published figure up from zero the first time it scrolls into view.
 * The server HTML holds the final text ("44%", "A$60"), so crawlers, no-JS visitors
 * and reduced-motion visitors always read the real figure.
 */
export default function CountUp({ text, duration = 900 }: { text: string; duration?: number }) {
  const ref = useRef<HTMLSpanElement>(null);
  const [shown, setShown] = useState(text);
  useEffect(() => {
    const el = ref.current;
    const m = text.match(/^(\D*)([\d,]+(?:\.\d+)?)(.*)$/);
    if (!el || !m || !window.IntersectionObserver || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const [, pre, num, post] = m;
    const target = Number(num.replace(/,/g, ""));
    const decimals = num.includes(".") ? num.split(".")[1].length : 0;
    const fmt = (v: number) => pre + v.toLocaleString("en-AU", { minimumFractionDigits: decimals, maximumFractionDigits: decimals }) + post;
    let raf = 0;
    const io = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) return;
      io.disconnect();
      const start = performance.now();
      const tick = (now: number) => {
        const t = Math.min(1, (now - start) / duration);
        const eased = 1 - Math.pow(1 - t, 3);
        setShown(fmt(target * eased));
        if (t < 1) raf = requestAnimationFrame(tick);
      };
      setShown(fmt(0));
      raf = requestAnimationFrame(tick);
    }, { threshold: 0.6 });
    io.observe(el);
    return () => { io.disconnect(); cancelAnimationFrame(raf); };
  }, [text, duration]);
  return (
    <span ref={ref} className="tnum">
      <span className="sr-only">{text}</span>
      <span aria-hidden="true">{shown}</span>
    </span>
  );
}
