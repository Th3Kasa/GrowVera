/**
 * Offline regression: an agent tool call REJECTED for holding a homeowner phone number or email must leave that
 * number or email in no log, no AgentLog row, no other D1 row and no console or stdout/stderr output.
 *
 * D1 is an in-memory SQLite database (node:sqlite, Node 22+) running the committed migrations. Every sink is watched:
 * console.*, process.stdout/stderr writes, fetch (any call fails the test), and a dump of EVERY D1 table.
 * Needles are made-up test values (Australian fictional-range style), never real people.
 *
 *   npm run agentleak:test
 */
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { createRequire } from "node:module";
import { MIGRATION } from "./d1-schema";

Object.assign(process.env, { CRM_BACKEND: "d1", ZOHO_SMTP_PASS: "fake", NOTIFY_TO: "founder@example.test", AGENT_TOKEN_CEO: "x".repeat(30), AGENT_TOKEN_DELIVERY: "y".repeat(30) });

const captured: string[] = [];
const net: string[] = [];
globalThis.fetch = (async (input: RequestInfo | URL) => {
  net.push(String(input));
  throw new Error(`unexpected network call in leak test: ${String(input)}`);
}) as typeof fetch;

const render = (a: unknown[]) => a.map((x) => (typeof x === "string" ? x : x instanceof Error ? `${x.message}\n${x.stack ?? ""}` : JSON.stringify(x) ?? String(x))).join(" ");
for (const m of ["log", "info", "warn", "error", "debug", "trace"] as const) {
  console[m] = (...a: unknown[]) => void captured.push(render(a));
}
const realOut = process.stdout.write.bind(process.stdout);
const realErr = process.stderr.write.bind(process.stderr);
process.stdout.write = ((chunk: unknown) => (captured.push(String(chunk)), true)) as typeof process.stdout.write;
process.stderr.write = ((chunk: unknown) => (captured.push(String(chunk)), true)) as typeof process.stderr.write;
const say = (s: string) => realOut(`${s}\n`);

const { setD1ForTests } = await import("../src/lib/d1");
const { runTool } = await import("../src/lib/agentTools");

type Raw = { exec(s: string): void; prepare(s: string): { all(...p: unknown[]): unknown[]; run(...p: unknown[]): unknown } };
const { DatabaseSync } = createRequire(import.meta.url)("node:sqlite") as { DatabaseSync: new (p: string) => Raw };
type Stmt = { bind(...v: unknown[]): Stmt; all<T>(): Promise<{ results: T[] }>; run(): Promise<unknown>; exec(): unknown };

const raw = new DatabaseSync(":memory:");
raw.exec(readFileSync(MIGRATION, "utf8"));
const norm = (v: unknown) => (typeof v === "boolean" ? (v ? 1 : 0) : v);
const stmt = (q: string, p: unknown[] = []): Stmt => ({
  bind: (...v) => stmt(q, v),
  async all<T>() {
    return { results: raw.prepare(q).all(...p.map(norm)) as T[] };
  },
  async run() {
    return raw.prepare(q).run(...p.map(norm));
  },
  exec: () => raw.prepare(q).run(...p.map(norm)),
});
setD1ForTests({
  prepare: (q: string) => stmt(q),
  async batch(s: Stmt[]) {
    raw.exec("BEGIN");
    try {
      const out = s.map((x) => x.exec());
      raw.exec("COMMIT");
      return out;
    } catch (e) {
      raw.exec("ROLLBACK");
      throw e;
    }
  },
} as never);

// Made-up values that cannot occur in ids, timestamps or prices.
const PHONE_SPACED = "0498 765 432";
const PHONE_INTL = "+61 498 765 433";
const EMAIL = "homeowner.leak.probe@example.test";
const NEEDLES = [PHONE_SPACED, PHONE_INTL, EMAIL];
const DIGITS = ["0498765432", "61498765433"];

const created = await runTool("clients.create", "ceo", { business: "Leak Probe Pty", trade: "solar" });
assert.equal(created.status, 200, "set-up client");
const clientId = (created.body as { id: string }).id;
const eng = await runTool("clients.engage", "ceo", { clientId, service: "setup" });
assert.equal(eng.status, 200, "set-up engagement");
const engagementId = (eng.body as { engagementId: string }).engagementId;

// A Founding Offer client, so founding.* tools can reach their validators (a tool outside clients.*: it proves the
// "any rejected call is scrubbed" rule on its own, not only the clients.* rule).
const founding = await runTool("founding.create", "ceo", { business: "Founding Probe Pty", trade: "solar", areas: ["Parramatta"] });
assert.equal(founding.status, 200, `set-up founding client: ${JSON.stringify(founding.body)}`);
const foundingId = (founding.body as { id: string }).id;

