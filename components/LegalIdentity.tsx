import { PUBLIC_IDENTITY_LINE, PUBLIC_STATUS_LINE } from "@/lib/site";

/** Footer and other public identity lines. Trading name and ABN only. No phone number and no street address. */
export default function LegalIdentity({ tone = "dark" }: { tone?: "dark" | "light" }) {
  const color = tone === "dark" ? "var(--color-on-dark-text-muted)" : "var(--color-text)";
  const lines = [
    PUBLIC_IDENTITY_LINE,
    PUBLIC_STATUS_LINE,
    "No street address is published.",
  ];
  return (
    <div>
      {lines.map((line) => (
        <p key={line} className="text-xs" style={{ color, marginTop: "0.35rem" }}>{line}</p>
      ))}
    </div>
  );
}
