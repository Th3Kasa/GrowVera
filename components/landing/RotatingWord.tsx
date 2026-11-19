"use client";

import { useEffect, useState, type CSSProperties } from "react";

/**
 * The rotating word in an industry page H1 ("Do AI assistants recommend your …?").
 * The server HTML, and every visit without JavaScript or with reduced motion,
 * shows only the first word, so the heading reads as one plain sentence. With
 * motion allowed it steps through the words once and stops back on the first,
 * inside five seconds (WCAG 2.2.2). Screen readers always get the first word:
 * the changing copy is aria-hidden.
 */
export default function RotatingWord({ words, interval = 1400, style }: { words: readonly string[]; interval?: number; style?: CSSProperties }) {
  const [index, setIndex] = useState(0);
  const [moving, setMoving] = useState(false);

  useEffect(() => {
    if (words.length < 2) return;
    if (window.matchMedia?.("(prefers-reduced-motion: reduce)").matches) return;
    setMoving(true);
    let step = 0;
    const timer = window.setInterval(() => {
      step += 1;
      setIndex(step % words.length);
      if (step >= words.length) {
        window.clearInterval(timer);
        setMoving(false);
      }
    }, interval);
    return () => window.clearInterval(timer);
  }, [words, interval]);

  if (!moving) return <span style={style}>{words[0]}</span>;
  return (
    <>
      <span className="sr-only">{words[0]}</span>
      <span key={index} aria-hidden="true" className="gv-rotate" style={style}>
        {words[index]}
      </span>
    </>
  );
}
