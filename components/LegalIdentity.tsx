import { LEGAL_IDENTITY } from "@/lib/site";

/** Footer and other public identity lines. No phone number and no street address. */
export default function LegalIdentity({ tone = "dark" }: { tone?: "dark" | "light" }) {
  const color = tone === "dark" ? "var(--color-on-dark-25)" : "var(--color-text-faint)";
  const lines = [
    `ABN ${LEGAL_IDENTITY.abn} · Entity name: ${LEGAL_IDENTITY.entityName} · ${LEGAL_IDENTITY.entityTypeLabel} · Not registered for GST`,
    LEGAL_IDENTITY.onlineOnly,
    `Trading name: ${LEGAL_IDENTITY.tradingName} ${LEGAL_IDENTITY.businessNameNote}`,
  ];
  return (
    <div>
      {lines.map((line) => (
        <p key={line} className="text-xs" style={{ color, marginTop: "0.35rem" }}>{line}</p>
      ))}
    </div>
  );
}
