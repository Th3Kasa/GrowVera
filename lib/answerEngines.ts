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
 */
export const ANSWER_ENGINE_LABELS = {
  chatgpt: "ChatGPT",
  grok: "Grok",
  perplexity: "Perplexity",
  gemini: "Gemini",
} as const;

export const ANSWER_ENGINES = [
  ANSWER_ENGINE_LABELS.chatgpt,
  ANSWER_ENGINE_LABELS.grok,
  ANSWER_ENGINE_LABELS.perplexity,
  ANSWER_ENGINE_LABELS.gemini,
] as const;

export function formatEngineList(labels: readonly string[] = ANSWER_ENGINES): string {
  if (labels.length <= 1) return labels[0] ?? "AI assistants";
  return `${labels.slice(0, -1).join(", ")} and ${labels[labels.length - 1]}`;
}
