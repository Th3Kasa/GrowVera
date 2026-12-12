/**
 * Model routing ladder: a free OpenAI-compatible endpoint first, then Claude
 * Haiku, Sonnet, Opus and Fable. A rung is only reached when the one below it
 * fails the caller's check. Claude rungs have a daily USD cap; every Claude
 * try is metered in a spend ledger. Opus and Fable tries alert the owner.
 *
 * Nothing here reads a secret at import time. Keys and caps are read from the
 * env object at call time.
 */
import fs from "node:fs";
import path from "node:path";
import type Anthropic from "@anthropic-ai/sdk";
import { sydneyYmd } from "./leadgen/schedule";

export type Rung = "freellmapi" | "haiku" | "sonnet" | "opus" | "fable";
export const LADDER: Rung[] = ["freellmapi", "haiku", "sonnet", "opus", "fable"];

export const CLAUDE_MODELS = {
  haiku: "claude-haiku-5-5",
  sonnet: "claude-sonnet-5-5",
  opus: "claude-opus-5-5",
  fable: "claude-fable-5-2",
};

export const RUNG_RATES: Record<string, { in: number; out: number }> = {
  // USD per million tokens, standard (non-batch) prompts under 100K tokens. Checked 12 Dec 2026: docs/research/2026-12-ws4-models.md.
  "claude-haiku-5-5": { in: 0.1, out: 0.5 },
  "claude-sonnet-5-5": { in: 2, out: 10 },
  "claude-opus-5-5": { in: 4, out: 20 },
  "claude-fable-5-2": { in: 8, out: 40 },
};

type Env = Record<string, string | undefined>;

const FREE_ROUTER = /(^|\/)(auto|free|router)(\b|$)/i;

export function freellmapiConfig(env: Env = process.env) {
  const model = env.FREELLMAPI_MODEL?.trim() || "gemini-3.8-flash";
  const fallbackModel = env.FREELLMAPI_FALLBACK_MODEL?.trim() || "";
  for (const m of [model, fallbackModel]) {
    if (m && FREE_ROUTER.test(m)) {
      throw new Error(`freellmapi model "${m}" is a free auto-router; name a fixed model instead`);
    }
  }
  return {
    baseUrl: (env.FREELLMAPI_BASE_URL ?? "").trim(),
    key: (env.FREELLMAPI_KEY ?? "").trim(),
    model,
    fallbackModel,
  };
}

export interface Transport {
  call(
    rung: Rung,
    model: string,
    req: { system: string; prompt: string; maxTokens: number },
  ): Promise<{ text: string; inputTokens: number; outputTokens: number }>;
}

/** Live transport. Only the Anthropic SDK is loaded, and only on a Claude call. */
export function realTransport(): Transport {
  let client: Anthropic | null = null;
  return {
    async call(rung, model, req) {
      if (rung === "freellmapi") {
        const cfg = freellmapiConfig();
        const res = await fetch(`${cfg.baseUrl.replace(/\/$/, "")}/chat/completions`, {
          method: "POST",
          headers: { "Content-Type": "application/json", Authorization: `Bearer ${cfg.key}` },
          body: JSON.stringify({
            model,
            max_tokens: req.maxTokens,
            messages: [
              { role: "system", content: req.system },
              { role: "user", content: req.prompt },
            ],
          }),
          signal: AbortSignal.timeout(60_000),
        });
        if (!res.ok) throw new Error(`${res.status} ${(await res.text()).slice(0, 200)}`);
        const data = (await res.json()) as {
          choices?: { message?: { content?: string } }[];
          usage?: { prompt_tokens?: number; completion_tokens?: number };
        };
        return {
          text: data.choices?.[0]?.message?.content ?? "",
          inputTokens: data.usage?.prompt_tokens ?? 0,
          outputTokens: data.usage?.completion_tokens ?? 0,
        };
      }

      const { default: AnthropicSdk } = await import("@anthropic-ai/sdk");
      client ??= new AnthropicSdk();
      const res = await client.messages.create({
        model,
        max_tokens: req.maxTokens,
        system: [{ type: "text", text: req.system, cache_control: { type: "ephemeral" } }],
        messages: [{ role: "user", content: req.prompt }],
      });
      return {
        text: res.content.flatMap((b) => (b.type === "text" ? [b.text] : [])).join("\n"),
        inputTokens: res.usage.input_tokens ?? 0,
        outputTokens: res.usage.output_tokens ?? 0,
      };
    },
  };
}

export interface SpendLedger {
  spent(model: string, day: string): number;
  add(model: string, day: string, usd: number): void;
}

type SpendFile = Record<string, Record<string, number>>; // day -> model -> USD

/** Spend kept in `spend.json` inside `dir`. A corrupt file throws rather than resetting the cap. */
export function fileLedger(dir: string): SpendLedger {
  const file = path.join(dir, "spend.json");
  const read = (): SpendFile => {
    try {
      return JSON.parse(fs.readFileSync(file, "utf8")) as SpendFile;
    } catch (e) {
      if ((e as NodeJS.ErrnoException).code === "ENOENT") return {};
      throw e;
    }
  };
  return {
    spent: (model, day) => read()[day]?.[model] ?? 0,
    add(model, day, usd) {
      const all = read();
      const today = (all[day] ??= {});
      today[model] = (today[model] ?? 0) + usd;
      fs.mkdirSync(dir, { recursive: true });
      fs.writeFileSync(file, JSON.stringify(all, null, 2));
    },
  };
}

