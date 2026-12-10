/**
 * The GrowVera wordmark, in DM Sans so it matches the email-signature artwork.
 * `dark` = dark text for light backgrounds. On dark backgrounds (default) "Vera" is
 * accent-300 (#98E3B9): 11.6:1 on ink-900, where the brand green fails contrast.
 */
export default function Logo({ size = "sm", dark = false }: { size?: "sm" | "lg"; dark?: boolean }) {
  const fontSize = size === "lg" ? 26 : 18;
  return (
    <span aria-label="GrowVera" style={{ fontFamily: "var(--font-body), system-ui, sans-serif", fontWeight: 700, fontSize: `${fontSize}px`, letterSpacing: "-0.035em", lineHeight: 1, display: "inline-block", whiteSpace: "nowrap" }}>
      <span style={{ color: dark ? "var(--color-text-on-light)" : "#ffffff" }}>Grow</span>
      <span style={{ color: dark ? "var(--color-accent)" : "var(--accent-300)" }}>Vera</span>
    </span>
  );
}
