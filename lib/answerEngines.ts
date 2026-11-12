/**
 * Customer-facing names for the live answer engines.
 *
 * These are the engines `pipeline/aeo/engines.ts` can query (`ALL_ENGINES` →
 * `enginesFor` → `ask`). Each one runs only when both its API key and model id
 * are set. The offline simulated engine is not included.
 *
 *   ChatGPT     OPENAI_API_KEY + OPENAI_SEARCH_MODEL       api.openai.com/v1/responses
 *   Grok        XAI_API_KEY + XAI_SEARCH_MODEL             api.x.ai/v1/responses (chat-completions fallback)
 *   Perplexity  PERPLEXITY_API_KEY + PERPLEXITY_MODEL      api.perplexity.ai/chat/completions
 *   Gemini      GEMINI_API_KEY + GEMINI_MODEL              generativelanguage.googleapis.com
 *
 * Which of these the site, emails and reports may NAME is a separate setting:
 * PUBLIC_ENGINES (see `publicEngines`), the engines that have passed QA. It is
 * also the list checks may CALL: the free check, the full audit and the cell
 * runner use only engines that are configured AND public (`approvedEngines` in
 * pipeline/aeo/engines.ts). The engine keys live in GitHub Actions,
 * not on the website host, so the site cannot see which engines a check really
 * uses. Naming an engine is therefore an explicit owner decision, and the
 * default is to name none ("AI assistants").
 */
export const ANSWER_ENGINE_LABELS = {
  chatgpt: "ChatGPT",
  grok: "Grok",
  perplexity: "Perplexity",
  gemini: "Gemini",
} as const;

export type AnswerEngineLabel = (typeof ANSWER_ENGINE_LABELS)[keyof typeof ANSWER_ENGINE_LABELS];

/** Every engine the audit code can call. Internal: not a list to publish. */
export const ANSWER_ENGINES: readonly AnswerEngineLabel[] = [
  ANSWER_ENGINE_LABELS.chatgpt,
  ANSWER_ENGINE_LABELS.grok,
  ANSWER_ENGINE_LABELS.perplexity,
  ANSWER_ENGINE_LABELS.gemini,
];

/** Generic wording used wherever no engine may be named. */
export const GENERIC_ENGINES = "AI assistants";

/**
 * Engines that public copy may name, from PUBLIC_ENGINES (comma list, e.g.
 * "ChatGPT,Perplexity"). Matching is case-insensitive against the known labels;
 * unknown names are dropped so a typo cannot publish a claim about an engine
 * the audit cannot call. Unset or empty means none.
 */
export function publicEngines(raw: string | undefined = process.env.PUBLIC_ENGINES): AnswerEngineLabel[] {
  if (!raw) return [];
  const wanted = raw
    .split(",")
    .map((part) => part.trim().toLowerCase())
    .filter(Boolean);
  const out: AnswerEngineLabel[] = [];
  for (const name of wanted) {
    const label = ANSWER_ENGINES.find((engine) => engine.toLowerCase() === name);
    if (label && !out.includes(label)) out.push(label);
  }
  return out;
}

/** Known engine labels that public copy must not name under the current setting. */
export function hiddenEngines(raw: string | undefined = process.env.PUBLIC_ENGINES): AnswerEngineLabel[] {
  const shown = publicEngines(raw);
  return ANSWER_ENGINES.filter((engine) => !shown.includes(engine));
}

/** "A, B and C" for the public engines, or "AI assistants" when none may be named. */
export function formatEngineList(labels: readonly string[] = publicEngines()): string {
  if (labels.length === 0) return GENERIC_ENGINES;
  if (labels.length === 1) return labels[0];
  return `${labels.slice(0, -1).join(", ")} and ${labels[labels.length - 1]}`;
}

/**
 * Prose for the engines a finished run actually used (emails, pitches, report
 * method line). Names only engines that are also public; the rest are counted.
 */
export function describeEnginesUsed(used: readonly string[], shown: readonly string[] = publicEngines()): string {
  const named = used.filter((engine) => shown.includes(engine));
  const others = used.length - named.length;
  const plural = (n: number) => `${n} ${n === 1 ? "AI assistant" : "AI assistants"}`;
  if (named.length === 0) return used.length ? plural(used.length) : GENERIC_ENGINES;
  if (others === 0) return formatEngineList(named);
  return `${named.join(", ")} and ${others === 1 ? "1 other AI assistant" : `${others} other AI assistants`}`;
}
