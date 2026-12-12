import Image from "next/image";
import type { CSSProperties } from "react";

export type CastName = "sunny" | "volt" | "breeze" | "ping" | "starla";

/** Bob length in seconds; grouped chips pass phase 0..1 so their delays fall in equal steps. */
const BOB_S = 2.8;

/**
 * One member of the cast as a round avatar chip (docs/design-system.md). Decorative.
 * The character idles inside its disc unless the visitor asked for reduced motion.
 */
export default function CastChip({
  name,
  size = 56,
  phase = 0,
  ring = false,
  className,
  style,
}: {
  name: CastName;
  size?: number;
  phase?: number;
  ring?: boolean;
  className?: string;
  style?: CSSProperties;
}) {
  return (
    <span
      className={["gv-chip", ring ? "gv-chip-ring" : "", className].filter(Boolean).join(" ")}
      style={{ width: size, height: size, ["--chip-delay" as string]: `${(-phase * BOB_S).toFixed(2)}s`, ...style }}
      aria-hidden="true"
    >
      <Image src={`/motion/chips/${name}.webp`} alt="" width={size} height={size} />
    </span>
  );
}
