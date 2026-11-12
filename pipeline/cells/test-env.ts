// Imported first by test.ts: no LLM or engine keys, so the heuristic parser runs and nothing can be billed.
for (const k of ["OPENROUTER_API_KEY", "ANTHROPIC_API_KEY", "OPENAI_API_KEY", "OPENAI_SEARCH_MODEL", "XAI_API_KEY", "XAI_SEARCH_MODEL", "PERPLEXITY_API_KEY", "PERPLEXITY_MODEL", "GEMINI_API_KEY", "GEMINI_MODEL"]) {
  delete process.env[k];
}
process.env.PUBLIC_ENGINES = "ChatGPT,Perplexity";