// Every free-text path a bot can reach, each carrying a homeowner contact. All must be rejected (expected status first).
const rejected: [number, string, "ceo" | "delivery", Record<string, unknown>][] = [
  [400, "clients.note", "delivery", { clientId, type: "call", summary: `Ring the homeowner on ${PHONE_SPACED}` }],
  [400, "clients.note", "delivery", { clientId, type: "email", summary: `Homeowner is ${EMAIL}` }],
  [400, "clients.stage", "delivery", { engagementId, stage: "R2", note: `call ${PHONE_INTL}` }],
  [400, "clients.stage", "delivery", { engagementId, stage: "R2", blocker: `waiting on ${EMAIL}` }],
  [400, "clients.stage", "delivery", { engagementId, stage: "R2", evidenceUrl: `https://example.test/?e=${EMAIL}` }],
  [400, "clients.status", "delivery", { clientId, status: "onboarding", note: `paid, phone ${PHONE_SPACED}` }],
  [400, "clients.status", "delivery", { clientId, status: "onboarding", nextAction: `Call ${PHONE_INTL}` }],
  [400, "clients.create", "ceo", { business: "Second Probe Pty", trade: "solar", notes: `homeowner ${EMAIL} ${PHONE_SPACED}` }],
  [400, "clients.engage", "ceo", { clientId, service: "ads", notes: `homeowner ${PHONE_INTL}` }],
  [400, "founding.stage_update", "delivery", { clientId: foundingId, stage: "F1", note: `homeowner ${PHONE_SPACED}` }],
  [400, "founding.stage_update", "delivery", { clientId: foundingId, stage: "F1", blocker: `email ${EMAIL}` }],
  [404, "founding.stage_update", "delivery", { clientId: "no-such-client", stage: "F1", note: `homeowner ${PHONE_INTL} ${EMAIL}` }],
];

let rejectedCount = 0;
for (const [want, tool, role, args] of rejected) {
  const res = await runTool(tool, role, args);
  assert.equal(res.status, want, `${tool} must reject with ${want}: ${JSON.stringify(res)}`);
  rejectedCount++;
  // The error sent back to the bot must not echo the value either.
  const echoed = JSON.stringify(res.body);
  for (const n of NEEDLES) assert.ok(!echoed.includes(n), `${tool} response body echoes ${n}`);
}
assert.equal(rejectedCount, rejected.length);

// Sink 1: console and stdout/stderr. Sink 2: network. Sink 3: every row of every D1 table.
const tables = (raw.prepare("SELECT name FROM sqlite_master WHERE type='table' AND name NOT LIKE 'sqlite_%'").all() as { name: string }[]).map((t) => t.name);
const dump = tables.map((t) => `${t}: ${JSON.stringify(raw.prepare(`SELECT * FROM "${t}"`).all())}`);
const sinks: Record<string, string> = { "console/stdout/stderr": captured.join("\n"), "D1 (all tables)": dump.join("\n") };
assert.deepEqual(net, [], "no network call");

for (const [sink, text] of Object.entries(sinks)) {
  const squeezed = text.replace(/[\s()-]/g, "");
  for (const n of NEEDLES) assert.ok(!text.includes(n), `LEAK: ${n} found in ${sink}`);
  for (const d of DIGITS) assert.ok(!squeezed.includes(d), `LEAK: digits ${d} found in ${sink}`);
}

// Non-vacuous: the audit trail still records each rejected call, with the value swapped for a placeholder.
const rows = raw.prepare(`SELECT "Tool","Status","Ok","Args","Result" FROM "AgentLog" WHERE "Status" >= 300`).all() as { Tool: string; Status: number; Ok: number; Args: string; Result: string }[];
assert.equal(rows.length, rejected.length, "every rejected call is still audited");
assert.ok(rows.every((r) => r.Ok === 0));
assert.ok(rows.some((r) => r.Tool.startsWith("founding.")), "a non-clients tool was audited too");
assert.ok(rows.some((r) => /\[phone\]|\[email\]/.test(r.Args)), "args carry the placeholder, proving the log path ran");
assert.ok(tables.includes("AgentLog") && tables.includes("ClientActivity") && tables.includes("Clients"), "dump covered the CRM tables");

// The watcher itself works: a canary written to each sink is seen.
console.log("canary-console");
process.stderr.write("canary-stderr\n");
assert.ok(captured.join("\n").includes("canary-console") && captured.join("\n").includes("canary-stderr"), "capture is live");

say(`agent leak test passed (${rejectedCount} rejected calls, ${tables.length} D1 tables and console/stdout/stderr/network checked)`);
