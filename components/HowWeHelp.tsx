import { SITE } from "@/lib/site";

/**
 * "What happens next": the free check, an optional call, then done-for-you
 * work scoped in a written proposal. Shown beside the free-check form so a
 * visitor knows what we sell before they ask. No prices here (CC-6 adds them).
 */
const STEPS = [
  {
    title: "Free AI visibility check",
    desc: "You send a request. When the check is run, we put customer-style questions for your trade and suburb to AI assistants and record which businesses they name. It is a request, not an instant report.",
  },
  {
    title: "A call to go through it",
    desc: `Optional. Book a time with ${SITE.founderFirstName} to go through the check, your questions and what could be improved.`,
  },
  {
    title: "Done-for-you work",
    desc: "If it suits your business, we scope the work on the public information assistants draw on (your Google Business Profile, website, reviews and listings) in a written proposal, as a monthly plan. The aim is to be named more often. We do not guarantee that an assistant will name you.",
  },
];

export default function HowWeHelp({ heading = "What happens next" }: { heading?: string }) {
  return (
    <div style={{ marginTop: "1.5rem", maxWidth: "32rem" }}>
      <p style={{ fontSize: "0.72rem", textTransform: "uppercase", letterSpacing: "0.16em", fontWeight: 700, color: "var(--color-text-faint)", marginBottom: "0.7rem" }}>{heading}</p>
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