export function memoryLedger(): SpendLedger {
  const totals = new Map<string, number>();
  const key = (model: string, day: string) => `${day}|${model}`;
  return {
    spent: (model, day) => totals.get(key(model, day)) ?? 0,
    add(model, day, usd) {
      totals.set(key(model, day), (totals.get(key(model, day)) ?? 0) + usd);
    },
  };
}

const DEFAULT_CAPS: Record<Exclude<Rung, "freellmapi">, number> = { haiku: 3, sonnet: 5, opus: 10, fable: 20 };

export function dailyCapUsd(rung: Rung, env: Env = process.env): number {
  if (rung === "freellmapi") return Infinity;
  const raw = env[`LLM_CAP_USD_${rung.toUpperCase()}`];
  const n = Number(raw);
  return raw?.trim() && Number.isFinite(n) && n >= 0 ? n : DEFAULT_CAPS[rung];
}

/**
 * What the prompt carries. `prospect_data` (prospect or client details, or the
 * sending path) never reaches freellmapi, which trains on prompts. `public`
 * (no personal or business details) keeps the full ladder.
 */
export type DataClass = "prospect_data" | "public";

export interface RouteOpts {
  task: string;
  promptVersion: string;
  system: string;
  prompt: string;
  dataClass: DataClass;
  maxTokens?: number;
  startAt?: Rung;
  stopAt?: Rung;
  check: (text: string) => string | null;
  transport: Transport;
  ledger: SpendLedger;
  now: Date;
  alert?: (subject: string, text: string) => Promise<unknown>;
  env?: Env;
}

export interface Attempt {
  rung: Rung;
  model: string;
  ok: boolean;
  error?: string;
  usd: number;
}

export type RouteResult =
  | { ok: true; text: string; rung: Rung; model: string; attempts: Attempt[] }
  | { ok: false; reason: string; attempts: Attempt[] };

/** Cost of one call. Unknown models are priced at the Fable rate, so the cap fails closed. */
export function usdFor(model: string, inputTokens: number, outputTokens: number): number {
  const r = RUNG_RATES[model] ?? RUNG_RATES[CLAUDE_MODELS.fable];
  return (inputTokens * r.in + outputTokens * r.out) / 1_000_000;
}

function errorText(e: unknown): string {
  return e instanceof Error ? e.message : String(e);
}

/** An alert must never stop routing. */
async function notify(o: RouteOpts, subject: string, text: string): Promise<void> {
  try {
    await o.alert?.(subject, text);
  } catch {
    /* alerting is best effort */
  }
}

export async function route(o: RouteOpts): Promise<RouteResult> {
  const env = o.env ?? process.env;
  const day = sydneyYmd(o.now);
  const maxTokens = o.maxTokens ?? 2000;
  const attempts: Attempt[] = [];
  let from = LADDER.indexOf(o.startAt ?? "freellmapi");
  const to = LADDER.indexOf(o.stopAt ?? "sonnet");
  let capAlerted = false;
  if (o.dataClass === "prospect_data" && LADDER[from] === "freellmapi") {
    attempts.push({ rung: "freellmapi", model: "", ok: false, error: "prospect_data never goes to freellmapi", usd: 0 });
    from = LADDER.indexOf("haiku");
  }

  for (const rung of LADDER.slice(from, to + 1)) {
    if (o.dataClass === "prospect_data" && rung === "freellmapi") continue;
    let models: string[];
    if (rung === "freellmapi") {
      let cfg: ReturnType<typeof freellmapiConfig>;
      try {
        cfg = freellmapiConfig(env);
      } catch (e) {
        attempts.push({ rung, model: "", ok: false, error: errorText(e), usd: 0 });
        continue;
      }
      if (!cfg.baseUrl || !cfg.key) {
        attempts.push({ rung, model: cfg.model, ok: false, error: "not configured", usd: 0 });
        continue;
      }
      models = [cfg.model, cfg.fallbackModel || cfg.model];
    } else {
      const model = CLAUDE_MODELS[rung];
      models = rung === "fable" ? [model] : [model, model];
    }

    let escalationAlerted = false;
    for (const model of models) {
      if (rung !== "freellmapi") {
        const cap = dailyCapUsd(rung, env);
        if (o.ledger.spent(model, day) >= cap) {
          attempts.push({ rung, model, ok: false, error: "daily cap reached", usd: 0 });
          if (!capAlerted) {
            capAlerted = true;
            await notify(o, `Daily model cap reached: ${o.task}`, `${rung} hit its $${cap} cap on ${day}. Rung skipped.`);
          }
          break;
        }
        if ((rung === "opus" || rung === "fable") && !escalationAlerted) {
          escalationAlerted = true;
          await notify(o, `Model escalation: ${o.task} reached ${rung}`, `Prompt ${o.promptVersion}. Trying ${rung} now.`);
        }
      }

      try {
        const r = await o.transport.call(rung, model, { system: o.system, prompt: o.prompt, maxTokens });
        const usd = rung === "freellmapi" ? 0 : usdFor(model, r.inputTokens, r.outputTokens);
        if (rung !== "freellmapi") o.ledger.add(model, day, usd);
        const bad = o.check(r.text);
        if (bad === null) {
          attempts.push({ rung, model, ok: true, usd });
          return { ok: true, text: r.text, rung, model, attempts };
        }
        attempts.push({ rung, model, ok: false, error: bad, usd });
      } catch (e) {
        attempts.push({ rung, model, ok: false, error: errorText(e), usd: 0 });
      }
    }
  }

  const last = attempts[attempts.length - 1]?.error ?? "no rungs in range";
  return { ok: false, reason: `all rungs failed (last: ${last})`, attempts };
}
