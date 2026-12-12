/**
 * Offline tests for the model routing ladder (pipeline/llmRoute.ts). The
 * transport is a scripted fake and the ledger is in memory: no network, no keys.
 */
import assert from "node:assert/strict";
import {
  CLAUDE_MODELS,
  dailyCapUsd,
  freellmapiConfig,
  memoryLedger,
  route,
  type Rung,
  type RouteResult,
  type Transport,
} from "../../llmRoute";
import { sydneyYmd } from "../schedule";
import { providerFor } from "../../llm";

type Outcome = { text: string } | { error: string };

/** Each rung answers from its own queue. An empty queue is a 500. */
function fake(queues: Partial<Record<Rung, Outcome[]>>): { transport: Transport; calls: { rung: Rung; model: string }[] } {
  const calls: { rung: Rung; model: string }[] = [];
  const left: Partial<Record<Rung, Outcome[]>> = {};
  for (const [rung, list] of Object.entries(queues)) left[rung as Rung] = [...(list ?? [])];
  const transport: Transport = {
    async call(rung, model) {
      calls.push({ rung, model });
      const next = left[rung]?.shift();
      if (!next) throw new Error("500 down");
      if ("error" in next) throw new Error(next.error);
      return { text: next.text, inputTokens: 1000, outputTokens: 1000 };
    },
  };
  return { transport, calls };
}

function okOf(r: RouteResult): Extract<RouteResult, { ok: true }> {
  if (!r.ok) throw new Error(`expected ok, got: ${r.reason}`);
  return r;
}

const env = { FREELLMAPI_BASE_URL: "https://free.example/v1", FREELLMAPI_KEY: "test-key" };
const now = new Date("2026-12-15T00:00:00Z");
const OK: Outcome = { text: "ok" };
const BAD: Outcome = { text: "nope" };
const RATE_LIMIT: Outcome = { error: "429 rate limited" };
const check = (text: string) => (text === "ok" ? null : "format: expected ok");

function base(alerts: string[] = []) {
  return {
    task: "test-task",
    promptVersion: "v1",
    system: "system text",
    prompt: "user text",
    dataClass: "public" as const,
    check,
    now,
    env,
    ledger: memoryLedger(),
    alert: async (subject: string) => {
      alerts.push(subject);
    },
  };
}

