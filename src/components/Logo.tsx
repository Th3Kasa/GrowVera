/**
 * The GrowVera wordmark, in DM Sans so it matches the email-signature artwork, with the
 * GV badge (redesign, Dec 2026): a brand-green rounded square, white letters (9.5:1).
 * `dark` = dark text for light backgrounds. On dark backgrounds (default) "Vera" is
 * accent-300 (#98E3B9): 11.6:1 on ink-900, where the brand green fails contrast.
 */
export default function Logo({ size = "sm", dark = false, badge = true }: { size?: "sm" | "lg"; dark?: boolean; badge?: boolean }) {
  const fontSize = size === "lg" ? 26 : 20;
  const box = size === "lg" ? 40 : 34;
  return (
    <span role="img" aria-label="GrowVera" style={{ display: "inline-flex", alignItems: "center", gap: size === "lg" ? 12 : 10 }}>
      {badge && (
        <span
          aria-hidden="true"
          style={{ width: box, height: box, borderRadius: box * 0.26, background: "var(--accent-brand)", color: "#fff", display: "inline-flex", alignItems: "center", justifyContent: "center", fontFamily: "Georgia, 'Times New Roman', serif", fontWeight: 700, fontSize: box * 0.44, letterSpacing: "-0.02em", boxShadow: dark ? "inset 0 -2px 0 rgba(0,0,0,0.18)" : "inset 0 0 0 1px rgba(255,255,255,0.12)" }}
        >GV</span>
      )}
      <span aria-hidden="true" style={{ fontFamily: "var(--font-body), system-ui, sans-serif", fontWeight: 700, fontSize: `${fontSize}px`, letterSpacing: "-0.035em", lineHeight: 1, display: "inline-block", whiteSpace: "nowrap" }}>
        <span style={{ color: dark ? "var(--color-text-on-light)" : "#ffffff" }}>Grow</span>
        <span style={{ color: dark ? "var(--color-accent)" : "var(--accent-300)" }}>Vera</span>
      </span>
    </span>
  );
}
