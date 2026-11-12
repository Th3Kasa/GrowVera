import { eyebrow, h2, section } from "./styles";

export const LIMITS = [
  "Answers change. A check records what the assistants said on the day we asked. Ask again and the names can differ.",
  "It shows who was named. It doesn't show why a customer chose anyone, or what any answer was worth to any business.",
  "Being named isn't the same as getting the job.",
  "We can work on the public information assistants draw on. We do not guarantee that an assistant will name your business.",
  "Sending the form is a request. It is not an instant report, and we don't promise a turnaround time.",
];

export default function Limits() {
  return (
    <section aria-labelledby="hwc-limits" style={section("var(--color-bg-section)")}>
      <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8">
        <p style={eyebrow}>Limits</p>
        <h2 id="hwc-limits" style={h2}>What a check can&apos;t tell you</h2>
        <ul style={{ listStyle: "none", padding: 0, margin: "1.25rem 0 0" }}>
          {LIMITS.map((line) => (
            <li key={line} style={{ borderTop: "1px solid var(--color-border)", padding: "0.9rem 0", fontSize: "0.98rem", color: "var(--color-text-muted)", lineHeight: 1.65 }}>
              {line}
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
