import { ArrowUp, ChatText, Copy } from "@phosphor-icons/react/dist/ssr";
import { CHAT_SAMPLES, type ChatSample } from "@/lib/samplePreview";
import SampleLabel, { mockCard, mockWrap } from "./SampleLabel";

const sans = "system-ui, -apple-system, 'Segoe UI', Roboto, sans-serif";

/** A generic AI-assistant style answer that lists made-up businesses. Not a recorded answer and not any assistant's design. */
export default function ChatAnswerMock({ sample = "solar", data, caption = "AI-style answer" }: { sample?: keyof typeof CHAT_SAMPLES; /** Made-up data for another industry (src/lib/landing/industries.ts). */ data?: ChatSample; caption?: string }) {
  const s = data ?? CHAT_SAMPLES[sample];
  return (
    <figure style={mockWrap} aria-label={`${caption}, illustrative example.`}>
      <div style={{ ...mockCard, fontFamily: sans }}>
        <div style={{ display: "flex", alignItems: "center", padding: "0.8rem 1rem", borderBottom: "1px solid var(--color-border)" }}>
          <span style={{ display: "inline-flex", alignItems: "center", gap: "0.4rem", fontSize: "14px", fontWeight: 600, color: "var(--color-text-muted)" }}>
            <ChatText size={15} aria-hidden="true" /> AI assistant
          </span>
        </div>
        <div style={{ padding: "1rem", display: "grid", gap: "0.9rem" }}>
          <p style={{ justifySelf: "end", maxWidth: "80%", margin: 0, background: "var(--paper-200)", borderRadius: "var(--radius-inner)", padding: "10px 16px", fontSize: "14px", lineHeight: 1.45, color: "var(--color-text)" }}>
            {s.question}
          </p>
          <div style={{ display: "grid", gap: "0.6rem" }}>
            <p style={{ margin: 0, fontSize: "14px", color: "var(--color-text)", lineHeight: 1.5 }}>{s.intro}</p>
            <ol style={{ listStyle: "decimal", margin: 0, paddingLeft: "1.25rem", display: "grid", gap: "0.45rem" }}>
              {s.names.map((n) => (
                <li key={n.name} style={{ fontSize: "14px", color: "var(--color-text)", lineHeight: 1.45 }}>
                  <b style={{ fontWeight: 600 }}>{n.name}</b>: <span style={{ color: "var(--color-text-muted)" }}>{n.note}</span>
                </li>
              ))}
            </ol>
            <div aria-hidden="true" style={{ display: "flex", gap: "0.9rem", paddingTop: "0.2rem", color: "var(--ink-400)" }}>
              <Copy size={15} />
            </div>
          </div>
        </div>
        <div style={{ padding: "0 1rem 1rem" }}>
          <div
            aria-hidden="true"
            style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: "0.5rem", padding: "0.4rem 0.4rem 0.4rem 1rem", background: "var(--color-bg)", border: "1px solid var(--color-border-strong)", borderRadius: "var(--radius-inner)" }}
          >
            <span style={{ fontSize: "14px", color: "var(--color-text-muted)" }}>Ask a follow-up question</span>
            <span style={{ display: "inline-flex", alignItems: "center", justifyContent: "center", width: 28, height: 28, borderRadius: "0.5rem", background: "var(--color-accent)", color: "#ffffff" }}>
              <ArrowUp size={14} weight="bold" />
            </span>
          </div>
        </div>
      </div>
      <SampleLabel />
    </figure>
  );
}
