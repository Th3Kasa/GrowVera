import type { ComponentType } from "react";
import type { IconProps } from "@phosphor-icons/react";
import {
  Broom,
  Calculator,
  ChartLineUp,
  Drop,
  HardHat,
  HouseLine,
  Key,
  Lightning,
  PaintRoller,
  PawPrint,
  PersonArmsSpread,
  PersonSimpleWalk,
  Plant,
  Scales,
  Scissors,
  Signpost,
  Snowflake,
  Sparkle,
  Tooth,
  Wrench,
} from "@phosphor-icons/react/dist/ssr";
import type { IndustryIconName } from "@/lib/landing/industries";

const ICONS: Record<IndustryIconName, ComponentType<IconProps>> = {
  Broom,
  Calculator,
  ChartLineUp,
  Drop,
  HardHat,
  HouseLine,
  Key,
  Lightning,
  PaintRoller,
  PawPrint,
  PersonArmsSpread,
  PersonSimpleWalk,
  Plant,
  Scales,
  Scissors,
  Signpost,
  Snowflake,
  Sparkle,
  Tooth,
  Wrench,
};

/** The industry's icon in an accent tile. Decorative: the industry name is always next to it. */
export default function IndustryIcon({ name, size = 48 }: { name: IndustryIconName; size?: number }) {
  const Icon = ICONS[name];
  return (
    <span
      aria-hidden="true"
      style={{ display: "inline-flex", alignItems: "center", justifyContent: "center", flexShrink: 0, width: size, height: size, borderRadius: size * 0.3, background: "var(--color-accent-card)", border: "1px solid var(--color-accent-border)", color: "var(--color-accent-deep)" }}
    >
      <Icon size={Math.round(size * 0.5)} weight="duotone" />
    </span>
  );
}
