import { SITE } from "@/lib/site";
import { freeCheckLive } from "@/lib/freeCheck";

/**
 * "What happens next": the form stores a request, a call is optional, and
 * anything beyond a report is only what is agreed in writing. Prices are on
 * the plans strip and /pricing.
 */
const STEPS = [
  {
    title: "Free AI visibility check",
    desc: freeCheckLive()
      ? "You send a request. We put 5 customer-style questions to AI assistants and email you a link to a short report of which businesses were named."
      : "You send a request. The form stores it. It does not query an assistant by itself. A finished check, if one is later prepared, is meant to record which businesses were named.",
  },
  {
    title: "A call to go through it",
    desc: `Optional. You can book a call with ${SITE.founderFirstName}.`,
  },
  {
    title: "Top 3 Work, if you want it",
    desc: "Top 3 Work is agreed in writing, and you pay only once a dated screenshot shows you in the top 3. We do not guarantee that an assistant will name you.",
  },
];

export default function HowWeHelp({ heading = "What happens next" }: { heading?: string }) {
  return (
    <div style={{ marginTop: "1.5rem", maxWidth: "32rem" }}>
      <p style={{ fontSize: "var(--step-1)", textTransform: "uppercase", letterSpacing: "0.16em", fontWeight: 700, color: "var(--color-text-faint)", marginBottom: "0.7rem" }}>{heading}</p>
      <ol style={{ listStyle: "none", padding: 0, margin: 0, display: "grid", gap: "0.8rem" }}>
        {STEPS.map((s, i) => (
          <li key={s.title} style={{ display: "grid", gridTemplateColumns: "1.9rem 1fr", gap: "0.7rem", alignItems: "start" }}>
            <span aria-hidden="true" style={{ width: "1.9rem", height: "1.9rem", borderRadius: 999, background: "var(--color-accent-soft)", color: "var(--color-accent-deep)", fontWeight: 800, fontSize: "0.85rem", display: "flex", alignItems: "center", justifyContent: "center" }}>
              {i + 1}
            </span>
            <div>
              <p style={{ fontWeight: 700, color: "var(--color-text)", fontSize: "0.95rem", marginBottom: "0.1rem" }}>{s.title}</p>
              <p style={{ fontSize: "0.86rem", color: "var(--color-text-muted)", lineHeight: 1.55 }}>{s.desc}</p>
            </div>
          </li>
        ))}
      </ol>
    </div>
  );
}
