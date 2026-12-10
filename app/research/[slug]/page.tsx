import fs from "node:fs";
import path from "node:path";
import type { CSSProperties } from "react";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Eyebrow, body, h1, h2, lead } from "@/components/home/ui";
import { pageMetadata } from "@/lib/site";
import type { Study } from "@/pipeline/leadgen/study";

/** Studies are JSON files written by pipeline/leadgen/study.ts. See content/studies/README.md. */
const STUDY_DIR = path.join(process.cwd(), "content", "studies");
const SUPPRESSED = -1;

function studySlugs(): string[] {
  if (!fs.existsSync(STUDY_DIR)) return [];
  return fs
    .readdirSync(STUDY_DIR)
    .filter((f) => f.endsWith(".json"))
    .map((f) => f.slice(0, -".json".length))
    .filter((s) => /^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(s))
    .sort();
}

/** Reads one study. Only a slug that names an existing file is read, so the param cannot reach another path. */
function loadStudy(slug: string): Study | null {
  if (!studySlugs().includes(slug)) return null;
  return JSON.parse(fs.readFileSync(path.join(STUDY_DIR, `${slug}.json`), "utf8")) as Study;
}

function tradeWords(trade: Study["trade"]): string {
  if (trade === "solar") return "solar";
  if (trade === "hvac") return "HVAC";
  return "solar and HVAC";
}

function countText(count: number): string {
  return count === SUPPRESSED ? "fewer than 5" : String(count);
}

function leadSentence(s: Study): string {
  const tel = s.counts.find((c) => c.id === "no_tel_link");
  const x = tel ? countText(tel.count) : "0";
  return `Of ${s.n} ${tradeWords(s.trade)} installer websites in ${s.area} checked between ${s.checkedFrom} and ${s.checkedTo}, ${x} had no tap-to-call link on the home page.`;
}

/** Only slugs listed by generateStaticParams exist. With no study files, no pages are built. */
export const dynamicParams = false;

export function generateStaticParams() {
  return studySlugs().map((slug) => ({ slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const study = loadStudy(slug);
  if (!study) return {};
  const base = pageMetadata({ path: `/research/${study.slug}`, title: study.title, description: leadSentence(study) });
  return study.approved === true ? base : { ...base, robots: { index: false, follow: false } };
}

const p: CSSProperties = { ...body, margin: "0 0 1.1rem", maxWidth: "65ch" };
const cell: CSSProperties = { padding: "0.7rem 0.9rem 0.7rem 0", borderTop: "1px solid var(--color-border)", verticalAlign: "top", color: "var(--color-text-body)" };

export default async function ResearchPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const study = loadStudy(slug);
  if (!study) notFound();

  return (
    <div style={{ background: "var(--color-bg)" }}>
      <section aria-labelledby="study-title" style={{ paddingTop: "clamp(6rem, 10vw, 8rem)", paddingBottom: "clamp(2.5rem, 5vw, 3.5rem)", borderBottom: "1px solid var(--color-border)" }}>
        <div className="gv-container">
          <Eyebrow>Research</Eyebrow>
          <h1 id="study-title" style={{ ...h1, maxWidth: "48rem" }}>{study.title}</h1>
          <p style={{ ...lead, margin: "1.1rem 0 0", maxWidth: "42rem" }}>{leadSentence(study)}</p>
        </div>
      </section>

      <div className="gv-container gv-section" style={{ maxWidth: "65ch" }}>
        <section aria-labelledby="counts-title">
          <h2 id="counts-title" style={{ ...h2, fontSize: "var(--step-5)", margin: "0 0 1rem" }}>What the sites showed</h2>
          <table style={{ width: "100%", borderCollapse: "collapse", margin: "0 0 0.75rem", fontSize: "var(--step-1)" }}>
            <thead>
              <tr>
                <th scope="col" style={{ ...cell, fontWeight: 600, borderTop: 0, color: "var(--color-text)" }}>Check</th>
                <th scope="col" style={{ ...cell, fontWeight: 600, borderTop: 0, color: "var(--color-text)", whiteSpace: "nowrap" }}>Sites</th>
                <th scope="col" style={{ ...cell, fontWeight: 600, borderTop: 0, color: "var(--color-text)", whiteSpace: "nowrap" }}>Share of {study.n}</th>
              </tr>
            </thead>
            <tbody>
              {study.counts.map((c) => (
                <tr key={c.id}>
                  <td style={cell}>{c.label}</td>
                  <td style={{ ...cell, whiteSpace: "nowrap" }}>{countText(c.count)}</td>
                  <td style={{ ...cell, whiteSpace: "nowrap" }}>{c.count === SUPPRESSED ? "not shown" : `${((c.count / study.n) * 100).toFixed(1)}%`}</td>
                </tr>
              ))}
            </tbody>
          </table>
          <p style={{ ...body, fontSize: "var(--step-1)", color: "var(--color-text-muted)", margin: "0 0 2.5rem" }}>
            Percentages are of the {study.n} sites checked. Counts under 5 are not shown.
          </p>
        </section>

        <section aria-labelledby="method-title">
          <h2 id="method-title" style={{ ...h2, fontSize: "var(--step-5)", margin: "0 0 1rem" }}>How we checked</h2>
          <p style={p}>{study.method}</p>
          <p style={{ ...p, fontWeight: 600, color: "var(--color-text)" }}>Limits</p>
          <ul style={{ margin: "0 0 1.5rem", paddingLeft: "1.25rem", ...body }}>
            {study.limits.map((l) => (
              <li key={l} style={{ marginBottom: "0.5rem" }}>{l}</li>
            ))}
          </ul>
          <p style={{ ...p, color: "var(--color-text-muted)" }}>Snapshot: sites change.</p>
        </section>
      </div>
    </div>
  );
}
