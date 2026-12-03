"use client";

import { motion, useReducedMotion } from "framer-motion";
import type { ReactNode } from "react";

const EASE: [number, number, number, number] = [0.32, 0.72, 0, 1];

interface ScrollRevealProps { children: ReactNode; className?: string; delay?: number; y?: number; }

/**
 * Fade + rise entrance when the block scrolls into view (once). Under
 * prefers-reduced-motion the rise is dropped: a quick opacity-only fade.
 */
export default function ScrollReveal({ children, className, delay = 0, y = 24 }: ScrollRevealProps) {
  const reduce = !!useReducedMotion();
  return (
    <motion.div
      className={className}
      initial={reduce ? { opacity: 0 } : { opacity: 0, y }}
      whileInView={reduce ? { opacity: 1 } : { opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "0px 0px -10% 0px" }}
      transition={{ duration: reduce ? 0.25 : 0.7, delay: reduce ? 0 : delay, ease: EASE }}
    >
      {children}
    </motion.div>
  );
}

export const containerVariants = { hidden: {}, visible: { transition: { staggerChildren: 0.09 } } };
export const itemVariants = {
  hidden: { opacity: 0, y: 24 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.6, ease: EASE } },
};

interface StaggerContainerProps { children: ReactNode; className?: string; }
export function StaggerContainer({ children, className }: StaggerContainerProps) {
  const reduce = !!useReducedMotion();
  return (
    <motion.div
      className={className}
      variants={reduce ? { hidden: {}, visible: {} } : containerVariants}
      initial={reduce ? "visible" : "hidden"}
      whileInView="visible"
      viewport={{ once: true, margin: "0px 0px -10% 0px" }}
    >
      {children}
    </motion.div>
  );
}
export function StaggerItem({ children, className }: StaggerContainerProps) {
  const reduce = !!useReducedMotion();
  // No variants under reduced motion → children render instantly, no transform.
  return <motion.div className={className} variants={reduce ? undefined : itemVariants}>{children}</motion.div>;
}
