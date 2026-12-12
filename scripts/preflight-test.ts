/**
 * Offline tests for scripts/preflight.ts (CI runs them: npm run preflight:test).
 * fetch and the environment are fakes; nothing leaves the process.
 */
import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { readFileSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";
import { render, runPreflight, scrub, type EnvMap, type Report, type WorkflowLookup } from "./preflight";
import { CC3_LEAD_FIELDS, QUALIFY_LEAD_FIELDS, SCHEMA, tableName, type ExpectedType } from "../src/lib/schema";
import { ENV_SPEC } from "../src/lib/envSpec";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..");
const MINIMAL_ENV = Object.fromEntries(Object.entries(process.env).filter(([k]) => k === "PATH" || k === "HOME")) as NodeJS.ProcessEnv;
const BASE = "appSENTINELbase0000";
const TYPE_OF: Record<ExpectedType, string> = { text: "singleLineText", longText: "multilineText", number: "number", checkbox: "checkbox", dateTime: "dateTime", select: "singleSelect" };

interface MetaTable {
  name: string;
  fields: { name: string; type: string }[];
}

function completeBase(tweak?: (t: MetaTable) => MetaTable): MetaTable[] {
  return SCHEMA.map((t) => {
    const table = { name: tableName(t), fields: t.fields.map((f) => ({ name: f.name, type: TYPE_OF[f.type] })) };
    return tweak ? tweak(table) : table;
  });
}

/** Fake fetch that serves the metadata endpoint and records every call. */
function fakeFetch(respond: () => { status: number; body: unknown }) {
  const calls: { url: string; method: string }[] = [];
  const impl = (async (input: string | URL | Request, init?: RequestInit) => {
    const url = String(input);
    calls.push({ url, method: (init?.method ?? "GET").toUpperCase() });
    assert.ok(url === `https://api.airtable.com/v0/meta/bases/${BASE}/tables`, `unexpected request: ${url}`);
    const { status, body } = respond();
    return new Response(JSON.stringify(body), { status, headers: { "content-type": "application/json" } });
  }) as typeof fetch;
  return { impl, calls };
}

const wfOk = async (path: string): Promise<WorkflowLookup> => ({
  state: "ok",
  text: path.includes("deliver") ? "on:\n  workflow_dispatch:\n    inputs:\n      lead:" : "on:\n  workflow_dispatch:",
});

/** Every variable that has a site or GitHub home gets a sentinel value. */
function fullEnv(): EnvMap {
  const env: EnvMap = {};
  for (const s of ENV_SPEC) if (s.places.some((p) => p !== "local" && p !== "system")) env[s.name] = `SENTINEL_${s.name}_s3cr3t`;
  env.AIRTABLE_BASE_ID = BASE;
  env.PUBLIC_ENGINES = "ChatGPT,Perplexity";
  env.PAID_AUDIT_ENABLED = "1";
  // The overrides are table names, not secrets; keep the defaults.
  for (const k of Object.keys(env)) if (/^AIRTABLE_.*_TABLE$/.test(k)) delete env[k];
  // Production has no agent API set up (it needs a /privacy processor line first).
  for (const k of Object.keys(env)) if (k === "AGENTS_ENABLED" || k.startsWith("AGENT_TOKEN_")) delete env[k];
  return env;
}

function item(report: Report, id: string) {
  const found = report.items.find((i) => i.id === id);
  assert.ok(found, `no item ${id}`);
  return found;
}

async function main() {
  // (a) legacy base: only Pipeline, Call Log, DNCR Wash Log.
  {
    const legacy = [{ name: "Pipeline", fields: [{ name: "Name", type: "singleLineText" }] }, { name: "Call Log", fields: [] }, { name: "DNCR Wash Log", fields: [] }];
    const { impl, calls } = fakeFetch(() => ({ status: 200, body: { tables: legacy } }));
    const report = await runPreflight({ env: { AIRTABLE_API_KEY: "SENTINEL_pat_s3cr3t", AIRTABLE_BASE_ID: BASE }, fetchImpl: impl, workflow: wfOk });
    assert.equal(report.ok, false, "legacy base must not pass");
    for (const spec of SCHEMA) {
      const it = item(report, `airtable.table.${tableName(spec)}`);
      assert.equal(it.status, spec.required ? "fail" : "warn", `${tableName(spec)} status`);
      assert.ok(it.title.includes("is missing"), it.title);
      assert.deepEqual(it.data?.fields, spec.fields.map((f) => f.name));
    }
    const text = render(report);
    for (const spec of SCHEMA) assert.ok(text.includes(`Table ${tableName(spec)} is missing`), `${tableName(spec)} listed in output`);
    assert.ok(calls.every((c) => c.method === "GET") && calls.length === 1);
  }

  // (b) complete base and full environment: exit 0, nothing failed.
  {
    const { impl, calls } = fakeFetch(() => ({ status: 200, body: { tables: completeBase() } }));
    const report = await runPreflight({ env: fullEnv(), fetchImpl: impl, workflow: wfOk });
    const bad = report.items.filter((i) => i.status === "fail" || i.status === "warn").map((i) => `${i.status}: ${i.title}`);
    assert.deepEqual(bad, [], "complete setup has no failures or warnings");
    assert.equal(report.ok, true);
    assert.ok(calls.every((c) => c.method === "GET"));
    assert.ok(render(report).includes("READY"));
  }

  // (c) Leads without the CC-3 fields: lists exactly those.
  {
    const cc3 = new Set(CC3_LEAD_FIELDS.map((f) => f.name));
    const base = completeBase((t) => (t.name === "Leads" ? { ...t, fields: t.fields.filter((f) => !cc3.has(f.name)) } : t));
    const { impl } = fakeFetch(() => ({ status: 200, body: { tables: base } }));
    const report = await runPreflight({ env: fullEnv(), fetchImpl: impl, workflow: wfOk });
    const leads = item(report, "airtable.table.Leads");
    assert.equal(leads.status, "fail");
    assert.deepEqual([...(leads.data?.missingFields as string[])].sort(), [...cc3].sort());
    assert.ok((leads.details ?? []).some((d) => d.startsWith("Missing CC-3 attribution and consent fields:")));
    assert.ok(!(leads.details ?? []).some((d) => d.startsWith("Missing fields:")), "only the CC-3 fields are reported");
    assert.equal(report.ok, false);
    for (const spec of SCHEMA.filter((s) => s.key !== "leads")) assert.equal(item(report, `airtable.table.${tableName(spec)}`).status, "pass");
  }

  // (c2) Leads without the free-check qualification fields: listed on their own line.
  {
    const qual = new Set(QUALIFY_LEAD_FIELDS.map((f) => f.name));
    const base = completeBase((t) => (t.name === "Leads" ? { ...t, fields: t.fields.filter((f) => !qual.has(f.name)) } : t));
    const { impl } = fakeFetch(() => ({ status: 200, body: { tables: base } }));
    const report = await runPreflight({ env: fullEnv(), fetchImpl: impl, workflow: wfOk });
    const leads = item(report, "airtable.table.Leads");
    assert.equal(leads.status, "fail");
    assert.deepEqual([...(leads.data?.missingFields as string[])].sort(), [...qual].sort());
    assert.ok((leads.details ?? []).some((d) => d.startsWith("Missing free-check qualification fields (single select): TeamSize, JobValueBand")));
    assert.ok(!(leads.details ?? []).some((d) => d.startsWith("Missing fields:") || d.startsWith("Missing CC-3")), "only the qualification fields are reported");
  }

  // Type mismatch is a warning, optional table missing is a warning, not a failure.
  {
    const base = completeBase((t) => {
      if (t.name === "Leads") return { ...t, fields: t.fields.map((f) => (f.name === "AuditPaid" ? { ...f, type: "singleLineText" } : f)) };
      return t;
    }).filter((t) => t.name !== "StripeEvents");
    const { impl } = fakeFetch(() => ({ status: 200, body: { tables: base } }));
    const report = await runPreflight({ env: fullEnv(), fetchImpl: impl, workflow: wfOk });
    const leads = item(report, "airtable.table.Leads");
    assert.equal(leads.status, "warn");
    assert.deepEqual((leads.data?.typeMismatches as { field: string }[]).map((m) => m.field), ["AuditPaid"]);
    assert.equal(item(report, "airtable.table.StripeEvents").status, "warn");
    assert.equal(report.ok, true, "warnings do not fail the run");
  }

  // (d) token without schema scope: clear message, non-zero.
  {
    for (const [status, needle] of [[403, "schema.bases:read"], [401, "rejected"], [404, "AIRTABLE_BASE_ID"]] as const) {
      const { impl } = fakeFetch(() => ({ status, body: { error: { type: "INVALID_PERMISSIONS_OR_MODEL_NOT_FOUND", message: "Invalid permissions" } } }));
      const report = await runPreflight({ env: fullEnv(), fetchImpl: impl, workflow: wfOk });
      const access = item(report, "airtable.access");
      assert.equal(access.status, "fail");
      assert.ok(access.title.includes(String(status)));
      assert.ok((access.details ?? []).join(" ").includes(needle), `${status} message mentions ${needle}`);
      assert.equal(report.ok, false);
    }
  }

  // (e) no secret value ever appears in the output, even when Airtable echoes the token.
  {
    const env = fullEnv();
    const echo = fakeFetch(() => ({ status: 403, body: { error: { type: "NOT_AUTHORIZED", message: `bad token ${env.AIRTABLE_API_KEY} for ${env.AIRTABLE_BASE_ID}` } } }));
    const failing = await runPreflight({ env, fetchImpl: echo.impl, workflow: wfOk });
    const ok = await runPreflight({ env, fetchImpl: fakeFetch(() => ({ status: 200, body: { tables: completeBase() } })).impl, workflow: wfOk });
    const outputs = [render(failing), JSON.stringify(failing), render(ok), JSON.stringify(ok)];
    for (const [name, value] of Object.entries(env)) {
      if (!value || ["PUBLIC_ENGINES", "PAID_AUDIT_ENABLED"].includes(name)) continue;
      for (const out of outputs) assert.ok(!out.includes(value), `output leaks the value of ${name}`);
    }
    for (const out of outputs) assert.ok(!out.includes("s3cr3t"), "no sentinel in output");
    assert.equal(scrub("x SENTINEL_AIRTABLE_API_KEY_s3cr3t y", env), "x *** y");
  }

  // Engines and payment safety.
  {
    const env = fullEnv();
    delete env.GEMINI_API_KEY;
    env.PUBLIC_ENGINES = "ChatGPT,Gemini";
    delete env.STRIPE_WEBHOOK_SECRET;
    delete env.NOTIFY_TO;
    const { impl } = fakeFetch(() => ({ status: 200, body: { tables: completeBase() } }));
    const report = await runPreflight({ env, fetchImpl: impl, workflow: wfOk });
    assert.equal(item(report, "engines.public.Gemini").status, "warn");
    assert.equal(item(report, "engines.public.ChatGPT").status, "pass");
    assert.equal(item(report, "engines.Gemini").status, "warn", "model without key is flagged");
    assert.equal(item(report, "payments.STRIPE_WEBHOOK_SECRET").status, "warn");
    assert.equal(item(report, "payments.NOTIFY_TO").status, "warn");
    assert.equal(item(report, "env.NOTIFY_TO").status, "fail", "NOTIFY_TO is also a required variable");

    const noEngines = fullEnv();
    for (const k of ["OPENAI_API_KEY", "XAI_API_KEY", "PERPLEXITY_API_KEY", "GEMINI_API_KEY"]) delete noEngines[k];
    const r2 = await runPreflight({ env: noEngines, fetchImpl: impl, workflow: wfOk });
    assert.equal(item(r2, "engines.live").status, "fail");
    assert.equal(item(r2, "engines.approved").status, "fail");

    // Free checks call only engines that are configured AND in PUBLIC_ENGINES: none approved fails preflight.
    const r4 = await runPreflight({ env: fullEnv(), fetchImpl: impl, workflow: wfOk });
    assert.equal(item(r4, "engines.approved").status, "pass");
    assert.match(item(r4, "engines.approved").title, /2 approved engines: ChatGPT, Perplexity/);
    const unset = fullEnv();
    delete unset.PUBLIC_ENGINES;
    const r5 = await runPreflight({ env: unset, fetchImpl: impl, workflow: wfOk });
    assert.equal(item(r5, "engines.live").status, "pass", "keys alone are live");
    assert.equal(item(r5, "engines.approved").status, "fail", "keys alone are not enough without PUBLIC_ENGINES");
    assert.match(item(r5, "engines.approved").title, /free checks and audits cannot run until PUBLIC_ENGINES is set/);
    assert.equal(r5.ok, false, "preflight fails, not just warns");
    const notLive = fullEnv();
    notLive.PUBLIC_ENGINES = "Grok";
    delete notLive.XAI_API_KEY;
    const r6 = await runPreflight({ env: notLive, fetchImpl: impl, workflow: wfOk });
    assert.equal(item(r6, "engines.approved").status, "fail", "a public engine with no key does not count");
    assert.equal(r6.ok, false);

    const off = fullEnv();
    delete off.PAID_AUDIT_ENABLED;
    delete off.STRIPE_WEBHOOK_SECRET;
    const r3 = await runPreflight({ env: off, fetchImpl: impl, workflow: wfOk });
    assert.equal(item(r3, "payments.gate").status, "info", "no payment warning while the gate is off");
  }

  // Workflows: missing on the default branch fails; unknown fails; lead-engine only warns.
  {
    const { impl } = fakeFetch(() => ({ status: 200, body: { tables: completeBase() } }));
    const missing = await runPreflight({ env: fullEnv(), fetchImpl: impl, workflow: async (p) => (p.includes("deliver") ? { state: "missing" } : wfOk(p)) });
    assert.equal(item(missing, "workflows..github/workflows/deliver.yml").status, "fail");
    const lead = await runPreflight({ env: fullEnv(), fetchImpl: impl, workflow: async (p) => (p.includes("lead-engine") ? { state: "missing" } : wfOk(p)) });
    assert.equal(item(lead, "workflows..github/workflows/lead-engine.yml").status, "warn");
    assert.equal(lead.ok, true);
    const unknown = await runPreflight({ env: fullEnv(), fetchImpl: impl, workflow: async () => ({ state: "unknown", why: "offline" }) });
    assert.equal(item(unknown, "workflows..github/workflows/deliver.yml").status, "fail");
  }

  // The agent API needs a /privacy processor line first: preflight warns once a token or the flag is set.
  {
    const { impl } = fakeFetch(() => ({ status: 200, body: { tables: completeBase() } }));
    const quiet = await runPreflight({ env: fullEnv(), fetchImpl: impl, workflow: wfOk });
    assert.ok(!quiet.items.some((i) => i.id === "agents.privacy"), "no agent warning without tokens");
    const env = { ...fullEnv(), AGENT_TOKEN_CEO: "x".repeat(32) };
    const loud = await runPreflight({ env, fetchImpl: impl, workflow: wfOk });
    const item = loud.items.find((i) => i.id === "agents.privacy");
    assert.equal(item?.status, "warn");
    assert.ok(!JSON.stringify(loud).includes("x".repeat(32)), "token value scrubbed");
  }

  // --only site skips Actions-only variables and engines.
  for (const only of ["site"] as const) {
    const env = fullEnv();
    for (const k of ["OPENAI_API_KEY", "OPENROUTER_API_KEY", "XAI_API_KEY"]) delete env[k];
    const { impl } = fakeFetch(() => ({ status: 200, body: { tables: completeBase() } }));
    const report = await runPreflight({ env, only, fetchImpl: impl, workflow: wfOk });
    assert.ok(!report.items.some((i) => i.id === "env.OPENAI_API_KEY"));
    assert.equal(item(report, "engines.skipped").status, "info");
    assert.equal(report.ok, true);
  }

  // Real process, empty environment: lists everything missing, exits 1, does not crash.
  {
    const run = spawnSync("npx", ["tsx", "scripts/preflight.ts", "--json"], { cwd: ROOT, env: MINIMAL_ENV, encoding: "utf8" });
    assert.equal(run.status, 1, run.stderr);
    const parsed = JSON.parse(run.stdout) as Report;
    assert.equal(parsed.ok, false);
    assert.ok(parsed.items.some((i) => i.id === "env.AIRTABLE_API_KEY" && i.status === "fail"));
    const bad = spawnSync("npx", ["tsx", "scripts/preflight.ts", "--only", "nope"], { cwd: ROOT, env: MINIMAL_ENV, encoding: "utf8" });
    assert.equal(bad.status, 2);
  }

  // The script can only read: no write verbs, no request options other than headers.
  {
    const src = readFileSync(join(ROOT, "scripts/preflight.ts"), "utf8");
    assert.ok(!/\b(POST|PATCH|PUT|DELETE)\b/.test(src), "preflight source must not contain write HTTP verbs");
    assert.ok(!/method\s*:/i.test(src), "preflight source must not set a request method");
    assert.ok(!/\.(post|patch|put|delete)\(/.test(src), "preflight source must not call write helpers");
    for (const m of src.matchAll(/fetchImpl\(([^;]*)\);/g)) assert.ok(!/\bbody\b/.test(m[1]), "fetch calls carry no body");
    assert.ok(!/from "\.\.\/lib\/(airtable|clients|dispatch|clientMail|settings|stripeEvents|refund)"/.test(src), "preflight imports no module that writes");
    const git = [...src.matchAll(/execFileSync\("git", \[([^\]]*)\]/g)].map((m) => m[1]);
    assert.ok(git.every((a) => /^"show"/.test(a)), "git is used only for show");
  }

  // SETUP.md and src/lib/schema.ts agree: every schema field is documented under its table.
  {
    const setup = readFileSync(join(ROOT, "pipeline/research/SETUP.md"), "utf8");
    const section = (name: string) => {
      const start = setup.indexOf(`### \`${name}\``);
      assert.ok(start >= 0, `SETUP.md has a section for ${name}`);
      const next = setup.indexOf("\n### ", start + 5);
      const end = next < 0 ? setup.indexOf("\n## ", start + 5) : next;
      return setup.slice(start, end < 0 ? undefined : end);
    };
    for (const spec of SCHEMA) {
      const text = section(spec.defaultName);
      for (const f of spec.fields) assert.ok(text.includes(`\`${f.name}\``), `SETUP.md ${spec.defaultName} section lists ${f.name}`);
    }
    assert.ok(setup.includes("npm run preflight"), "SETUP.md mentions npm run preflight");
  }

  console.log("preflight tests passed");
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
