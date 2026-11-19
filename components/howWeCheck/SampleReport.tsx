import { freeCheckLive } from "@/lib/freeCheck";
import { SAMPLE_CHECK } from "@/lib/sampleCheck";
import { display, h2, section } from "./styles";

/** The permanent label. Plain text, never dismissible, first thing inside the card. */
export const SAMPLE_RIBBON = "Made-up example.";

/**
 * A worked example in the real report's format (pipeline/aeo/report.ts:
 * "Question by question", the named-in-X-of-N tally, and fix-plan items that
 * come from the technical checks). Every name and answer here is made up.
 */
export default function SampleReport() {
  const s = SAMPLE_CHECK;
  const assistants = Array.from({ length: s.assistantsAsked }, (_, i) => `Assistant ${i + 1}`);
  const cell = { padding: "0.7rem 0.75rem", borderTop: "1px solid var(--color-border)", verticalAlign: "top" as const, textAlign: "left" as const };

  return (
    <section aria-labelledby="hwc-example-intro" style={section()}>
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
        <h2 id="hwc-example-intro" style={h2}>What a write-up looks like.</h2>
        <p style={{ fontSize: "1rem", color: "var(--color-text-muted)", lineHeight: 1.7, maxWidth: "40rem", marginBottom: "1.75rem" }}>
          This is the format, shown on a business that doesn&apos;t exist. A real check fills it in from the answers the assistants actually gave.
        </p>

        <div
          data-sample-check
          role="region"
          aria-labelledby="hwc-example"
          style={{ background: "var(--color-bg-card)", border: "2px solid var(--color-text)", borderRadius: "1.25rem", overflow: "hidden" }}
        >
          <p data-sample-ribbon style={{ background: "var(--color-text)", color: "#fff", padding: "0.8rem 1.25rem", fontSize: "0.9rem", lineHeight: 1.5, margin: 0 }}>
            <strong style={{ textTransform: "uppercase", letterSpacing: "0.08em" }}>{SAMPLE_RIBBON}</strong>{" "}
            {s.business} and {s.suburb} do not exist. These are not real AI answers and not a result for any business.
          </p>

          <div style={{ padding: "clamp(1.25rem, 3vw, 2rem)" }}>
            <h3 id="hwc-example" style={{ fontFamily: display, fontSize: "clamp(1.25rem, 2.6vw, 1.6rem)", fontWeight: 800, color: "var(--color-text)", letterSpacing: "-0.02em", lineHeight: 1.2 }}>
              Example: {s.business}, {s.trade}, {s.suburb}
            </h3>
            <p style={{ fontSize: "0.85rem", color: "var(--color-text-faint)", margin: "0.35rem 0 1.25rem" }}>
              {s.rows.length} questions, {s.assistantsAsked} assistants, {s.answersReceived} answers. The assistants are numbered, not named.
            </p>

            <div className="hwc-table-wrap" tabIndex={0} role="group" aria-labelledby="hwc-table-caption">
              <table className="hwc-table" style={{ width: "100%", borderCollapse: "collapse", fontSize: "0.88rem" }}>
                <caption id="hwc-table-caption" style={{ textAlign: "left", fontWeight: 700, color: "var(--color-text)", paddingBottom: "0.6rem", fontSize: "0.95rem" }}>
                  Question by question: who each assistant named (made-up example)
                </caption>
                <thead>
                  <tr style={{ color: "var(--color-text-faint)", fontSize: "0.75rem", textTransform: "uppercase", letterSpacing: "0.08em" }}>
                    <th scope="col" style={{ ...cell, borderTop: "none" }}>Question</th>
                    {assistants.map((a) => (
                      <th key={a} scope="col" style={{ ...cell, borderTop: "none" }}>{a} named</th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {s.rows.map((row) => (
                    <tr key={row.question}>
                      <th scope="row" style={{ ...cell, fontWeight: 600, color: "var(--color-text)", width: "40%" }}>{row.question}</th>
                      {row.named.map((names, i) => {
                        const hit = names.includes(s.business);
                        return (
                          <td key={assistants[i]} data-named={hit ? "yes" : "no"} style={{ ...cell, background: hit ? "var(--color-accent-card)" : undefined }}>
                            <ul style={{ listStyle: "none", padding: 0, margin: 0, display: "grid", gap: "0.2rem" }}>
                              {names.map((name) => (
                                <li key={name} style={name === s.business ? { fontWeight: 800, color: "var(--color-accent-deep)" } : { color: "var(--color-text-muted)" }}>
                                  {name}
                                </li>
                              ))}
                            </ul>
                          </td>
                        );
                      })}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <div style={{ marginTop: "1.5rem", padding: "1.1rem 1.25rem", background: "var(--color-bg-section)", borderRadius: "0.9rem" }}>
              <p style={{ fontFamily: display, fontSize: "1.35rem", fontWeight: 800, color: "var(--color-text)" }}>
                Named in {s.namedAnswers} of {s.answersReceived} answers.
              </p>
              <p style={{ fontSize: "0.9rem", color: "var(--color-text-muted)", marginTop: "0.25rem" }}>
                That is the whole sum: answers that named the business, out of answers received.
              </p>
            </div>

            <h4 style={{ fontFamily: display, fontSize: "1.1rem", fontWeight: 700, color: "var(--color-text)", margin: "1.75rem 0 0.6rem" }}>
              What we&apos;d look at for this made-up business
            </h4>
            <ul style={{ paddingLeft: "1.2rem", margin: 0, display: "grid", gap: "0.45rem", listStyle: "disc" }}>
              {s.thingsToLookAt.map((item) => (
                <li key={item.check} style={{ fontSize: "0.95rem", color: "var(--color-text-muted)", lineHeight: 1.6 }}>{item.text}</li>
              ))}
            </ul>

            <p style={{ fontSize: "0.88rem", color: "var(--color-text-faint)", lineHeight: 1.6, marginTop: "1.5rem", paddingTop: "1rem", borderTop: "1px solid var(--color-border)" }}>
              {freeCheckLive()
                ? "Made-up example. It is not a result. A free check records who was named for your own trade and suburb. This table is not one."
                : "Made-up example. It is not a result. A finished check, if one is later prepared, is meant to record who was named. This table does not produce one."}
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
