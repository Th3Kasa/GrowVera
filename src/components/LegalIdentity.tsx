import { PUBLIC_IDENTITY_LINE } from "@/lib/site";

/** Public identity line: trading name and ABN only. No phone number and no street address. */
export default function LegalIdentity({ tone = "dark" }: { tone?: "dark" | "light" }) {
  const color = tone === "dark" ? "var(--color-on-dark-text-muted)" : "var(--color-text)";
  return <p className="text-xs" style={{ color, marginTop: "0.35rem" }}>{PUBLIC_IDENTITY_LINE}</p>;
}
