import { formatEngineList, publicEngines } from "@/lib/answerEngines";
import { FREE_CHECK_METHOD, SAMPLE_CHECK } from "@/lib/sampleCheck";
import { card, display, eyebrow, h2, section } from "./styles";

const WORDS = ["zero", "one", "two", "three", "four", "five", "six", "seven", "eight", "nine", "ten"];
const word = (n: number) => WORDS[n] ?? String(n);

/** A sample question with the made-up suburb swapped for a placeholder. */
const asTemplate = (question: string) => question.replace(SAMPLE_CHECK.suburb, "[suburb]");

/**
 * The four steps of a free check. Each sentence maps to code:
 * questions and assistants: pipeline/aeo/prompts.ts, engines.ts, audit.ts;
 * "named": locateSubject in pipeline/aeo/analyze.ts;
 * the write-up: renderReport in pipeline/aeo/report.ts, checks in technical.ts.
 */
export default function MethodSteps() {
  // Read at render time so the page names only engines PUBLIC_ENGINES allows.
  const named = publicEngines();
  const assistants = `up to ${word(FREE_CHECK_METHOD.maxAssistants)} AI assistants${named.length ? `, such as ${formatEngineList(named)}` : ""}`;
  const first = asTemplate(SAMPLE_CHECK.rows[0].question);
  const job = asTemplate(SAMPLE_CHECK.rows[SAMPLE_CHECK.rows.length - 1].question);

  const steps = [
    {
      title: "We start with your business, trade and suburb.",
      desc: "The form asks for those and your email. No logins, and we don't need access to anything of yours.",
    },
    {
      title: "We ask the questions a customer would ask.",
      desc: `A free check asks ${word(FREE_CHECK_METHOD.questions)} customer-style questions, written for your trade and suburb. For a plumber they include "${first}" and "${job}" Each question is asked once of ${assistants}.`,
    },
    {
      title: "We record who gets named.",
      desc: "We keep a record of every answer and list the businesses it names. Your business counts as named when the answer names it or points to its website. An answer that comes back with an error isn't counted.",
    },
    {
      title: "We write it up in plain English.",
      desc: "You see each question, who was named, how often your business was, and the answers themselves. We also note the public information worth looking at: your Google Business Profile, website, reviews and the listing sites the assistants cited.",
    },
  ];

  return (
    <section aria-labelledby="hwc-steps" style={section("var(--color-bg-section)")}>
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
        <p style={eyebrow}>The method</p>
        <h2 id="hwc-steps" style={h2}>How a free check works.</h2>
        <ol className="grid grid-cols-1 md:grid-cols-2 gap-4" style={{ listStyle: "none", padding: 0, margin: "1.5rem 0 0" }}>
          {steps.map((s, i) => (
            <li key={s.title} style={{ ...card, height: "100%" }}>
              <span aria-hidden="true" style={{ fontFamily: display, fontWeight: 900, color: "var(--color-text-faint)" }}>0{i + 1}</span>
              <h3 style={{ fontFamily: display, fontSize: "1.1rem", fontWeight: 700, color: "var(--color-text)", margin: "0.35rem 0" }}>
                <span className="sr-only">Step {i + 1}: </span>
                {s.title}
              </h3>
              <p style={{ fontSize: "0.92rem", color: "var(--color-text-muted)", lineHeight: 1.6 }}>{s.desc}</p>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
