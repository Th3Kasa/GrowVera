/**
 * Versioned question sets for a cell run. A set is data, not code:
 * pipeline/cells/questions/<trade>.v1.json. See questions/README.md.
 */
import { readFileSync } from "node:fs";
import { ANSWER_ENGINES } from "../../src/lib/answerEngines";

export interface QuestionSet {
  trade: string;
  version: string;
  status?: string;
  questions: string[];
  fullAudit?: string[];
}

export const QUESTIONS_PER_CELL = 5;
export const FULL_AUDIT_QUESTIONS = 20;

/** "Cronulla NSW" -> "Cronulla" (the way a customer would type it). */
export function suburbShort(suburb: string): string {
  return suburb.replace(/\s+(NSW|VIC|QLD|WA|SA|TAS|ACT|NT)\b.*$/i, "").trim() || suburb.trim();
}

function checkQuestion(q: unknown, where: string): string {
  if (typeof q !== "string" || !q.trim()) throw new Error(`${where}: every question must be a non-empty string`);
  if (!q.includes("{suburb}")) throw new Error(`${where}: "${q}" has no {suburb} placeholder (every question must include the suburb)`);
  const stray = q.replace(/\{suburb\}/g, "").match(/[{}]/);
  if (stray) throw new Error(`${where}: "${q}" has a stray brace; the only placeholder is {suburb}`);
  for (const engine of ANSWER_ENGINES) {
    if (new RegExp(`\\b${engine}\\b`, "i").test(q)) throw new Error(`${where}: "${q}" names an answer engine; questions must be neutral`);
  }
  return q.trim();
}

export function parseQuestionSet(raw: unknown, source = "question set"): QuestionSet {
  if (!raw || typeof raw !== "object") throw new Error(`${source}: not a JSON object`);
  const o = raw as Record<string, unknown>;
  if (typeof o.trade !== "string" || !o.trade.trim()) throw new Error(`${source}: missing "trade"`);
  const version = typeof o.version === "number" ? String(o.version) : o.version;
  if (typeof version !== "string" || !version.trim()) throw new Error(`${source}: missing "version" (a question set without a version is refused, so every finding can name the set it used)`);
  if (!Array.isArray(o.questions) || o.questions.length !== QUESTIONS_PER_CELL) {
    throw new Error(`${source}: "questions" must be an array of exactly ${QUESTIONS_PER_CELL} strings`);
  }
  const questions = o.questions.map((q, i) => checkQuestion(q, `${source} questions[${i}]`));
  if (new Set(questions.map((q) => q.toLowerCase())).size !== questions.length) throw new Error(`${source}: duplicate questions`);
  let fullAudit: string[] | undefined;
  if (o.fullAudit !== undefined) {
    if (!Array.isArray(o.fullAudit) || o.fullAudit.length !== FULL_AUDIT_QUESTIONS) throw new Error(`${source}: "fullAudit" must be an array of exactly ${FULL_AUDIT_QUESTIONS} strings`);
    fullAudit = o.fullAudit.map((q, i) => checkQuestion(q, `${source} fullAudit[${i}]`));
  }
  return {
    trade: o.trade.trim(),
    version: version.trim(),
    status: typeof o.status === "string" ? o.status : undefined,
    questions,
    fullAudit,
  };
}

export function loadQuestionSet(path: string): QuestionSet {
  let parsed: unknown;
  try {
    parsed = JSON.parse(readFileSync(path, "utf8"));
  } catch (err) {
    throw new Error(`${path}: cannot read question set (${(err as Error).message})`);
  }
  return parseQuestionSet(parsed, path);
}

/** Put the suburb into every question. */
export function resolveQuestions(set: QuestionSet, suburb: string): string[] {
  const s = suburbShort(suburb);
  return set.questions.map((q) => q.replace(/\{suburb\}/g, s));
}
