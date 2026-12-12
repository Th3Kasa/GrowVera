/**
 * Read-only readiness check. Run it before the first deploy, or after any
 * change to Airtable, site hosting (the Cloudflare Worker) or GitHub settings:
 *
 *   set -a && . ./.env.preflight.local && set +a
 *   (Cloudflare secrets cannot be read back: export the same names into that file
 *   from wherever you keep them; `npx cf workers secrets list` shows names only.)
 *   npm run preflight                 # checklist, exit 0 only if every required item passes
 *   npm run preflight -- --json       # machine output
 *   npm run preflight -- --only site     # skip variables that live only in GitHub Actions
 *
 * What it checks
 *   1. Airtable: tables, fields and field types against src/lib/schema.ts, through
 *      the metadata endpoint (needs the schema.bases:read scope).
 *   2. Environment variables from src/lib/envSpec.ts, by name, in this process only.
 *   3. Answer engines that have a key and a model, against PUBLIC_ENGINES. Fails
 *      unless at least one engine is both, since checks call only those.
 *   4. The delivery workflows on the default branch.
 *   5. Payment safety when PAID_AUDIT_ENABLED is on.
 *
 * It never writes anywhere and never prints a value from the environment. Every
 * network request below is a plain read.
 */
import { resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { execFileSync } from "node:child_process";
import { ACCEPTED_TYPES, SCHEMA, CC3_LEAD_FIELDS, QUALIFY_LEAD_FIELDS, tableName, typeMatches } from "../src/lib/schema";
import { ENV_SPEC, PLACE_LABELS, type EnvPlace, type EnvSpec } from "../src/lib/envSpec";
import { ANSWER_ENGINE_LABELS, publicEngines, type AnswerEngineLabel } from "../src/lib/answerEngines";
import { paidAuditEnabled } from "../src/lib/tiers";
import { senderProblems } from "../src/lib/sender";
import { LEGAL_PARTY_NAME } from "../src/lib/legalParty";

export type EnvMap = Record<string, string | undefined>;

export type Status = "pass" | "fail" | "warn" | "info";

export interface Item {
  section: "airtable" | "env" | "engines" | "workflows" | "payments" | "agents" | "outreach";
  id: string;
  status: Status;
  title: string;
  details?: string[];
  data?: Record<string, unknown>;
}

export interface Report {
  ok: boolean;
  summary: { pass: number; fail: number; warn: number; info: number };
  items: Item[];
}

export type WorkflowLookup = { state: "ok"; text: string } | { state: "missing" } | { state: "unknown"; why: string };

export interface Options {
  env: EnvMap;
  /** "site" skips variables that only live in GitHub Actions, "actions" the reverse. */
  only?: "all" | "site" | "actions";
  fetchImpl?: typeof fetch;
  workflow?: (path: string) => Promise<WorkflowLookup>;
}

const META = "https://api.airtable.com/v0/meta/bases";
const DEFAULT_REPO = "th3kasa/growvera";

const present = (env: EnvMap, name: string) => (env[name] ?? "").trim() !== "";

// ---------------------------------------------------------------- Airtable

interface MetaTable {
  name: string;
  fields: { name: string; type: string }[];
}

async function checkAirtable(o: Required<Pick<Options, "env" | "fetchImpl">>): Promise<Item[]> {
  const { env, fetchImpl } = o;
  const token = (env.AIRTABLE_API_KEY ?? "").trim();
  const baseId = (env.AIRTABLE_BASE_ID ?? "").trim();
  const wanted = SCHEMA.map((t) => `${tableName(t)} (${t.fields.length} field${t.fields.length === 1 ? "" : "s"}${t.required ? "" : ", optional"})`);
  if (!token || !baseId) {
    const missing = [!token && "AIRTABLE_API_KEY", !baseId && "AIRTABLE_BASE_ID"].filter(Boolean).join(" and ");
    return [
      {
        section: "airtable",
        id: "airtable.access",
        status: "fail",
        title: `${missing} not set, so the base schema could not be checked`,
        details: ["Tables the app needs: " + wanted.join(", ")],
      },
    ];
  }

  let res: Response;
  try {
    res = await fetchImpl(`${META}/${encodeURIComponent(baseId)}/tables`, { headers: { Authorization: `Bearer ${token}` } });
  } catch (err) {
    return [{ section: "airtable", id: "airtable.access", status: "fail", title: "Could not reach Airtable", details: [(err as Error).message] }];
  }
  if (!res.ok) {
    const apiMessage = await res
      .json()
      .then((j: { error?: { type?: string; message?: string } | string }) => (typeof j.error === "string" ? j.error : [j.error?.type, j.error?.message].filter(Boolean).join(": ")))
      .catch(() => "");
    const why: Record<number, string> = {
      401: "The token was rejected (wrong, expired or revoked). Create a personal access token at airtable.com/create/tokens.",
      403: "The token cannot read the base schema. Add the scope schema.bases:read to the token and grant it access to this base, then re-run.",
      404: "Airtable found no such base for this token. Check AIRTABLE_BASE_ID and that the token has access to that base.",
      429: "Airtable rate limited the request. Wait a minute and re-run.",
    };
    return [
      {
        section: "airtable",
        id: "airtable.access",
        status: "fail",
        title: `Airtable schema read failed (HTTP ${res.status})`,
        details: [why[res.status] ?? "Unexpected response from the metadata endpoint.", ...(apiMessage ? [`Airtable said: ${apiMessage}`] : [])],
        data: { httpStatus: res.status },
      },
    ];
  }

  const live = ((await res.json()) as { tables?: MetaTable[] }).tables ?? [];
  const items: Item[] = [
    { section: "airtable", id: "airtable.access", status: "pass", title: `Read the base schema (${live.length} tables found)` },
  ];

  for (const spec of SCHEMA) {
    const name = tableName(spec);
    const table = live.find((t) => t.name === name);
    const id = `airtable.table.${name}`;
    if (!table) {
      const near = live.find((t) => t.name.toLowerCase() === name.toLowerCase());
      items.push({
        section: "airtable",
        id,
        status: spec.required ? "fail" : "warn",
        title: `Table ${name} is missing${spec.required ? "" : " (optional)"}`,
        details: [
          `Used for: ${spec.purpose}.`,
          ...(near ? [`A table named "${near.name}" exists; names are case-sensitive.`] : []),
          `Fields to create: ${spec.fields.map((f) => f.name).join(", ")}`,
        ],
        data: { table: name, required: spec.required, missingTable: true, fields: spec.fields.map((f) => f.name) },
      });
      continue;
    }

    const have = new Map(table.fields.map((f) => [f.name, f.type]));
    const missingRequired = spec.fields.filter((f) => f.required && !have.has(f.name));
    const missingOptional = spec.fields.filter((f) => !f.required && !have.has(f.name));
    const mismatches = spec.fields.filter((f) => have.has(f.name) && !typeMatches(f.type, have.get(f.name) as string));
    const details: string[] = [];
    const cc3 = new Set(CC3_LEAD_FIELDS.map((f) => f.name));
    const qual = new Set(QUALIFY_LEAD_FIELDS.map((f) => f.name));
    if (spec.key === "leads") {
      const c = missingRequired.filter((f) => cc3.has(f.name));
      const q = missingRequired.filter((f) => qual.has(f.name));
      const rest = missingRequired.filter((f) => !cc3.has(f.name) && !qual.has(f.name));
      if (rest.length) details.push(`Missing fields: ${rest.map((f) => f.name).join(", ")}`);
      if (c.length) details.push(`Missing CC-3 attribution and consent fields: ${c.map((f) => f.name).join(", ")}`);
      if (q.length) details.push(`Missing free-check qualification fields (single select): ${q.map((f) => f.name).join(", ")}`);
    } else if (missingRequired.length) {
      details.push(`Missing fields: ${missingRequired.map((f) => f.name).join(", ")}`);
    }
    if (missingOptional.length) details.push(`Missing optional fields (${missingOptional[0].note ?? "optional"}): ${missingOptional.map((f) => f.name).join(", ")}`);
    for (const f of mismatches) details.push(`Type mismatch on ${f.name}: is ${have.get(f.name)}, expected ${ACCEPTED_TYPES[f.type].join(" or ")}`);

    const data = {
      table: name,
      missingFields: missingRequired.map((f) => f.name),
      missingOptionalFields: missingOptional.map((f) => f.name),
      typeMismatches: mismatches.map((f) => ({ field: f.name, actual: have.get(f.name), expected: ACCEPTED_TYPES[f.type] })),
    };
    if (missingRequired.length) {
      items.push({ section: "airtable", id, status: spec.required ? "fail" : "warn", title: `Table ${name} lacks ${missingRequired.length} required field${missingRequired.length === 1 ? "" : "s"}`, details, data });
    } else if (mismatches.length || missingOptional.length) {
      items.push({ section: "airtable", id, status: "warn", title: `Table ${name} is usable with notes`, details, data });
    } else {
      items.push({ section: "airtable", id, status: "pass", title: `Table ${name} has all ${spec.fields.length} fields`, data });
    }
  }
  return items;
}

// ------------------------------------------------------------- environment

function inScope(spec: EnvSpec, only: Options["only"]): EnvPlace[] {
  const places = spec.places.filter((p) => p !== "local" && p !== "system");
  if (only === "site") return places.filter((p) => p === "site-runtime" || p === "site-build");
  if (only === "actions") return places.filter((p) => p === "gh-secret" || p === "gh-variable");
  return places;
}

function checkEnv(env: EnvMap, only: Options["only"]): Item[] {
  const items: Item[] = [];
  for (const spec of ENV_SPEC) {
    const places = inScope(spec, only);
    if (places.length === 0) continue;
    const ok = present(env, spec.name);
    items.push({
      section: "env",
      id: `env.${spec.name}`,
      status: ok ? "pass" : spec.required ? "fail" : "info",
      title: `${spec.name}${ok ? " is set" : spec.required ? " is not set (required)" : " is not set (optional)"}`,
      details: [`${places.map((p) => PLACE_LABELS[p]).join(" + ")}: ${spec.note}`],
      data: { name: spec.name, places, required: spec.required, present: ok },
    });
  }
  return items;
}

// ----------------------------------------------------------------- engines

const ENGINE_ENV: Record<AnswerEngineLabel, [string, string]> = {
  [ANSWER_ENGINE_LABELS.chatgpt]: ["OPENAI_API_KEY", "OPENAI_SEARCH_MODEL"],
  [ANSWER_ENGINE_LABELS.grok]: ["XAI_API_KEY", "XAI_SEARCH_MODEL"],
  [ANSWER_ENGINE_LABELS.perplexity]: ["PERPLEXITY_API_KEY", "PERPLEXITY_MODEL"],
  [ANSWER_ENGINE_LABELS.gemini]: ["GEMINI_API_KEY", "GEMINI_MODEL"],
};

function checkEngines(env: EnvMap, only: Options["only"]): Item[] {
  if (only === "site") {
    return [{ section: "engines", id: "engines.skipped", status: "info", title: `Engine keys live in GitHub Actions; skipped with --only ${only}` }];
  }
  const items: Item[] = [];
  const live: AnswerEngineLabel[] = [];
  for (const [label, [keyName, modelName]] of Object.entries(ENGINE_ENV) as [AnswerEngineLabel, [string, string]][]) {
    const hasKey = present(env, keyName);
    const hasModel = present(env, modelName);
    if (hasKey && hasModel) {
      live.push(label);
      items.push({ section: "engines", id: `engines.${label}`, status: "pass", title: `${label}: ${keyName} and ${modelName} are set` });
    } else if (hasKey || hasModel) {
      items.push({ section: "engines", id: `engines.${label}`, status: "warn", title: `${label}: only ${hasKey ? keyName : modelName} is set; the engine needs both ${keyName} and ${modelName}` });
    } else {
      items.push({ section: "engines", id: `engines.${label}`, status: "info", title: `${label}: no key or model set` });
    }
  }
  items.push(
    live.length
      ? { section: "engines", id: "engines.live", status: "pass", title: `${live.length} live engine${live.length === 1 ? "" : "s"}: ${live.join(", ")}` }
      : { section: "engines", id: "engines.live", status: "fail", title: "No answer engine has both a key and a model, so audits run on the simulated engine and are never emailed" },
  );
  const named = publicEngines(env.PUBLIC_ENGINES);
  if (!present(env, "PUBLIC_ENGINES")) {
    items.push({ section: "engines", id: "engines.public", status: "info", title: 'PUBLIC_ENGINES is empty: public copy says "AI assistants" and names no engine' });
  }
  for (const label of named) {
    items.push(
      live.includes(label)
        ? { section: "engines", id: `engines.public.${label}`, status: "pass", title: `PUBLIC_ENGINES names ${label} and it is live` }
        : { section: "engines", id: `engines.public.${label}`, status: "warn", title: `PUBLIC_ENGINES names ${label} but it has no key and model here; public copy would claim an engine the audit cannot call` },
    );
  }
  // Free checks and full audits call only engines that are live AND in PUBLIC_ENGINES (approvedEngines in pipeline/aeo/engines.ts).
  const approved = live.filter((label) => named.includes(label));
  items.push(
    approved.length
      ? { section: "engines", id: "engines.approved", status: "pass", title: `Free checks and audits will use ${approved.length} approved engine${approved.length === 1 ? "" : "s"}: ${approved.join(", ")}` }
      : {
          section: "engines",
          id: "engines.approved",
          status: "fail",
          title: "No engine is both configured (key and model) and listed in PUBLIC_ENGINES, so free checks and audits cannot run until PUBLIC_ENGINES is set",
          details: [`Live: ${live.join(", ") || "none"}. PUBLIC_ENGINES: ${named.join(", ") || "empty"}.`, "Queued audits are held with a note on the lead and one alert to the founder."],
        },
  );
  return items;
}

// --------------------------------------------------------------- workflows

const WORKFLOWS: { path: string; required: boolean; mustContain: string[]; why: string }[] = [
  { path: ".github/workflows/deliver.yml", required: true, mustContain: ["workflow_dispatch", "lead:"], why: "runs queued free checks and paid audits, and emails the reports" },
  { path: ".github/workflows/lead-engine.yml", required: false, mustContain: ["workflow_dispatch"], why: "started by hand or by the agent API (no timer; cold email is frozen)" },
];

export function gitWorkflowLookup(path: string): WorkflowLookup {
  try {
    const text = execFileSync("git", ["show", `origin/main:${path}`], { encoding: "utf8", stdio: ["ignore", "pipe", "pipe"] });
    return { state: "ok", text };
  } catch (err) {
    const msg = String((err as { stderr?: Buffer | string }).stderr ?? "");
    if (/exists on disk, but not in|does not exist in|path .* does not exist/i.test(msg)) return { state: "missing" };
    return { state: "unknown", why: "no origin/main in this checkout" };
  }
}

async function apiWorkflowLookup(path: string, env: EnvMap, fetchImpl: typeof fetch): Promise<WorkflowLookup> {
  const repo = (env.GITHUB_REPO ?? "").trim() || DEFAULT_REPO;
  const headers: Record<string, string> = { Accept: "application/vnd.github.raw+json", "User-Agent": "preflight" };
  if (present(env, "GITHUB_DISPATCH_TOKEN")) headers.Authorization = `Bearer ${env.GITHUB_DISPATCH_TOKEN}`;
  try {
    const res = await fetchImpl(`https://api.github.com/repos/${repo}/contents/${path}`, { headers });
    if (res.status === 404) return { state: "missing" };
    if (!res.ok) return { state: "unknown", why: `GitHub answered HTTP ${res.status}` };
    return { state: "ok", text: await res.text() };
  } catch (err) {
    return { state: "unknown", why: (err as Error).message };
  }
}

async function checkWorkflows(o: Required<Pick<Options, "env" | "fetchImpl">> & Pick<Options, "workflow">): Promise<Item[]> {
  const items: Item[] = [];
  for (const wf of WORKFLOWS) {
    let found: WorkflowLookup = o.workflow ? await o.workflow(wf.path) : gitWorkflowLookup(wf.path);
    if (found.state === "unknown" && !o.workflow) found = await apiWorkflowLookup(wf.path, o.env, o.fetchImpl);
    const id = `workflows.${wf.path}`;
    if (found.state === "ok") {
      const lacking = wf.mustContain.filter((s) => !(found as { text: string }).text.includes(s));
      items.push(
        lacking.length
          ? { section: "workflows", id, status: wf.required ? "fail" : "warn", title: `${wf.path} exists on main but does not contain: ${lacking.join(", ")}` }
          : { section: "workflows", id, status: "pass", title: `${wf.path} is on main (${wf.why})` },
      );
    } else if (found.state === "missing") {
      items.push({ section: "workflows", id, status: wf.required ? "fail" : "warn", title: `${wf.path} is not on the default branch`, details: [`Needed: ${wf.why}. The site dispatches it on the default branch (main) only.`] });
    } else {
      items.push({ section: "workflows", id, status: wf.required ? "fail" : "warn", title: `${wf.path} could not be verified`, details: [found.why, "Run `git fetch origin main` and re-run."] });
    }
  }
  return items;
}

// ---------------------------------------------------------------- payments

function checkPayments(env: EnvMap, only: Options["only"]): Item[] {
  if (!paidAuditEnabled(env.PAID_AUDIT_ENABLED)) {
    return [{ section: "payments", id: "payments.gate", status: "info", title: "PAID_AUDIT_ENABLED is off: the Full Audit is not for sale" }];
  }
  const needs = [
    ["STRIPE_WEBHOOK_SECRET", "paid orders would not be recorded: the webhook answers 503"],
    ["NOTIFY_TO", "the founder would get no alert for paid or unmatched payments"],
    ["STRIPE_SECRET_KEY", "checkout and refunds would not work"],
  ].filter(([name]) => !present(env, name) && !(only === "actions" && name !== "NOTIFY_TO"));
  if (needs.length === 0) return [{ section: "payments", id: "payments.gate", status: "pass", title: "PAID_AUDIT_ENABLED is on and the Stripe and alert settings are present" }];
  return needs.map(([name, why]) => ({ section: "payments" as const, id: `payments.${name}`, status: "warn" as const, title: `PAID_AUDIT_ENABLED is on but ${name} is not set: ${why}` }));
}

/** Automatic outreach on: every email needs the sender's phone; the postal address is optional (secrets, never in the repo). */
function checkSender(env: EnvMap): Item[] {
  const mode = (env.LEADGEN_AUTOSEND ?? "").trim().toLowerCase();
  if (mode !== "batch" && mode !== "auto") return [];
  const problems = senderProblems({ legalName: LEGAL_PARTY_NAME, phone: (env.SENDER_PHONE ?? "").trim(), postalAddress: (env.SENDER_POSTAL_ADDRESS ?? "").trim() });
  if (!problems.length) return [{ section: "outreach", id: "outreach.sender", status: "pass", title: (env.SENDER_POSTAL_ADDRESS ?? "").trim() ? "Sender phone and postal address are set (values not shown)" : "Sender phone is set (values not shown); no postal address, which is optional" }];
  return [{ section: "outreach", id: "outreach.sender", status: "fail", title: `LEADGEN_AUTOSEND is ${mode} but the sender block is incomplete: nothing will be sent`, details: problems }];
}

/** The agent API sends client data to an outside agent platform: /privacy must name it first. */
function checkAgents(env: EnvMap): Item[] {
  const tokens = Object.keys(env).filter((k) => k.startsWith("AGENT_TOKEN_") && present(env, k));
  const flag = (env.AGENTS_ENABLED ?? "").trim().toLowerCase();
  if (tokens.length === 0 && (flag === "" || flag === "false")) return [];
  return [{ section: "agents", id: "agents.privacy", status: "warn", title: "The agent API is configured (AGENTS_ENABLED or AGENT_TOKEN_* set): add the agent platform to /privacy section 5 as a processor before it runs", details: tokens }];
}

// --------------------------------------------------------------------- run

export function scrub(text: string, env: EnvMap): string {
  let out = text;
  for (const [k, v] of Object.entries(env)) {
    if (v && v.length >= 6 && /KEY|TOKEN|SECRET|PASS|BASE_ID|WEBHOOK|URL|TO$|FROM$/i.test(k)) out = out.split(v).join("***");
  }
  return out;
}

export async function runPreflight(opts: Options): Promise<Report> {
  const env = opts.env;
  const fetchImpl = opts.fetchImpl ?? fetch;
  const only = opts.only ?? "all";
  const items: Item[] = [];
  if (only !== "actions" || present(env, "AIRTABLE_API_KEY")) items.push(...(await checkAirtable({ env, fetchImpl })));
  items.push(...checkEnv(env, only));
  items.push(...checkEngines(env, only));
  items.push(...(await checkWorkflows({ env, fetchImpl, workflow: opts.workflow })));
  items.push(...checkPayments(env, only));
  items.push(...checkAgents(env));
  items.push(...checkSender(env));

  const clean = JSON.parse(scrub(JSON.stringify(items), env)) as Item[];
  const summary = { pass: 0, fail: 0, warn: 0, info: 0 };
  for (const i of clean) summary[i.status]++;
  return { ok: summary.fail === 0, summary, items: clean };
}

// ------------------------------------------------------------------ render

const MARK: Record<Status, string> = { pass: "✓", fail: "✗", warn: "!", info: "-" };
const SECTION_TITLES: Record<Item["section"], string> = {
  airtable: "Airtable schema",
  env: "Environment variables (names only; this process)",
  engines: "Answer engines",
  workflows: "Workflows on the default branch",
  payments: "Payment safety",
  agents: "Agent API",
  outreach: "Automatic outreach",
};

export function render(report: Report): string {
  const lines: string[] = [];
  for (const section of Object.keys(SECTION_TITLES) as Item["section"][]) {
    const items = report.items.filter((i) => i.section === section);
    if (items.length === 0) continue;
    lines.push("", SECTION_TITLES[section]);
    if (section === "env") {
      const groups = new Map<EnvPlace, Item[]>();
      for (const i of items) for (const p of (i.data?.places as EnvPlace[]) ?? []) groups.set(p, [...(groups.get(p) ?? []), i]);
      for (const place of ["site-runtime", "site-build", "gh-secret", "gh-variable"] as EnvPlace[]) {
        const g = groups.get(place);
        if (!g) continue;
        lines.push(`  ${PLACE_LABELS[place]}`);
        for (const i of g.filter((x) => x.status !== "info")) lines.push(`    ${MARK[i.status]} ${i.data?.name}${i.status === "fail" ? "  (required, not set)" : ""}`);
        const unset = g.filter((x) => x.status === "info").map((x) => x.data?.name as string);
        if (unset.length) lines.push(`    - optional, not set: ${unset.join(", ")}`);
      }
      continue;
    }
    for (const i of items) {
      lines.push(`  ${MARK[i.status]} ${i.title}`);
      for (const d of i.details ?? []) lines.push(`      ${d}`);
    }
  }
  const s = report.summary;
  lines.push("", `Summary: ${s.pass} passed, ${s.fail} failed, ${s.warn} warnings.`);
  lines.push(report.ok ? "READY: every required item passed." : "NOT READY: fix the items marked ✗ above.");
  return lines.join("\n");
}

async function main() {
  const argv = process.argv.slice(2);
  const onlyIdx = argv.indexOf("--only");
  const onlyArg = onlyIdx >= 0 ? argv[onlyIdx + 1] : "all";
  if (!["all", "site", "actions"].includes(onlyArg)) {
    console.error("--only takes site, actions or all");
    process.exit(2);
  }
  const report = await runPreflight({ env: process.env, only: onlyArg as Options["only"] });
  console.log(argv.includes("--json") ? JSON.stringify(report, null, 2) : render(report).replace(/^\n/, ""));
  process.exit(report.ok ? 0 : 1);
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  main().catch((err) => {
    console.error("preflight crashed:", (err as Error).message);
    process.exit(2);
  });
}
