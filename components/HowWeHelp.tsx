import { SITE } from "@/lib/site";
import { freeCheckLive } from "@/lib/freeCheck";

/**
 * "What happens next": the form stores a request, a call is optional, and
 * anything beyond a report is only what is agreed in writing. Prices are on
 * the plans strip and /pricing.
 */
const STEPS = [
  {
    title: "Your free Scorecard",
    desc: freeCheckLive()
      ? "You send a request. We check your website's enquiry path, your Google reviews next to nearby installers and, as a bonus, AI assistant answers, then email you a link to your Scorecard."
      : "You send a request. The form stores it and we follow up by email. It does not produce a Scorecard by itself.",
  },
  {
    title: "A call to go through it",
    desc: `Optional. You can book a call with ${SITE.founderFirstName}.`,
  },
  {
    title: "Anything further",
    desc: "Paid work starts only after a written scope you agree to. We do not guarantee more enquiries or installs.",
  },
];

export default function HowWeHelp({ heading = "What happens next" }: { heading?: string }) {
  return (
    <div style={{ marginTop: "1.5rem", maxWidth: "32rem" }}>
      <p style={{ fontSize: "var(--step-1)", textTransform: "uppercase", letterSpacing: "0.16em", fontWeight: 700, color: "var(--color-text-faint)", marginBottom: "0.7rem" }}>{heading}</p>
      <ol style={{ listStyle: "none", padding: 0, margin: 0, display: "grid", gap: "0.8rem" }}>
        {STEPS.map((s, i) => (
          <li key={s.title} style={{ display: "grid", gridTemplateColumns: "1.9rem 1fr", gap: "0.7rem", alignItems: "start" }}>
            <span aria-hidden="true" style={{ width: "1.9rem", height: "1.9rem", borderRadius: 999, background: "var(--color-accent-soft)", color: "var(--color-accent-deep)", fontWeight: 700, fontSize: "0.85rem", display: "flex", alignItems: "center", justifyContent: "center" }}>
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
