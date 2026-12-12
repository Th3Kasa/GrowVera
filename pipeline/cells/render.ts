/**
 * Printable one-page findings (letter items 1-4 plus the check URL), the
 * QA/expiry watermark, and the claims guard over everything customer-facing.
 */
import { mkdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { formatEngineList } from "../../src/lib/answerEngines";
import { findBannedClaims, formatClaimHits } from "../../src/lib/claims";
import { csvCell } from "./prospects";

export const FINDING_MAX_AGE_DAYS = 14;
const DAY_MS = 24 * 60 * 60 * 1000;

export type QaStatus = "pending" | "pass" | "fail";

export interface CellMeta {
  cellId: string;
  trade: string;
  suburb: string;
  /** Suburb as a customer would say it, e.g. "Cronulla". */
  suburbShort: string;
  /** ISO timestamp of the run. */
  runAt: string;
  /** Run date in Australia/Sydney, YYYY-MM-DD. */
  date: string;
  questionsVersion: string;
  questionsStatus?: string;
  questionsFile: string;
  questions: string[];
  engines: { id: string; label: string; model: string }[];
  plannedCalls: number;
  completedCalls: number;
  maxCalls: number;
  estimatedCostUsd: number;
  incomplete: boolean;
  incompleteReason: string | null;
  /** The ambiguous matches a human accepted at QA (see qa.ts). */
  ambiguousAccepted?: boolean;
  qa: { status: QaStatus; by: string | null; at: string | null; reason: string | null };
}

export interface GridEntry {
  q: number;
  engine: string;
  /** Up to three names the assistant listed, in order. */
  names: string[];
  error: boolean;
}

export interface ProspectAnswer {
  q: number;
  engine: string;
  named: boolean;
  method: "name" | "domain" | null;
  ambiguous: boolean;
  ambiguousNames: string[];
  cited: boolean;
  error: boolean;
}

export interface ProspectFinding {
  code: string;
  business: string;
  website: string;
  phone: string;
  address: string;
  namedCount: number;
  /** Answers actually received (errors excluded). */
  answersTotal: number;
  ambiguousCount: number;
  answers: ProspectAnswer[];
}

export interface Findings {
  cellId: string;
  grid: GridEntry[];
  prospects: ProspectFinding[];
}

export function ageDays(cell: Pick<CellMeta, "runAt">, now: Date): number {
  return (now.getTime() - new Date(cell.runAt).getTime()) / DAY_MS;
}

export function isExpired(cell: Pick<CellMeta, "runAt">, now: Date): boolean {
  return ageDays(cell, now) >= FINDING_MAX_AGE_DAYS;
}

/** The visible watermark for a cell right now, or null when a page may be printed and posted. */
export function watermarkFor(cell: CellMeta, now: Date): string | null {
  if (isExpired(cell, now)) return "EXPIRED – rerun";
  if (cell.incomplete) return "INCOMPLETE – DO NOT SEND";
  if (cell.qa.status === "fail") return "QA FAILED – DO NOT SEND";
  if (cell.qa.status === "pending") return "DRAFT – NOT QA'D";
  return null;
}

const esc = (s: string) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;").replace(/'/g, "&#39;");

export function dateLong(iso: string): string {
  return new Intl.DateTimeFormat("en-AU", { day: "numeric", month: "long", year: "numeric", timeZone: "Australia/Sydney" }).format(new Date(iso));
}

export function sydneyDate(d: Date): string {
  return new Intl.DateTimeFormat("en-CA", { year: "numeric", month: "2-digit", day: "2-digit", timeZone: "Australia/Sydney" }).format(d);
}

const answersWord = (n: number) => (n === 1 ? "answer" : "answers");

export function headlineSentence(cell: CellMeta): string {
  const labels = cell.engines.map((e) => e.label);
  return `On ${dateLong(cell.runAt)} we asked ${formatEngineList(labels)} ${cell.questions.length} questions a customer in ${cell.suburbShort} might ask.`;
}

export function resultSentence(p: Pick<ProspectFinding, "namedCount" | "answersTotal">): string {
  return `Your business was named in ${p.namedCount} of ${p.answersTotal} ${answersWord(p.answersTotal)}.`;
}

export function checkUrl(code: string): string {
  return `growvera.com.au/audit?c=${code}`;
}

export function renderPage(cell: CellMeta, findings: Findings, p: ProspectFinding, now: Date): string {
  const wm = watermarkFor(cell, now);
  const expiresAt = new Date(cell.runAt).getTime() + FINDING_MAX_AGE_DAYS * DAY_MS;
  const engines = cell.engines.map((e) => e.label);
  const cellFor = (q: number, engine: string) => {
    const g = findings.grid.find((x) => x.q === q && x.engine === engine);
    const a = p.answers.find((x) => x.q === q && x.engine === engine);
    if (!g || g.error) return `<span class="none">No answer recorded</span>`;
    if (!g.names.length) return `<span class="none">No business named</span>`;
    const html = g.names.map((n) => esc(n)).join(", ");
    // The recipient is marked only when this answer named them.
    return a?.named ? `${html} <span class="you">(your business was named)</span>` : html;
  };
  const rows = cell.questions
    .map((qt, q) => `<tr><th scope="row">${q + 1}. ${esc(qt)}</th>${engines.map((e) => `<td>${cellFor(q, e)}</td>`).join("")}</tr>`)
    .join("\n");
  const review =
    cell.qa.status !== "pass" && p.ambiguousCount > 0
      ? `<p class="review">REVIEW BEFORE SENDING: ${p.ambiguousCount} ${answersWord(p.ambiguousCount)} had a possible, uncounted name match (see findings.json).</p>`
      : "";
  return `<!DOCTYPE html>
<html lang="en-AU">
<head>
<meta charset="utf-8">
<title>Finding ${esc(p.code)} - ${esc(p.business)}</title>
<style>
@page { size: A4; margin: 16mm 15mm; }
* { box-sizing: border-box; }
html, body { margin: 0; padding: 0; }
body { font-family: Arial, Helvetica, sans-serif; font-size: 10.5pt; line-height: 1.4; color: #111; }
.page { position: relative; max-width: 180mm; margin: 0 auto; padding: 8mm 0; }
h1 { font-size: 15pt; line-height: 1.25; margin: 0 0 6mm; }
.result { font-size: 13pt; font-weight: bold; margin: 0 0 6mm; }
table { width: 100%; border-collapse: collapse; margin: 0 0 6mm; font-size: 9.5pt; }
th, td { border: 1px solid #888; padding: 2mm 2.5mm; text-align: left; vertical-align: top; }
thead th { background: #eee; }
tbody th { font-weight: normal; width: 38%; }
.none { color: #555; font-style: italic; }
.you { font-weight: bold; }
h2 { font-size: 11pt; margin: 0 0 2mm; }
.method { margin: 0 0 6mm; }
.check { border: 1px solid #111; padding: 3mm 4mm; margin: 0 0 6mm; }
.check strong { font-size: 12pt; }
.foot { font-size: 8pt; color: #444; }
.review { background: #fff3cd; border: 1px solid #b58900; padding: 2mm 3mm; font-weight: bold; }
.wm { position: fixed; top: 42%; left: 0; right: 0; text-align: center; font-size: 46pt; font-weight: bold; letter-spacing: 1pt; color: rgba(190, 20, 20, 0.28); transform: rotate(-24deg); pointer-events: none; z-index: 10; }
.wm:empty { display: none; }
@media print { .page { padding: 0; } }
</style>
</head>
<body>
<div class="wm" id="wm">${wm ? esc(wm) : ""}</div>
<main class="page">
${review}
<h1>${esc(headlineSentence(cell))}</h1>
<p class="result">${esc(resultSentence(p))}</p>
<table>
<thead><tr><th scope="col">Question asked</th>${engines.map((e) => `<th scope="col">${esc(e)} named</th>`).join("")}</tr></thead>
<tbody>
${rows}
</tbody>
</table>
<section class="method">
<h2>How this was run</h2>
<p>Each question was typed in exactly as shown, once, to each assistant with web search on, on ${esc(dateLong(cell.runAt))}. We did not tell the assistants which business we were looking for. Names are shown as the assistant gave them, up to three per answer. Answers change from one run to the next, so this is a snapshot of that day, not a ranking. The full answers are stored and can be shown on request.</p>
</section>
<section class="check">
<strong>Free check: ${esc(checkUrl(p.code))}</strong><br>
Your code: ${esc(p.code)}
</section>
<p class="foot">Prepared for ${esc(p.business)}. Reference ${esc(cell.cellId)}, question set ${esc(cell.questionsVersion)}.</p>
</main>
<script>
(function () {
  var wm = document.getElementById("wm");
  var base = ${JSON.stringify(wm ?? "")};
  if (Date.now() >= ${expiresAt}) wm.textContent = "EXPIRED – rerun";
  else wm.textContent = base;
})();
</script>
</body>
</html>
`;
}

export function findingsCsv(cell: CellMeta, findings: Findings): string {
  const engines = cell.engines.map((e) => e.label);
  const qCols = cell.questions.flatMap((_, q) => engines.map((e) => `q${q + 1}_${e}`));
  const head = ["code", "business", "website", "phone", "address", "named_count", "answers_total", "ambiguous_count", "match_methods", "summary", ...qCols];
  const lines = [head.map(csvCell).join(",")];
  for (const p of findings.prospects) {
    const state = (q: number, e: string) => {
      const a = p.answers.find((x) => x.q === q && x.engine === e);
      return !a || a.error ? "error" : a.named ? "yes" : a.ambiguous ? "ambiguous" : "no";
    };
    const methods = [...new Set(p.answers.map((a) => a.method).filter(Boolean))].join("+");
    const cells = [p.code, p.business, p.website, p.phone, p.address, p.namedCount, p.answersTotal, p.ambiguousCount, methods, `Named in ${p.namedCount} of ${p.answersTotal} ${answersWord(p.answersTotal)}.`, ...cell.questions.flatMap((_, q) => engines.map((e) => state(q, e)))];
    lines.push(cells.map(csvCell).join(","));
  }
  return lines.join("\n") + "\n";
}

export class ClaimsError extends Error {
  constructor(public hits: string[]) {
    super(`banned-claims guard tripped (${hits.length} hit${hits.length === 1 ? "" : "s"}):\n  ${hits.join("\n  ")}`);
  }
}

/** Every generated customer-facing text must be clean. Throws ClaimsError otherwise. */
export function assertClean(texts: { label: string; text: string }[], publicEnginesRaw?: string): void {
  const hits = texts.flatMap((t) => formatClaimHits(t.label, findBannedClaims(t.text, publicEnginesRaw === undefined ? {} : { publicEnginesRaw })));
  if (hits.length) throw new ClaimsError(hits);
}

/** Render pages + CSV text, check them, and (only if clean) write pages/ and findings.csv. */
export function writePages(dir: string, cell: CellMeta, findings: Findings, now: Date, publicEnginesRaw?: string): string[] {
  const pages = findings.prospects.map((p) => ({ code: p.code, html: renderPage(cell, findings, p, now) }));
  const csv = findingsCsv(cell, findings);
  assertClean([...pages.map((p) => ({ label: `pages/${p.code}.html`, text: p.html })), { label: "findings.csv", text: csv }], publicEnginesRaw);
  mkdirSync(join(dir, "pages"), { recursive: true });
  writeFileSync(join(dir, "findings.csv"), csv);
  for (const p of pages) writeFileSync(join(dir, "pages", `${p.code}.html`), p.html);
  return pages.map((p) => p.code);
}
