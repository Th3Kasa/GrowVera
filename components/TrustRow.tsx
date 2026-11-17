import { LEGAL_IDENTITY } from "@/lib/site";

const FACTS = [
  `Australian sole trader · ABN ${LEGAL_IDENTITY.abn}`,
  "Online only",
  "Not registered for GST",
] as const;

/** Facts we can state from the public identity. No ratings and no user counts. */
export default function TrustRow() {
  return (
    <ul aria-label="About this business" style={{ listStyle: "none", padding: 0, margin: "1.25rem 0 0", display: "flex", flexWrap: "wrap", gap: "0.6rem" }}>
      {FACTS.map((fact) => (
        <li key={fact} style={{ background: "var(--color-bg-card)", border: "1px solid var(--color-border)", borderRadius: "999px", padding: "0.45rem 0.8rem", fontSize: "0.85rem", fontWeight: 700, color: "var(--color-text)", lineHeight: 1.4 }}>
          {fact}
        </li>
      ))}
    </ul>
  );
}
