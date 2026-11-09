# Skill: Audit method (owner: @aeo_expert)

The code is the method. This explains it so bots can answer questions and improve it.

- **Questions** (`pipeline/aeo/prompts.ts`): customer-style, suburb-specific, mixed intents (best, recommendation, urgent, trust, price, job-specific). Mini = 5. Full = 20+, frozen as the client's baseline `PromptSet`.
- **Assistants** (`engines.ts`): ChatGPT, Grok, Perplexity, Gemini, each with live web search, each enabled only when its key and model are set. Mini uses up to three (ChatGPT, Grok, Perplexity first). Full uses all, and asks each question twice.
- **Parsing** (`analyze.ts`): a cheap model extracts the ordered list of businesses each answer recommends (heuristic fallback). The client counts as named if their name or domain appears. Generic trade words never count as a match.
- **Scores** (`score.ts`): share = named answers ÷ answers received. Visibility credits position (#1 = 100, −15 per place, floor 40, named-but-unlisted = 60). Technical covers GBP, reviews vs competitor median, site, HTTPS, schema, FAQ, crawler access, trade+suburb, phone. Overall = 60% visibility + 40% technical.
- **Fixes** (`fixes.ts`): rule-based, each traced to a measured gap. No generic advice.
- **Cost:** mini under A$1. Full about US$5 in search fees plus extraction. Capped daily by `AEO_DAILY_BUDGET_USD`.

## Answering "why wasn't I named?"
Point to the evidence in their report: competitors' review counts, the cited domains they're missing from, failed technical checks. Never speculate beyond it.

## Improving the method
Weekly: look for engines with rising error rates (API changes → fix the adapter by PR), question phrasings that never name anyone (replace them), and fixes that didn't move share in finished sprints (deprioritise them). **Never change a client's frozen PromptSet.** New prompts apply to new baselines only.
