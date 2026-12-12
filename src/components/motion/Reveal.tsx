import type { CSSProperties, ElementType, ReactNode } from "react";

/**
 * Fades a block up 14px as it scrolls into view (src/components/motion/MotionScript.tsx).
 * Server-rendered and visible without JavaScript. Never wrap the hero headline or
 * the LCP element. `delay` staggers siblings in a row (ms).
 */
export default function Reveal({ as: Tag = "div", delay = 0, className, style, children, ...rest }: { as?: ElementType; delay?: number; className?: string; style?: CSSProperties; children: ReactNode } & Record<string, unknown>) {
  return (
    <Tag data-reveal="" className={className} style={delay ? { ...style, ["--reveal-delay" as string]: `${delay}ms` } : style} {...rest}>
      {children}
    </Tag>
  );
}
