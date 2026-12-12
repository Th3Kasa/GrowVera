/**
 * Answer-engine adapters. Each asks one customer question with live web search
 * on, and returns the answer text plus cited URLs. An engine is available only
 * when BOTH its key and its model id are set. Model ids always come from env,
 * so you can point at the current model without a code change.
 *
 *   OpenAI (ChatGPT)  OPENAI_API_KEY      + OPENAI_SEARCH_MODEL   Responses API, web_search tool
 *   xAI (Grok)        XAI_API_KEY         + XAI_SEARCH_MODEL      Responses API, web_search tool;
 *                                                                 falls back to chat completions
 *   Perplexity        PERPLEXITY_API_KEY  + PERPLEXITY_MODEL      chat completions (search built in)
 *   Gemini            GEMINI_API_KEY      + GEMINI_MODEL          generateContent + google_search
 *
 * API shapes are as documented by each provider at the time of writing. Verify
 * them on the first live run (`npm run aeo -- --name ... --tier mini`): a
 * failing engine records an error per answer and never crashes the audit.
 *
 * The "simulated" engine is for offline tests and CI only. The delivery runner
 * refuses to send a simulated audit to a client.
 */
import { ANSWER_ENGINE_LABELS, publicEngines } from "../../src/lib/answerEngines";

export interface EngineReply {
  text: string;
  citations: string[];
}

export interface Engine {
  id: string;
  label: string;
  available(): boolean;
  /** Indicative USD per query (search fee + tokens). Env-overridable. */
  costPerQuery(): number;
  ask(prompt: string): Promise<EngineReply>;
}

const SYSTEM =
  "You are a helpful assistant. Answer the user's question about local businesses in Australia using current web information. Name specific businesses where you can.";

const TIMEOUT_MS = 90_000;

async function post(url: string, headers: Record<string, string>, body: unknown): Promise<unknown> {
  const ctrl = new AbortController();
  const t = setTimeout(() => ctrl.abort(), TIMEOUT_MS);
  try {
    const res = await fetch(url, {
      method: "POST",
      headers: { "Content-Type": "application/json", ...headers },
      body: JSON.stringify(body),
      signal: ctrl.signal,
    });
    const raw = await res.text();
    if (!res.ok) throw Object.assign(new Error(`${res.status}: ${raw.slice(0, 300)}`), { status: res.status });
    return JSON.parse(raw);
  } finally {
    clearTimeout(t);
  }
}

function cost(envKey: string, def: number): number {
  const v = Number(process.env[envKey]);
  return Number.isFinite(v) && v > 0 ? v : def;
}

/** Parse an OpenAI-compatible Responses API payload. */
function parseResponses(data: unknown): EngineReply {
  const d = data as {
    output_text?: string;
    output?: { type?: string; content?: { type?: string; text?: string; annotations?: { type?: string; url?: string }[] }[] }[];
  };
  let text = d.output_text ?? "";
  const citations: string[] = [];
  for (const item of d.output ?? []) {
    if (item.type !== "message") continue;
    for (const c of item.content ?? []) {
      if (c.type === "output_text" && c.text && !d.output_text) text += c.text;
      for (const a of c.annotations ?? []) if (a.url) citations.push(a.url);
    }
  }
  return { text, citations: [...new Set(citations)] };
}

const openai: Engine = {
  id: "chatgpt",
  label: ANSWER_ENGINE_LABELS.chatgpt,
  available: () => !!(process.env.OPENAI_API_KEY && process.env.OPENAI_SEARCH_MODEL),
  costPerQuery: () => cost("AEO_COST_OPENAI", 0.03),
  async ask(prompt) {
    const data = await post(
      "https://api.openai.com/v1/responses",
      { Authorization: `Bearer ${process.env.OPENAI_API_KEY}` },
      { model: process.env.OPENAI_SEARCH_MODEL, instructions: SYSTEM, input: prompt, tools: [{ type: "web_search" }] },
    );
    return parseResponses(data);
  },
};

const xai: Engine = {
  id: "grok",
  label: ANSWER_ENGINE_LABELS.grok,
  available: () => !!(process.env.XAI_API_KEY && process.env.XAI_SEARCH_MODEL),
  costPerQuery: () => cost("AEO_COST_XAI", 0.03),
  async ask(prompt) {
    const auth = { Authorization: `Bearer ${process.env.XAI_API_KEY}` };
    try {
      const data = await post("https://api.x.ai/v1/responses", auth, {
        model: process.env.XAI_SEARCH_MODEL,
        instructions: SYSTEM,
        input: prompt,
        tools: [{ type: "web_search" }],
      });
      return parseResponses(data);
    } catch (err) {
      const status = (err as { status?: number }).status;
      if (status !== 400 && status !== 404) throw err;
      // Fallback: chat completions with live search parameters.
      const data = (await post("https://api.x.ai/v1/chat/completions", auth, {
        model: process.env.XAI_SEARCH_MODEL,
        messages: [
          { role: "system", content: SYSTEM },
          { role: "user", content: prompt },
        ],
        search_parameters: { mode: "on", return_citations: true },
      })) as { choices?: { message?: { content?: string } }[]; citations?: string[] };
      return { text: data.choices?.[0]?.message?.content ?? "", citations: data.citations ?? [] };
    }
  },
};

