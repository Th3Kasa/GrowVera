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

/** The industry's icon, a bare glyph in ink (no tile). Decorative: the industry name is always next to it. */
export default function IndustryIcon({ name, size = 24 }: { name: IndustryIconName; size?: number }) {
  const Icon = ICONS[name];
  return <Icon size={size} weight="regular" aria-hidden="true" style={{ flexShrink: 0, color: "var(--ink-700)" }} />;
}