export async function run(): Promise<void> {
  // ---- freellmapi success: first rung answers and passes the check
  {
    const f = fake({ freellmapi: [OK] });
    const r = okOf(await route({ ...base(), transport: f.transport }));
    assert.equal(r.rung, "freellmapi");
    assert.equal(r.model, "gemini-3.8-flash");
    assert.equal(r.attempts.length, 1);
    assert.equal(f.calls.length, 1);
  }

  // ---- a 429 then a format failure on freellmapi moves on to haiku
  {
    const f = fake({ freellmapi: [RATE_LIMIT, BAD], haiku: [OK] });
    const r = okOf(await route({ ...base(), transport: f.transport }));
    assert.equal(r.rung, "haiku");
    assert.equal(r.model, CLAUDE_MODELS.haiku);
    assert.deepEqual(
      r.attempts.map((a) => `${a.rung}:${a.ok ? "ok" : a.error}`),
      ["freellmapi:429 rate limited", "freellmapi:format: expected ok", "haiku:ok"],
    );
  }

  // ---- freellmapi try 2 uses the fallback model when one is set
  {
    const f = fake({ freellmapi: [RATE_LIMIT, OK] });
    const r = okOf(
      await route({
        ...base(),
        env: { ...env, FREELLMAPI_MODEL: "gemini-3.8-flash", FREELLMAPI_FALLBACK_MODEL: "mistral-small-9" },
        transport: f.transport,
      }),
    );
    assert.equal(r.rung, "freellmapi");
    assert.deepEqual(f.calls.map((c) => c.model), ["gemini-3.8-flash", "mistral-small-9"]);
  }

  // ---- fable is never reached unless stopAt is "fable"
  {
    const f = fake({ fable: [OK] });
    const r = await route({ ...base(), transport: f.transport });
    assert.equal(r.ok, false);
    assert.ok(!f.calls.some((c) => c.rung === "fable"), "fable must not be called by default");
  }
  {
    const alerts: string[] = [];
    const f = fake({ fable: [OK] });
    const r = okOf(await route({ ...base(alerts), stopAt: "fable", transport: f.transport }));
    assert.equal(r.rung, "fable");
    assert.equal(r.model, CLAUDE_MODELS.fable);
    assert.ok(alerts.includes("Model escalation: test-task reached fable"), "fable alerts");
  }

  // ---- a reached daily cap skips the rung and alerts once
  {
    const alerts: string[] = [];
    const ledger = memoryLedger();
    ledger.add(CLAUDE_MODELS.haiku, sydneyYmd(now), dailyCapUsd("haiku", env));
    const f = fake({ sonnet: [OK] });
    const r = okOf(await route({ ...base(alerts), ledger, startAt: "haiku", transport: f.transport }));
    assert.equal(r.rung, "sonnet");
    assert.deepEqual(
      r.attempts.map((a) => `${a.rung}:${a.ok ? "ok" : a.error}`),
      ["haiku:daily cap reached", "sonnet:ok"],
    );
    assert.ok(!f.calls.some((c) => c.rung === "haiku"), "haiku must not be called over cap");
    assert.equal(alerts.length, 1);
    assert.match(alerts[0], /cap/i);
    assert.ok(ledger.spent(CLAUDE_MODELS.sonnet, sydneyYmd(now)) > 0, "sonnet spend is metered");
  }

  // ---- reaching opus alerts
  {
    const alerts: string[] = [];
    const f = fake({
      haiku: [RATE_LIMIT, RATE_LIMIT],
      sonnet: [RATE_LIMIT, RATE_LIMIT],
      opus: [OK],
    });
    const r = okOf(await route({ ...base(alerts), env: {}, stopAt: "opus", transport: f.transport }));
    assert.equal(r.rung, "opus");
    assert.equal(r.attempts[0].error, "not configured", "unconfigured freellmapi is skipped");
    assert.deepEqual(alerts, ["Model escalation: test-task reached opus"]);
  }

  // ---- everything failing fails closed
  {
    const r = await route({ ...base(), transport: fake({}).transport });
    assert.equal(r.ok, false);
    if (!r.ok) assert.match(r.reason, /^all rungs failed/);
  }

  // ---- freellmapiConfig: defaults, and refuses free auto-routers
  assert.deepEqual(freellmapiConfig({}), { baseUrl: "", key: "", model: "gemini-3.8-flash", fallbackModel: "" });
  assert.throws(() => freellmapiConfig({ FREELLMAPI_MODEL: "auto" }), /free auto-router/);
  assert.throws(() => freellmapiConfig({ FREELLMAPI_MODEL: "openrouter/free" }), /free auto-router/);
  assert.throws(() => freellmapiConfig({ FREELLMAPI_FALLBACK_MODEL: "router" }), /free auto-router/);

  // ---- caps: defaults, and env overrides read at call time
  assert.deepEqual(
    ["haiku", "sonnet", "opus", "fable"].map((r) => dailyCapUsd(r as Rung, {})),
    [3, 5, 10, 20],
  );
  assert.equal(dailyCapUsd("freellmapi", {}), Infinity);
  assert.equal(dailyCapUsd("haiku", { LLM_CAP_USD_HAIKU: "0.5" }), 0.5);

  // ---- prospect_data never reaches freellmapi, even when it is configured and asked for
  {
    const f = fake({ haiku: [OK] });
    const r = okOf(
      await route({ ...base(), dataClass: "prospect_data", startAt: "freellmapi", transport: f.transport }),
    );
    assert.equal(r.rung, "haiku");
    assert.ok(!f.calls.some((c) => c.rung === "freellmapi"), "no freellmapi transport call");
    assert.equal(f.calls.length, 1);
    assert.equal(r.attempts[0].rung, "freellmapi");
    assert.equal(r.attempts[0].error, "prospect_data never goes to freellmapi");
  }
  {
    const f = fake({ haiku: [OK] });
    const r = okOf(await route({ ...base(), dataClass: "prospect_data", transport: f.transport }));
    assert.equal(r.rung, "haiku", "prospect_data with the default start answers from haiku");
    assert.ok(!f.calls.some((c) => c.rung === "freellmapi"), "default start never calls freellmapi");
  }

  // ---- public still starts at freellmapi
  {
    const f = fake({ freellmapi: [OK] });
    const r = okOf(await route({ ...base(), dataClass: "public", transport: f.transport }));
    assert.equal(r.rung, "freellmapi");
  }

  // ---- providerFor: prospect_data goes to Anthropic or fails; public follows the old order
  {
    assert.equal(providerFor({ dataClass: "prospect_data" }, { ANTHROPIC_API_KEY: "k", OPENROUTER_API_KEY: "o" }), "anthropic");
    assert.throws(
      () => providerFor({ dataClass: "prospect_data" }, { OPENROUTER_API_KEY: "o" }),
      /prospect_data needs ANTHROPIC_API_KEY; not sending it to OpenRouter/,
    );
    assert.equal(providerFor({ dataClass: "public" }, { OPENROUTER_API_KEY: "o" }), "openrouter");
    assert.equal(providerFor({}, { OPENROUTER_API_KEY: "o", ANTHROPIC_API_KEY: "k" }), "openrouter");
    assert.equal(providerFor({}, { OPENROUTER_API_KEY: "o", ANTHROPIC_API_KEY: "k", USE_FRONTIER: "1" }), "anthropic");
    assert.equal(providerFor({}, { ANTHROPIC_API_KEY: "k" }), "anthropic");
  }
}
