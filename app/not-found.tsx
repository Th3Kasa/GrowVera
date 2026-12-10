import Link from "next/link";
import type { Metadata } from "next";
import { CTA, h1 } from "@/components/home/ui";
import LoopVideo from "@/components/motion/LoopVideo";

export const metadata: Metadata = {
  title: "Page not found",
  description: "The page you were looking for isn't here. Head back home or get your free Scorecard.",
};

/** Branded 404. Nav and footer come from the root layout, so this renders only the centred content. */
export default function NotFound() {
  return (
    <section className="gv-container" style={{ display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", textAlign: "center", minHeight: "68vh", paddingTop: "6rem", paddingBottom: "6rem" }}>
      <LoopVideo name="ping" ratio="1 / 1" className="gv-loop-soft" style={{ width: "clamp(5.5rem, 22vw, 8.5rem)", marginBottom: "0.5rem" }} />
      <p className="gv-eyebrow">Page not found</p>
      <h1 style={{ ...h1, marginBottom: "1rem", maxWidth: "18ch" }}>We can&rsquo;t find that page.</h1>
      <p style={{ fontSize: "1.05rem", color: "var(--color-text-muted)", lineHeight: 1.6, maxWidth: "42ch", marginBottom: "2rem" }}>It may have moved when we updated the site.</p>
      <div style={{ display: "flex", flexWrap: "wrap", gap: "1rem 1.5rem", justifyContent: "center", alignItems: "center" }}>
        <Link href="/audit#check" className="gv-btn">{CTA.hero}</Link>
        <Link href="/" className="gv-link">Back to home</Link>
      </div>
    </section>
  );
}
