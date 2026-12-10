/**
 * Offline tests for pipeline/airtableProbe.ts. No network: every case uses a
 * fake fetch. Run with:
 *   npx tsx -e "import('./pipeline/tests/airtableProbe.ts').then(m=>m.run())"
 */
import assert from "node:assert/strict";
import { probeAirtable, probeMessage, type ProbeResult } from "../airtableProbe";

const KEYS = ["AIRTABLE_API_KEY", "AIRTABLE_BASE_ID", "AIRTABLE_SETTINGS_TABLE"] as const;
const FAKE_KEY = "patFAKEKEY.test-only";

type Call = { url: string; auth: string | undefined };

/** A fake fetch that answers with a fixed status and body, and records calls. */
function fakeFetch(status: number, body = "", calls: Call[] = []): typeof fetch {
  return (async (input: unknown, init?: RequestInit) => {
    const headers = (init?.headers ?? {}) as Record<string, string>;
    calls.push({ url: String(input), auth: headers.Authorization });
    return new Response(body, { status });
  }) as unknown as typeof fetch;
}

function throwingFetch(): typeof fetch {
  return (async () => {
    throw new TypeError("fetch failed: ECONNRESET");
  }) as unknown as typeof fetch;
}

async function withEnv<T>(env: Record<string, string | undefined>, fn: () => Promise<T>): Promise<T> {
  const saved: Record<string, string | undefined> = {};
  for (const k of KEYS) saved[k] = process.env[k];
  try {
    for (const k of KEYS) delete process.env[k];
    for (const [k, v] of Object.entries(env)) if (v !== undefined) process.env[k] = v;
    return await fn();
  } finally {
    for (const k of KEYS) {
      if (saved[k] === undefined) delete process.env[k];
      else process.env[k] = saved[k];
    }
  }
}

const GOOD_ENV = { AIRTABLE_API_KEY: FAKE_KEY, AIRTABLE_BASE_ID: "appTESTBASE" };

function assertFailure(r: ProbeResult, kind: string, status?: number): void {
  assert.equal(r.ok, false, `expected failure ${kind}`);
  if (r.ok) return;
  assert.equal(r.kind, kind);
  if (status !== undefined) assert.equal(r.status, status);
  assert.ok(!r.message.includes(FAKE_KEY), "message must never contain the API key");
}

export async function run(): Promise<void> {
  // 200: one GET to the Settings table, with the bearer key, and ok.
  await withEnv({ ...GOOD_ENV }, async () => {
    const calls: Call[] = [];
    const r = await probeAirtable(fakeFetch(200, "{}", calls));
    assert.deepEqual(r, { ok: true });
    assert.equal(calls.length, 1, "exactly one call");
    assert.equal(calls[0].url, "https://api.airtable.com/v0/appTESTBASE/Settings?maxRecords=1&pageSize=1");
    assert.equal(calls[0].auth, `Bearer ${FAKE_KEY}`);
  });

  // Settings table name is encoded in the URL.
  await withEnv({ ...GOOD_ENV, AIRTABLE_SETTINGS_TABLE: "App Settings" }, async () => {
    const calls: Call[] = [];
    await probeAirtable(fakeFetch(200, "{}", calls));
    assert.equal(calls[0].url, "https://api.airtable.com/v0/appTESTBASE/App%20Settings?maxRecords=1&pageSize=1");
  });

  await withEnv({ ...GOOD_ENV }, async () => {
    assertFailure(await probeAirtable(fakeFetch(401, '{"error":"AUTHENTICATION_REQUIRED"}')), "unauthorized", 401);
    assertFailure(await probeAirtable(fakeFetch(403, '{"error":"FORBIDDEN"}')), "forbidden", 403);
    assertFailure(await probeAirtable(fakeFetch(404, '{"error":"NOT_FOUND"}')), "not_found", 404);
    assertFailure(await probeAirtable(fakeFetch(500, "boom")), "other", 500);

    // 403 with the billing-limit body is the monthly cap, not a scope problem.
    const cap = await probeAirtable(
      fakeFetch(403, '{"error":{"type":"PUBLIC_API_BILLING_LIMIT_EXCEEDED","message":"over limit"}}'),
    );
    assertFailure(cap, "rate_or_cap", 403);
    if (!cap.ok) assert.match(cap.message, /monthly API call allowance \(Free plan: 1,000 calls a month\)/);

    // 429 is rate or cap, and the body is included.
    const limited = await probeAirtable(fakeFetch(429, "Too many requests, slow down"));
    assertFailure(limited, "rate_or_cap", 429);
    if (!limited.ok) assert.match(limited.message, /Too many requests, slow down/);

    // A fetch that throws is a network failure, not a crash.
    const net = await probeAirtable(throwingFetch());
    assertFailure(net, "network");
    if (!net.ok) assert.match(net.message, /ECONNRESET/);
  });

  // Missing keys: no call is made.
  await withEnv({}, async () => {
    let called = false;
    const r = await probeAirtable((async () => {
      called = true;
      return new Response("", { status: 200 });
    }) as unknown as typeof fetch);
    assertFailure(r, "missing_keys");
    assert.equal(called, false, "no request without keys");
  });
  await withEnv({ AIRTABLE_API_KEY: FAKE_KEY }, async () => {
    assertFailure(await probeAirtable(fakeFetch(200)), "missing_keys");
  });
  await withEnv({ AIRTABLE_BASE_ID: "appTESTBASE" }, async () => {
    assertFailure(await probeAirtable(fakeFetch(200)), "missing_keys");
  });

  // probeMessage: failure text ends with the owner checklist; success is one line.
  await withEnv({ ...GOOD_ENV }, async () => {
    const msg = probeMessage(await probeAirtable(fakeFetch(429, "slow")));
    assert.ok(msg.includes("Airtable probe failed (rate_or_cap, HTTP 429)"));
    const lines = msg.trimEnd().split("\n");
    assert.equal(lines[lines.length - 1].startsWith("3. Fix, then GitHub"), true, "ends with checklist step 3");
    assert.ok(lines.some((l) => l.startsWith("1. Airtable → workspace → Billing")));
    assert.ok(lines.some((l) => l.startsWith("2. Airtable → Builder hub → Personal access tokens")));
    assert.ok(!msg.includes(FAKE_KEY));
    assert.equal(probeMessage({ ok: true }), "Airtable probe: ok");
  });

  console.log("airtable probe tests: ok");
}

if (/(?:^|[\\/])airtableProbe\.ts$/.test(process.argv[1] ?? "") && /[\\/]tests[\\/]/.test(process.argv[1] ?? "")) {
  run().catch((err) => {
    console.error(err);
    process.exitCode = 1;
  });
}