const perplexity: Engine = {
  id: "perplexity",
  label: ANSWER_ENGINE_LABELS.perplexity,
  available: () => !!(process.env.PERPLEXITY_API_KEY && process.env.PERPLEXITY_MODEL),
  costPerQuery: () => cost("AEO_COST_PERPLEXITY", 0.01),
  async ask(prompt) {
    const data = (await post(
      "https://api.perplexity.ai/chat/completions",
      { Authorization: `Bearer ${process.env.PERPLEXITY_API_KEY}` },
      {
        model: process.env.PERPLEXITY_MODEL,
        messages: [
          { role: "system", content: SYSTEM },
          { role: "user", content: prompt },
        ],
      },
    )) as { choices?: { message?: { content?: string } }[]; citations?: string[]; search_results?: { url?: string }[] };
    const cites = [...(data.citations ?? []), ...(data.search_results ?? []).map((s) => s.url ?? "")].filter(Boolean);
    return { text: data.choices?.[0]?.message?.content ?? "", citations: [...new Set(cites)] };
  },
};

const gemini: Engine = {
  id: "gemini",
  label: ANSWER_ENGINE_LABELS.gemini,
  available: () => !!(process.env.GEMINI_API_KEY && process.env.GEMINI_MODEL),
  costPerQuery: () => cost("AEO_COST_GEMINI", 0.04),
  async ask(prompt) {
    const model = encodeURIComponent(process.env.GEMINI_MODEL as string);
    const data = (await post(
      `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent`,
      { "x-goog-api-key": process.env.GEMINI_API_KEY as string },
      {
        systemInstruction: { parts: [{ text: SYSTEM }] },
        contents: [{ role: "user", parts: [{ text: prompt }] }],
        tools: [{ google_search: {} }],
      },
    )) as {
      candidates?: {
        content?: { parts?: { text?: string }[] };
        groundingMetadata?: { groundingChunks?: { web?: { uri?: string; title?: string } }[] };
      }[];
    };
    const c = data.candidates?.[0];
    const text = (c?.content?.parts ?? []).map((p) => p.text ?? "").join("");
    // Grounding URIs are redirect links; the title carries the source domain.
    const citations = (c?.groundingMetadata?.groundingChunks ?? [])
      .map((g) => (g.web?.title && /\./.test(g.web.title) ? `https://${g.web.title}` : g.web?.uri ?? ""))
      .filter(Boolean);
    return { text, citations: [...new Set(citations)] };
  },
};

/** Deterministic fake engine for offline runs, CI and demos. Never billable. */
export function simulatedEngine(subjectName: string, competitors: string[]): Engine {
  let n = 0;
  return {
    id: "simulated",
    label: "Simulated",
    available: () => true,
    costPerQuery: () => 0,
    async ask(prompt) {
      n++;
      const names = [...competitors];
      if (n % 3 === 0) names.splice(1, 0, subjectName); // subject shows up in ~1/3 answers, at #2
      const list = names.slice(0, 3).map((b, i) => `${i + 1}. **${b}**: well reviewed locally.`).join("\n");
      return {
        text: `Here are some options for "${prompt}":\n\n${list}\n\nCheck recent reviews before booking.`,
        citations: ["https://www.hipages.com.au/", "https://www.yellowpages.com.au/", "https://www.productreview.com.au/"],
      };
    },
  };
}

export const ALL_ENGINES: Engine[] = [openai, xai, perplexity, gemini];

export interface ApprovedOptions {
  /** Engines to choose from (tests); default ALL_ENGINES. */
  all?: Engine[];
  /** PUBLIC_ENGINES value (tests); default the environment. */
  publicRaw?: string;
}

/**
 * Engines a check may call: configured (key AND model set) AND listed in
 * PUBLIC_ENGINES, the engines that passed QA and may be named publicly. In
 * ALL_ENGINES order. The single rule shared by the free check, the full audit
 * (enginesFor) and the cell runner (selectEngines in pipeline/cells/cell.ts).
 * Empty when PUBLIC_ENGINES is unset, whatever keys exist.
 */
export function approvedEngines(opts: ApprovedOptions = {}): Engine[] {
  const all = opts.all ?? ALL_ENGINES;
  const shown = publicEngines("publicRaw" in opts ? opts.publicRaw : process.env.PUBLIC_ENGINES).map((l) => l.toLowerCase());
  return all.filter((e) => e.available() && shown.includes(e.label.toLowerCase()));
}

/** Why approvedEngines() is empty, for logs and alerts. Names variables only, never values. */
export function noApprovedEngineReason(opts: ApprovedOptions = {}): string {
  const all = opts.all ?? ALL_ENGINES;
  const shown = publicEngines("publicRaw" in opts ? opts.publicRaw : process.env.PUBLIC_ENGINES);
  const configured = all.filter((e) => e.available()).map((e) => e.label);
  return `no engine is both configured (key + model env) and listed in PUBLIC_ENGINES. Configured: ${configured.join(", ") || "none"}. PUBLIC_ENGINES: ${shown.join(", ") || "empty"}.`;
}

/**
 * Engines for a tier, from approvedEngines() only. The free check (mini) uses
 * up to three, in ALL_ENGINES order (ChatGPT, Grok, Perplexity, Gemini); the
 * full audit uses every approved engine. Empty means no check may run live.
 */
export function enginesFor(tier: "mini" | "full", opts: ApprovedOptions = {}): Engine[] {
  const approved = approvedEngines(opts);
  return tier === "full" ? approved : approved.slice(0, 3);
}
