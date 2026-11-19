import { Sparkle } from "@phosphor-icons/react/dist/ssr";
import { CHAT_SAMPLES, type ChatSample } from "@/lib/samplePreview";
import SampleLabel, { mockCard, mono } from "./SampleLabel";

/** A generic AI-assistant style answer that lists made-up businesses. Not a recorded answer and not any assistant's design. */
export default function ChatAnswerMock({ sample = "accountant", data, caption = "AI-style answer" }: { sample?: keyof typeof CHAT_SAMPLES; /** Made-up data for another industry (lib/landing/industries.ts). */ data?: ChatSample; caption?: string }) {
  const s = data ?? CHAT_SAMPLES[sample];
  return (
    <figure style={mockCard} aria-label={`${caption}. Example only, made-up data.`}>
      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: "0.5rem", flexWrap: "wrap", padding: "0.8rem 1rem", borderBottom: "1px solid var(--color-border)", background: "var(--color-bg-section)" }}>
        <span style={{ display: "inline-flex", alignItems: "center", gap: "0.45rem", fontFamily: mono, fontSize: "0.75rem", fontWeight: 700, color: "var(--color-text)", textTransform: "uppercase", letterSpacing: "0.06em" }}>
          <Sparkle size={15} weight="fill" aria-hidden="true" style={{ color: "var(--color-accent)" }} /> AI assistant
        </span>
        <SampleLabel />
      </div>
      <div style={{ padding: "1rem", display: "grid", gap: "0.8rem" }}>
        <p style={{ justifySelf: "end", maxWidth: "85%", margin: 0, background: "var(--color-accent)", color: "var(--color-on-accent)", borderRadius: "1rem 1rem 0.25rem 1rem", padding: "0.6rem 0.85rem", fontSize: "0.9rem", lineHeight: 1.45 }}>
          {s.question}
        </p>
        <div style={{ maxWidth: "92%", background: "var(--color-bg-section)", borderRadius: "1rem 1rem 1rem 0.25rem", padding: "0.75rem 0.9rem" }}>
          <p style={{ margin: 0, fontSize: "0.9rem", color: "var(--color-text)", lineHeight: 1.45 }}>{s.intro}</p>
          <ol style={{ listStyle: "decimal", margin: "0.5rem 0 0", paddingLeft: "1.2rem", display: "grid", gap: "0.35rem" }}>
            {s.names.map((n) => (
              <li key={n.name} style={{ fontSize: "0.9rem", color: "var(--color-text)", lineHeight: 1.4 }}>
                <b>{n.name}</b> <span style={{ color: "var(--color-text-muted)" }}>— {n.note}</span>
              </li>
            ))}
          </ol>
        </div>
      </div>
      <figcaption style={{ padding: "0 1rem 0.9rem", fontSize: "0.78rem", color: "var(--color-text-muted)", lineHeight: 1.4 }}>
        {caption}. The businesses are made up. This is not a recorded answer.
      </figcaption>
    </figure>
  );
}
