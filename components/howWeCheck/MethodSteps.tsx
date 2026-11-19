import { freeCheckLive, freeCheckMethod } from "@/lib/freeCheck";
import { card, display, h2, section } from "./styles";

/**
 * The free-check method, in the same conditional wording as the home page.
 * No assistant is named. The form does not run a check.
 */
function buildSteps(live: boolean) {
  return live
    ? [
        {
          title: "The request",
          desc: "You send a request. No logins. We run the check and email you a link to a short report. There is no promised turnaround.",
        },
        ...freeCheckMethod(true).map((desc) => ({ title: "The check", desc })),
      ]
    : [
        {
          title: "The form stores a request.",
          desc: "You send a request. The form stores it. It does not query an assistant by itself. No logins.",
        },
        ...freeCheckMethod(false).map((desc) => ({ title: "If a check is later prepared", desc })),
      ];
}

export default function MethodSteps() {
  const live = freeCheckLive();
  const steps = buildSteps(live);
  return (
    <section aria-labelledby="hwc-steps" style={section("var(--color-bg-section)")}>
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
        <h2 id="hwc-steps" style={h2}>How a free check is defined.</h2>
        <p style={{ fontSize: "1rem", color: "var(--color-text-muted)", lineHeight: 1.65, maxWidth: "40rem" }}>
          {live
            ? "The defined method refers to AI assistants. None is named on this page."
            : "The defined method refers to AI assistants. None is named on this page. Nothing here says a check has been produced."}
        </p>
        <ol className="grid grid-cols-1 md:grid-cols-2 gap-4" style={{ listStyle: "none", padding: 0, margin: "1.5rem 0 0" }}>
          {steps.map((s, i) => (
            <li key={`${s.title}-${i}`} style={{ ...card, height: "100%" }}>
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
