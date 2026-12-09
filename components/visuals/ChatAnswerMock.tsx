import { ArrowUp, ArrowsClockwise, CaretDown, Copy, Sparkle, ThumbsDown, ThumbsUp } from "@phosphor-icons/react/dist/ssr";
import { CHAT_SAMPLES, type ChatSample } from "@/lib/samplePreview";
import SampleLabel, { mockCard, mockWrap } from "./SampleLabel";

const sans = "system-ui, -apple-system, 'Segoe UI', Roboto, sans-serif";

/** A generic AI-assistant style answer that lists made-up businesses. Not a recorded answer and not any assistant's design. */
export default function ChatAnswerMock({ sample = "solar", data, caption = "AI-style answer" }: { sample?: keyof typeof CHAT_SAMPLES; /** Made-up data for another industry (lib/landing/industries.ts). */ data?: ChatSample; caption?: string }) {
  const s = data ?? CHAT_SAMPLES[sample];
  return (
    <figure style={mockWrap} aria-label={`${caption}, illustrative example.`}>
      <div style={{ ...mockCard, fontFamily: sans }}>
        <div style={{ display: "flex", alignItems: "center", padding: "0.8rem 1rem", borderBottom: "1px solid #f0f0f0" }}>
          <span style={{ display: "inline-flex", alignItems: "center", gap: "0.3rem", fontSize: "14px", fontWeight: 500, color: "#525252" }}>
            AI assistant <CaretDown size={13} aria-hidden="true" />
          </span>
        </div>
        <div style={{ padding: "1rem", display: "grid", gap: "0.9rem" }}>
          <p style={{ justifySelf: "end", maxWidth: "80%", margin: 0, background: "#f4f4f4", borderRadius: "1.5rem", padding: "10px 16px", fontSize: "14px", lineHeight: 1.45, color: "#171717" }}>
            {s.question}
          </p>
          <div style={{ display: "grid", gap: "0.6rem" }}>
            <Sparkle size={16} weight="fill" aria-hidden="true" style={{ color: "#737373" }} />
            <p style={{ margin: 0, fontSize: "14px", color: "#171717", lineHeight: 1.5 }}>{s.intro}</p>
            <ol style={{ listStyle: "decimal", margin: 0, paddingLeft: "1.25rem", display: "grid", gap: "0.45rem" }}>
              {s.names.map((n) => (
                <li key={n.name} style={{ fontSize: "14px", color: "#171717", lineHeight: 1.45 }}>
                  <b style={{ fontWeight: 600 }}>{n.name}</b>: <span style={{ color: "#525252" }}>{n.note}</span>
                </li>
              ))}
            </ol>
            <div aria-hidden="true" style={{ display: "flex", gap: "0.9rem", paddingTop: "0.2rem", color: "#a3a3a3" }}>
              <Copy size={15} />
              <ThumbsUp size={15} />
              <ThumbsDown size={15} />
              <ArrowsClockwise size={15} />
            </div>
          </div>
        </div>
        <div style={{ padding: "0 1rem 1rem" }}>
          <div
            aria-hidden="true"
            style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: "0.5rem", padding: "0.4rem 0.4rem 0.4rem 1rem", background: "#fafafa", border: "1px solid #e5e5e5", borderRadius: 999 }}
          >
            <span style={{ fontSize: "14px", color: "#a3a3a3" }}>Ask anything...</span>
            <span style={{ display: "inline-flex", alignItems: "center", justifyContent: "center", width: 28, height: 28, borderRadius: 999, background: "#171717", color: "#ffffff" }}>
              <ArrowUp size={14} weight="bold" />
            </span>
          </div>
        </div>
      </div>
      <SampleLabel />
    </figure>
  );
}
