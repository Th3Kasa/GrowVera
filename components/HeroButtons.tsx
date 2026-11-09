"use client";

import { ArrowRight } from "@phosphor-icons/react";
import { motion } from "framer-motion";
import MagneticButton from "./MagneticButton";

export default function HeroButtons() {
  return (
    <div className="flex flex-wrap items-center gap-5">
      <MagneticButton as="a" href="/audit" className="inline-flex items-center gap-2 px-6 py-3.5 rounded-full text-sm font-semibold transition-all duration-200" style={{ background: "var(--color-accent)", color: "var(--color-on-accent)", boxShadow: "0 4px 24px var(--color-accent-border-soft)" } as React.CSSProperties}>
        Run my free AI check
        <motion.span initial={{ x: 0, y: 0 }} whileHover={{ x: 2, y: -1 }} transition={{ duration: 0.2 }} style={{ display: "flex", alignItems: "center" }}>
          <ArrowRight size={15} weight="bold" />
        </motion.span>
      </MagneticButton>
      <a href="/#how-it-works" className="text-sm font-medium underline-offset-4 hover:underline transition-colors duration-200" style={{ color: "var(--color-text-muted)" }}>
        See how it works
      </a>
    </div>
  );
}
