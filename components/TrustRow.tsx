import { LEGAL_IDENTITY } from "@/lib/site";

const FACTS = [
  `Australian sole trader · ABN ${LEGAL_IDENTITY.abn}`,
  "Online only",
  "Not registered for GST",
] as const;

/** Facts we can state from the public identity. No ratings and no user counts. */
export default function TrustRow() {
  return (
    <ul aria-label="About this business" style={{ listStyle: "none", padding: 0, margin: "1.25rem 0 0", display: "flex", flexWrap: "wrap", gap: "0.25rem 0.75rem", fontSize: "0.9rem", color: "var(--color-text-muted)" }}>
      {FACTS.map((fact, i) => (
        <li key={fact}>
          {i > 0 ? <span aria-hidden="true" style={{ marginRight: "0.75rem" }}>·</span> : null}
          {fact}
        </li>
      ))}
    </ul>
  );
}
