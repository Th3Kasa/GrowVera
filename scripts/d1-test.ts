/**
 * Offline regression for the D1 CRM backend (docs/hosting/d1-plan.md).
 *
 * D1 is stood in for by an in-memory SQLite database (node:sqlite, Node 22+)
 * running the committed migration. SMTP is a fake transport; any network call
 * fails the test. Covers: the migration matches src/lib/schema.ts, the Airtable
 * formulas are unchanged, every filter on D1, and the three writes that must
 * never be lost (lead form, unsubscribe, Stripe webhook), including a D1 outage.
 *
 *   npm run d1:test
 */
import assert from "node:assert/strict";
import { mkdtempSync, readdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { createRequire } from "node:module";
import { tmpdir } from "node:os";
import { join } from "node:path";
import nodemailer from "nodemailer";
import Stripe from "stripe";
import { NextRequest } from "next/server";
import { MIGRATION } from "./d1-schema";

// node:sqlite (Node 22+); @types/node 20 has no types for it.
interface SqliteStmt { all(...p: unknown[]): unknown[]; get(...p: unknown[]): unknown; run(...p: unknown[]): unknown }
const { DatabaseSync } = createRequire(import.meta.url)("node:sqlite") as { DatabaseSync: new (path: string) => { exec(sql: string): void; prepare(sql: string): SqliteStmt } };

Object.assign(process.env, {
  CRM_BACKEND: "d1",
  ZOHO_SMTP_PASS: "fake",
  NOTIFY_TO: "founder@example.test",
  UNSUBSCRIBE_SECRET: "d1-test-secret",
  STRIPE_WEBHOOK_SECRET: "whsec_d1_test",
});
delete process.env.AIRTABLE_API_KEY;
delete process.env.AIRTABLE_BASE_ID;

const mails: { to: string; subject: string; text: string }[] = [];
(nodemailer as unknown as { createTransport: unknown }).createTransport = () => ({
  sendMail: async (m: { to: string; subject: string; text: string }) => {
    mails.push(m);
    return { messageId: "fake" };
  },
});
globalThis.fetch = (async (input: RequestInfo | URL) => {
  throw new Error(`unexpected network call in d1 test: ${String(input)}`);
}) as typeof fetch;

import type { D1Like, D1Stmt } from "../src/lib/d1";

/** A D1-shaped wrapper over node:sqlite. `broken` makes every query throw, like an outage. */
function sqliteD1(sql = readFileSync(MIGRATION, "utf8")) {
  const raw = new DatabaseSync(":memory:");
  raw.exec(sql);
  const state = { broken: false };
  const norm = (v: unknown) => (typeof v === "boolean" ? (v ? 1 : 0) : v);
  const stmt = (q: string, params: unknown[] = []): D1Stmt & { exec: () => unknown } => ({
    bind: (...values: unknown[]) => stmt(q, values),
    async all<T>() {
      if (state.broken) throw new Error("D1_ERROR: simulated outage");
      return { results: raw.prepare(q).all(...params.map(norm)) as T[] };
    },
    async run() {
      if (state.broken) throw new Error("D1_ERROR: simulated outage");
      return raw.prepare(q).run(...params.map(norm));
    },
    exec: () => raw.prepare(q).run(...params.map(norm)),
  });
  const db: D1Like = {
    prepare: (q) => stmt(q),
    async batch(statements) {
      if (state.broken) throw new Error("D1_ERROR: simulated outage");
      raw.exec("BEGIN");
      try {
        const out = statements.map((s) => (s as ReturnType<typeof stmt>).exec());
        raw.exec("COMMIT");
        return out;
      } catch (err) {
        raw.exec("ROLLBACK");
        throw err;
      }
    },
  };
  return { db, raw, state };
}

async function main() {
  const { schemaSql, setD1ForTests, restD1 } = await import("../src/lib/d1");
  const store = await import("../src/lib/store");
  const { toFormula, eq, eqCi, oneOf, isEmpty, notEmpty, withinHours } = await import("../src/lib/storeWhere");

  // ===== 1. the committed migration is exactly src/lib/schema.ts
  assert.equal(readFileSync(MIGRATION, "utf8"), schemaSql(), "migrations/0001_crm.sql is stale: run `npm run d1:schema`");
  console.log("✓ migration matches src/lib/schema.ts");

  // ===== 2. Airtable formulas are unchanged by the store (what the code sent before)
  const pins: [string | undefined, string | undefined][] = [
    [toFormula([eq("LeadId", "L-1'x")])!, `{LeadId} = 'L-1\\'x'`],
    [toFormula([eqCi("Email", " Sam@Example.TEST ")])!, `LOWER({Email}) = 'sam@example.test'`],
    [toFormula([eqCi("To", "a@b.c"), withinHours("SentAt", 24, "after")])!, `AND(LOWER({To}) = 'a@b.c', IS_AFTER({SentAt}, DATEADD(NOW(), -1, 'days')))`],
    [toFormula([eq("Role", "ceo"), eq("Tool", "x"), eq("Ok", 1), withinHours("At", 24)])!, `AND({Role} = 'ceo', {Tool} = 'x', {Ok} = 1, DATETIME_DIFF(NOW(), DATETIME_PARSE({At}), 'hours') < 24)`],
    [toFormula([oneOf("Status", ["a", "b"])])!, `OR({Status} = 'a',{Status} = 'b')`],
    [toFormula([notEmpty("AuditAt"), withinHours("AuditAt", 24)])!, `AND({AuditAt} != '', DATETIME_DIFF(NOW(), DATETIME_PARSE({AuditAt}), 'hours') < 24)`],
    [toFormula([eq("Status", "ready"), notEmpty("Phone"), isEmpty("Email")])!, `AND({Status} = 'ready', {Phone} != '', {Email} = '')`],
    [toFormula([]), undefined],
  ];
  for (const [got, want] of pins) assert.equal(got, want);
  console.log("✓ Airtable formulas unchanged");

  // ===== 3. the store on D1: writes, reads, every filter, unknown fields
  {
    const { db, raw } = sqliteD1();
    setD1ForTests(db);
    assert.equal(store.backend(), "d1");
    assert.equal(store.isConfigured(), true);
    assert.equal(store.TABLES.leads(), "Leads");

    const old = new Date(Date.now() - 48 * 3600_000).toISOString();
    const created = await store.createRecords<Record<string, unknown>>(store.TABLES.leads(), [
      { LeadId: "L-1", Email: "Sam@Example.test", Status: "ready", Phone: "0400", ConsentMarketing: true, AuditAt: new Date().toISOString(), AuditCostUsd: 1.5, Score: 3 },
      { LeadId: "L-2", Email: "pat@example.test", Status: "ready", Phone: "", ConsentMarketing: false, AuditAt: old, Score: 9, NotInSchema: "kept", Nested: { a: 1 } },
      { LeadId: "L-3", Status: "won" },
    ]);
    assert.equal(created.length, 3);
    assert.match(created[0].id, /^rec[A-Za-z0-9]{14}$/);

    const byId = await store.listRecords(store.TABLES.leads(), { where: [eq("LeadId", "L-2")] });
    assert.equal(byId.length, 1);
    assert.deepEqual(byId[0].fields, { LeadId: "L-2", Email: "pat@example.test", Status: "ready", AuditAt: old, Score: 9, NotInSchema: "kept", Nested: { a: 1 } }, "empty values and unticked boxes left out; unknown fields kept");

    assert.equal((await store.listRecords("Leads", { where: [eqCi("Email", "SAM@example.TEST ")] }))[0].fields.LeadId, "L-1");
    assert.equal((await store.listRecords("Leads", { where: [eqCi("Email", "sam@example.test")] }))[0].fields.ConsentMarketing, true);
    assert.deepEqual((await store.listRecords("Leads", { where: [oneOf("Status", ["won", "lost"])] })).map((r) => r.fields.LeadId), ["L-3"]);
    assert.deepEqual((await store.listRecords("Leads", { where: [eq("Status", "ready"), notEmpty("Phone")] })).map((r) => r.fields.LeadId), ["L-1"]);
    assert.deepEqual((await store.listRecords("Leads", { where: [isEmpty("Email")] })).map((r) => r.fields.LeadId), ["L-3"]);
    assert.deepEqual((await store.listRecords("Leads", { where: [notEmpty("AuditAt"), withinHours("AuditAt", 24)] })).map((r) => r.fields.LeadId), ["L-1"]);
    assert.deepEqual((await store.listRecords("Leads", { where: [eq("NotInSchema", "kept")] })).map((r) => r.fields.LeadId), ["L-2"], "filter on an extra field");
    assert.deepEqual((await store.listRecords("Leads", { sort: [{ field: "Score", direction: "desc" }], maxRecords: 2, fields: ["LeadId"] })).map((r) => r.fields), [{ LeadId: "L-2" }, { LeadId: "L-1" }]);
    assert.deepEqual((await store.listRecords("Leads", { where: [oneOf("Status", [])] })), []);
    assert.equal((await store.listRecords("Leads", { where: [eq("LeadId", "x' OR 1=1 --")] })).length, 0, "values are bound, not spliced");

    assert.equal(await store.updateRecords<Record<string, unknown>>("Leads", [{ id: created[1].id, fields: { Status: "won", ConsentMarketing: true, NotInSchema: "changed", Another: 2 } }]), true);
    const after = (await store.listRecords("Leads", { where: [eq("LeadId", "L-2")] }))[0].fields;
    assert.deepEqual([after.Status, after.ConsentMarketing, after.NotInSchema, after.Another, after.Nested], ["won", true, "changed", 2, { a: 1 }]);
    assert.equal((raw.prepare(`SELECT count(*) n FROM "Leads"`).get() as { n: number }).n, 3);
    console.log("✓ store on D1: create, read, filters, sort, unknown fields, update");
  }

  // ===== 4. the writes that must never be lost
  const { createUnsubscribeToken } = await import("../src/lib/unsubscribe");
  const { POST: unsubscribe } = await import("../src/app/api/unsubscribe/route");
  const { POST: lead } = await import("../src/app/api/lead/route");
  const { POST: webhook } = await import("../src/app/api/stripe-webhook/route");
  const { isSuppressed } = await import("../src/lib/clientMail");
  const oneClick = (t: string) =>
    unsubscribe(new NextRequest(`https://www.growvera.com.au/api/unsubscribe?t=${encodeURIComponent(t)}`, { method: "POST", body: "List-Unsubscribe=One-Click", headers: { "content-type": "application/x-www-form-urlencoded" } }));
  const leadBody = (email: string) => ({ name: "Sam Owner", business: "Cronulla Rapid Solar", trade: "solar installer", suburb: "Cronulla NSW", email, consentVersion: "consent-v3", consentMarketing: false });
  const postLead = (email: string) => lead(new NextRequest("https://www.growvera.com.au/api/lead", { method: "POST", body: JSON.stringify(leadBody(email)), headers: { "content-type": "application/json" } }));
  const signed = (id: string) => {
    const payload = JSON.stringify({ id, object: "event", type: "growvera.check", data: { object: { id: "obj_1" } } });
    return new NextRequest("https://www.growvera.com.au/api/stripe-webhook", { method: "POST", body: payload, headers: { "stripe-signature": Stripe.webhooks.generateTestHeaderString({ payload, secret: "whsec_d1_test" }), "content-type": "application/json" } });
  };

  {
    const { db, raw } = sqliteD1();
    setD1ForTests(db);
    mails.length = 0;

    // Lead form → one Leads row with consent-v3, one founder alert.
    const r = await postLead("owner@example.test");
    assert.equal(r.status, 200, await r.clone().text());
    const rows = raw.prepare(`SELECT "Email", "Status", "ConsentText", "ConsentMarketing" FROM "Leads"`).all() as Record<string, unknown>[];
    assert.equal(rows.length, 1);
    assert.deepEqual([rows[0].Email, rows[0].Status, rows[0].ConsentText, rows[0].ConsentMarketing], ["owner@example.test", "mini_requested", "consent-v3", 0]);
    assert.ok(mails.some((m) => m.to === "founder@example.test"), "founder alert sent");

    // Unsubscribe → one Suppression row; a replay adds nothing.
    const token = createUnsubscribeToken("Leaver@Example.test");
    assert.equal((await oneClick(token)).status, 200);
    assert.equal((await oneClick(token)).status, 200);
    assert.equal((raw.prepare(`SELECT count(*) n FROM "Suppression"`).get() as { n: number }).n, 1);
    assert.equal(await isSuppressed("leaver@example.test"), true);

    // Stripe webhook → event recorded; a replay is a duplicate.
    assert.equal((await webhook(signed("evt_d1_1"))).status, 200);
    const replay = await webhook(signed("evt_d1_1"));
    assert.deepEqual(await replay.json(), { received: true, duplicate: true });
    assert.equal((raw.prepare(`SELECT count(*) n FROM "StripeEvents"`).get() as { n: number }).n, 1);
    console.log("✓ lead form, unsubscribe and Stripe webhook write to D1 (replays add nothing)");
  }

  {
    // D1 outage: nothing throws, and each path falls back as it does on Airtable.
    const { db, state } = sqliteD1();
    setD1ForTests(db);
    state.broken = true;
    mails.length = 0;

    const r = await postLead("outage@example.test");
    assert.equal(r.status, 502);
    assert.ok(mails.some((m) => m.subject.includes("Lead NOT stored") && m.text.includes("outage@example.test")), "founder gets the full lead by email");

    mails.length = 0;
    const u = await oneClick(createUnsubscribeToken("gone@example.test"));
    assert.equal(u.status, 200, "unsubscribe still accepted: the founder is asked to add it by hand");
    const uText = await u.text();
    assert.ok(!/You are unsubscribed/i.test(uText) && /within 2 business days/.test(uText), `one-click does not claim it is done when only the founder was alerted: ${uText}`);
    {
      // The confirmation form: no receipt, a neutral page instead.
      const { POST: unsubscribePost } = await import("../src/app/api/unsubscribe/route");
      const tok = createUnsubscribeToken("gone2@example.test");
      const res = await unsubscribePost(new NextRequest("https://www.growvera.com.au/api/unsubscribe", { method: "POST", body: new URLSearchParams({ t: tok }).toString(), headers: { "content-type": "application/x-www-form-urlencoded" } }));
      const loc = res.headers.get("location") ?? "";
      assert.ok(/status=recorded/.test(loc) && !/[?&]r=/.test(loc), `form unsubscribe during an outage gets no receipt: ${loc}`);
    }
    assert.ok(mails.some((m) => m.subject.includes("Unsubscribe NOT recorded") && m.subject.includes("gone@example.test")));

    assert.equal((await webhook(signed("evt_d1_2"))).status, 200, "event processed; only the idempotency row is lost, and replays are guarded by Leads");
    console.log("✓ D1 outage: lead and unsubscribe fall back to founder email, nothing throws");
  }

  {
    // Fail-closed reads (suppression checks): listRecordsStrict throws where listRecords returns [].
    const store = await import("../src/lib/store");
    const { db, state } = sqliteD1();
    setD1ForTests(db);
    assert.deepEqual(await store.listRecordsStrict(store.TABLES.suppression(), { where: [store.eqCi("Email", "x@example.test")] }), [], "healthy D1: strict read answers normally");
    state.broken = true;
    assert.deepEqual(await store.listRecords(store.TABLES.suppression()), [], "default read still fails open");
    await assert.rejects(store.listRecordsStrict(store.TABLES.suppression()), /\[d1\] list Suppression failed/);
    setD1ForTests(null);

    // Airtable backend: a failed read (503) and a missing config both throw in strict mode.
    const saved = { backend: process.env.CRM_BACKEND, fetch: globalThis.fetch };
    process.env.CRM_BACKEND = "airtable";
    await assert.rejects(store.listRecordsStrict("Suppression"), /Airtable is not configured/);
    process.env.AIRTABLE_API_KEY = "test-key";
    process.env.AIRTABLE_BASE_ID = "appTEST";
    globalThis.fetch = (async () => new Response("down", { status: 503 })) as unknown as typeof fetch;
    assert.deepEqual(await store.listRecords("Suppression"), [], "default Airtable read still fails open");
    await assert.rejects(store.listRecordsStrict("Suppression", { where: [store.eqCi("Email", "x@example.test")] }), /\[airtable\] list Suppression failed: 503/);
    process.env.CRM_BACKEND = saved.backend;
    delete process.env.AIRTABLE_API_KEY;
    delete process.env.AIRTABLE_BASE_ID;
    globalThis.fetch = saved.fetch;
    console.log("✓ listRecordsStrict throws on a failed or unconfigured read (D1 and Airtable); listRecords unchanged");
  }

  // ===== 5. REST adapter (pipeline): request shape and result parsing
  {
    const calls: { url: string; body: { sql: string; params: unknown[] }; auth: string | null }[] = [];
    const fake = (async (url: string, init: RequestInit) => {
      calls.push({ url, body: JSON.parse(String(init.body)), auth: new Headers(init.headers).get("authorization") });
      return Response.json({ success: true, errors: [], result: [{ results: [{ id: "rec1", createdTime: "t", LeadId: "L-9" }], success: true }] });
    }) as unknown as typeof fetch;
    const rest = restD1({ accountId: "acc", databaseId: "db1", token: "tok", fetchImpl: fake });
    const out = await rest.prepare("SELECT * FROM Leads WHERE LeadId = ?").bind("L-9").all();
    assert.deepEqual(out.results, [{ id: "rec1", createdTime: "t", LeadId: "L-9" }]);
    assert.equal(calls[0].url, "https://api.cloudflare.com/client/v4/accounts/acc/d1/database/db1/query");
    assert.deepEqual(calls[0].body, { sql: "SELECT * FROM Leads WHERE LeadId = ?", params: ["L-9"] });
    assert.equal(calls[0].auth, "Bearer tok");
    const failing = restD1({ accountId: "a", databaseId: "b", token: "c", fetchImpl: (async () => Response.json({ success: false, errors: [{ message: "no such table" }] }, { status: 400 })) as unknown as typeof fetch });
    await assert.rejects(failing.prepare("SELECT 1").all(), /no such table/);
    console.log("✓ D1 REST adapter");
  }

  // ===== 6. owner scripts: migrate once, import is idempotent, dumps never land in the repo
  {
    const { migrate, statements } = await import("./d1-migrate");
    const { importAll, safeDumpDir } = await import("./d1-import");
    const { d1Upsert } = await import("../src/lib/d1");
    // Counts and the migration list come from schema.ts and migrations/, so a workstream that appends a
    // table (and its migration) does not have to edit these lines.
    const all = statements(schemaSql());
    const tables = all.filter((st) => /^CREATE TABLE/i.test(st)).length;
    const indexes = all.filter((st) => /^CREATE (UNIQUE )?INDEX/i.test(st)).length;
    const { SCHEMA } = await import("../src/lib/schema");
    assert.equal(tables, SCHEMA.length, `0001 creates one table per schema.ts entry (${SCHEMA.length})`);
    assert.equal(all.length, tables + indexes, "0001 holds only CREATE TABLE and CREATE INDEX statements");
    assert.equal(statements(readFileSync("migrations/0002_contact_evidence.sql", "utf8")).length, 1 + 2, "0002: ContactEvidence and its 2 indexes");
    assert.equal(statements(readFileSync("migrations/0003_outreach_store.sql", "utf8")).length, 3 + 3, "0003: ProspectLeads, OutreachQueue, OutreachEvents and 3 indexes");
    const files = readdirSync("migrations").filter((f) => f.endsWith(".sql")).sort();
    assert.equal(files[0], "0001_crm.sql");
    // An ADD COLUMN that 0001 already has (same table, same type) is a no-op: scripts/d1-migrate.ts skips it as a duplicate column.
    const addColumnMatches0001 = (st: string, all: string[]): boolean => {
      const m = /^ALTER\s+TABLE\s+"([^"]+)"\s+ADD\s+(?:COLUMN\s+)?"([^"]+)"\s+(\w+)$/i.exec(st);
      if (!m) return false;
      const [, table, column, type] = m;
      const create = all.find((s) => s.startsWith(`CREATE TABLE "${table}" `) || s.startsWith(`CREATE TABLE IF NOT EXISTS "${table}" `));
      const esc = (s: string) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
      return create !== undefined && new RegExp(`"${esc(column)}" ${esc(type)}(?=\\s*[,)\\n]|$)`).test(create);
    };
    // An older CREATE TABLE IF NOT EXISTS whose table a LATER migration extends by ALTER (0014's tables, extended by 0015).
    // It is accepted only when every column it creates is in 0001's CREATE with the same type, AND every 0001 column it
    // lacks is added by an ALTER TABLE ... ADD COLUMN (same type) in a later migration file. So a fresh database built
    // from the migrations in order ends up with the full 0001 table, and on a database built from 0001 it is a no-op.
    const cols = (sql: string) => [...sql.matchAll(/^\s*"([^"]+)" (\w+)/gm)].map((x) => `${x[1]} ${x[2]}`);
    const createIsOlderVersionOf0001 = (st: string, all: string[], laterStatements: string[]): boolean => {
      const m = /^CREATE TABLE IF NOT EXISTS "([^"]+)" \(([\s\S]*)\)$/.exec(st);
      if (!m) return false;
      const table = m[1];
      const current = all.find((s) => s.startsWith(`CREATE TABLE IF NOT EXISTS "${table}" `) || s.startsWith(`CREATE TABLE "${table}" `));
      if (!current) return false;
      const have = cols(current);
      const older = new Set(cols(m[2]));
      if (![...older].every((c) => have.includes(c))) return false;
      const added = new Set(
        laterStatements
          .map((x) => /^ALTER\s+TABLE\s+"([^"]+)"\s+ADD\s+(?:COLUMN\s+)?"([^"]+)"\s+(\w+)$/i.exec(x))
          .filter((x): x is RegExpExecArray => !!x && x[1] === table)
          .map((x) => `${x[2]} ${x[3]}`),
      );
      return have.filter((c) => !older.has(c)).every((c) => added.has(c));
    };
    const perFile = files.map((f) => statements(readFileSync(`migrations/${f}`, "utf8")));
    for (let i = 1; i < files.length; i++) {
      // Each later migration creates exactly what schemaSql() emits (or an older version of a table that later ALTERs complete), so it is a no-op after 0001.
      const later = perFile.slice(i + 1).flat();
      for (const st of perFile[i]) assert.ok(all.includes(st) || addColumnMatches0001(st, all) || createIsOlderVersionOf0001(st, all, later), `${files[i]} statement matches 0001: ${st.slice(0, 60)}`);
    }
    {
      // The older-CREATE rule fails when a 0001 column is missing and no later ALTER adds it.
      const t = all.find((s) => s.startsWith('CREATE TABLE IF NOT EXISTS "FoundingVisits" ') || s.startsWith('CREATE TABLE "FoundingVisits" '));
      assert.ok(t, "0001 has FoundingVisits");
      const full = cols(t!);
      const dropped = full[full.length - 1];
      const [dropName, dropType] = dropped.split(" ");
      const olderCreate = `CREATE TABLE IF NOT EXISTS "FoundingVisits" (\n${full.filter((c) => c !== dropped).map((c) => `  "${c.split(" ")[0]}" ${c.split(" ")[1]}`).join(",\n")}\n)`;
      assert.equal(createIsOlderVersionOf0001(olderCreate, all, []), false, "older CREATE with a missing column and no later ALTER is rejected");
      assert.equal(createIsOlderVersionOf0001(olderCreate, all, [`ALTER TABLE "FoundingVisits" ADD COLUMN "${dropName}" ${dropType}`]), true, "older CREATE is accepted when a later ALTER adds the missing column");
      assert.equal(createIsOlderVersionOf0001(olderCreate, all, [`ALTER TABLE "FoundingClients" ADD COLUMN "${dropName}" ${dropType}`]), false, "an ALTER on another table does not count");
    }
    assert.equal(addColumnMatches0001('ALTER TABLE "Leads" ADD COLUMN "ScorecardAnswers" INTEGER', all), false, "wrong type is not a match");
    assert.equal(addColumnMatches0001('ALTER TABLE "Nope" ADD COLUMN "ScorecardAnswers" TEXT', all), false, "wrong table is not a match");
    assert.equal(addColumnMatches0001('ALTER TABLE "Leads" ADD COLUMN "ScorecardAnswers" TEX', all), false, "a type that is a prefix of TEXT is not a match");
    const { db, raw } = sqliteD1("SELECT 1;");
    const quiet = () => {};
    assert.deepEqual(await migrate(db, { log: quiet }), files);
    assert.deepEqual(await migrate(db, { log: quiet }), [], "second run applies nothing");

    const airtableRows: Record<string, { id: string; createdTime: string; fields: Record<string, unknown> }[]> = {
      Leads: [
        { id: "recAAAAAAAAAAAAAA1", createdTime: "2026-11-01T00:00:00.000Z", fields: { LeadId: "L-1", Email: "a@example.test", ConsentMarketing: true, Legacy: "x" } },
        { id: "recAAAAAAAAAAAAAA2", createdTime: "2026-11-02T00:00:00.000Z", fields: { LeadId: "L-2" } },
      ],
      Suppression: [{ id: "recSSSSSSSSSSSSSS1", createdTime: "2026-11-03T00:00:00.000Z", fields: { Email: "stop@example.test" } }],
    };
    const deps = { list: async (t: string) => airtableRows[t] ?? [], db, log: quiet };
    const dry = await importAll(deps, { dryRun: true });
    assert.equal((raw.prepare(`SELECT count(*) n FROM "Leads"`).get() as { n: number }).n, 0, "dry run writes nothing");
    assert.equal(dry.counts.find((c) => c.table === "Leads")?.airtable, 2);
    const first = await importAll(deps);
    assert.deepEqual(first.mismatch, []);
    airtableRows.Leads[1].fields.Status = "won";
    const second = await importAll(deps);
    assert.deepEqual(second.mismatch, []);
    assert.equal((raw.prepare(`SELECT count(*) n FROM "Leads"`).get() as { n: number }).n, 2, "re-run upserts, no duplicates");
    const l1 = raw.prepare(`SELECT "id", "createdTime", "ConsentMarketing", "extra", "Status" FROM "Leads" ORDER BY "id"`).all() as Record<string, unknown>[];
    assert.deepEqual([l1[0].id, l1[0].createdTime, l1[0].ConsentMarketing, l1[0].extra, l1[1].Status], ["recAAAAAAAAAAAAAA1", "2026-11-01T00:00:00.000Z", 1, JSON.stringify({ Legacy: "x" }), "won"]);
    assert.throws(() => safeDumpDir("."), /outside the repository/);
    assert.throws(() => safeDumpDir("docs/backup"), /outside the repository/);
    assert.ok(safeDumpDir("/tmp/gv-backup-test").startsWith("/tmp/"));
    await d1Upsert(db, "Settings", []);
    console.log("✓ d1:migrate applies once; d1:import is idempotent, keeps ids and refuses in-repo dumps");

    // A duplicate ADD COLUMN (0001 already has the column) is skipped and logged; any other error still stops the run.
    const tmp = mkdtempSync(join(tmpdir(), "d1-migrate-test-"));
    try {
      writeFileSync(join(tmp, "0001_x.sql"), `CREATE TABLE "T" ("a" TEXT, "b" TEXT);`);
      writeFileSync(join(tmp, "0002_y.sql"), `ALTER TABLE "T" ADD COLUMN "b" TEXT;\nALTER TABLE "T" ADD COLUMN "c" TEXT;`);
      const logged: string[] = [];
      const { db: tdb, raw: traw } = sqliteD1("SELECT 1;");
      assert.deepEqual(await migrate(tdb, { dir: tmp, log: (s) => logged.push(s) }), ["0001_x.sql", "0002_y.sql"]);
      const cols = (traw.prepare(`PRAGMA table_info("T")`).all() as { name: string }[]).map((c) => c.name);
      assert.deepEqual(cols, ["a", "b", "c"], "column c added, duplicate b skipped");
      assert.ok(logged.includes("0002_y.sql: b already exists, skipped"), `skip is logged: ${logged.join(" | ")}`);
      assert.equal((traw.prepare(`SELECT count(*) n FROM "d1_migrations"`).get() as { n: number }).n, 2, "both files recorded as applied");

      writeFileSync(join(tmp, "0003_z.sql"), `ALTER TABLE "T" ADD COLUMN "d" NOT_A_TYPE_(;`);
      await assert.rejects(migrate(tdb, { dir: tmp, log: quiet }), /./, "a bad statement still throws");
      assert.equal((traw.prepare(`SELECT count(*) n FROM "d1_migrations"`).get() as { n: number }).n, 2, "the failing file is not recorded");
      console.log("✓ d1:migrate skips a duplicate ADD COLUMN (logged); other errors still stop the run");
    } finally {
      rmSync(tmp, { recursive: true, force: true });
    }
  }

  // ===== the leadgen do-not-contact check reads D1 when CRM_BACKEND=d1
  {
    const { db, state, raw } = sqliteD1();
    setD1ForTests(db);
    const { assertNotSuppressed } = await import("../pipeline/leadgen/send");
    await store.createRecords(store.TABLES.suppression(), [{ Email: "stopped@example.test" }]);
    await assert.rejects(() => assertNotSuppressed("Stopped@Example.test"), /do-not-contact list \(d1/);
    await assertNotSuppressed("fine@example.test");
    state.broken = true;
    await assert.rejects(() => assertNotSuppressed("fine@example.test"), /could not read the do-not-contact list/);
    state.broken = false;
    console.log("✓ leadgen readyToSend refuses a D1-suppressed address, and refuses during a D1 outage");

    // The collector's evidence record lands in D1 ContactEvidence (append-only: create only).
    const { recordEvidence } = await import("../pipeline/leadgen/evidence");
    const ev = {
      leadId: "lg-test", email: "info@acme.example", basis: "role" as const, pageUrl: "https://acme.example/contact", seenAt: "2026-12-15T00:00:00.000Z",
      noRefusalStatement: true as const, pageCheck: { fetchedAt: "2026-12-15T00:00:00.000Z", addressShown: true, refusalPhrase: null }, by: "collect.v1",
      auto: { rule: "role address on own domain (info@)", snippet: "Email info@acme.example", pageSha256: "c".repeat(64), pagesScanned: [{ url: "https://acme.example/contact", fetchedAt: "2026-12-15T00:00:00.000Z", sha256: "c".repeat(64) }], refusalScan: "none" as const, collector: "collect.v1" },
    };
    await recordEvidence(ev, "collect.v1");
    const rows = await store.listRecords(store.TABLES.contactEvidence(), { where: [store.eqCi("Email", "INFO@acme.example")] });
    assert.equal(rows.length, 1);
    assert.deepEqual([rows[0].fields.LeadId, rows[0].fields.Basis, rows[0].fields.RefusalScan, rows[0].fields.Collector], ["lg-test", "role", "none", "collect.v1"]);
    state.broken = true;
    await assert.rejects(() => recordEvidence(ev, "collect.v1"), /could not be written/, "a D1 outage means the address is not accepted");
    state.broken = false;
    console.log("✓ collector evidence goes to D1 ContactEvidence; an outage refuses it");

    // Client and agent mail: a D1 outage refuses every send except the automated result the person asked for.
    const { sendClientEmail } = await import("../src/lib/clientMail");
    state.broken = true;
    const r = await sendClientEmail({ to: "client@example.test", subject: "Re: your question", text: "x", kind: "transactional", sender: "client_relations" });
    assert.ok(!r.ok && /could not check the do-not-contact list/.test(r.reason ?? ""), `D1 outage refuses (${r.reason})`);
    state.broken = false;
    console.log("✓ sendClientEmail fails closed during a D1 outage");

    // The lead store in D1 (outreach on Actions): load, work in memory, flush; a reload sees it all.
    {
      const { openCrmStore } = await import("../pipeline/leadgen/crmStore");
      const { setStateIO } = await import("../pipeline/leadgen/autosend");
      const at = "2026-12-15T00:00:00.000Z";
      const lead = { id: "lg-crm1", placeId: "p1", trade: "solar" as const, corridor: "penrith" as const, code: "ABC123", site: { fetchedAt: at, finalUrl: "https://acme.example/", status: "own" as const, reason: "t", identity: { phones: [] }, signals: [], limits: [] }, score: { total: 80, grade: "B" as const, lines: [], reason: "t" }, createdAt: at, updatedAt: at };
      const s1 = await openCrmStore(store);
      s1.store.upsertLead(lead);
      s1.store.addContact({ leadId: "lg-crm1", email: "info@acme.example", basis: "role", pageUrl: "https://acme.example/contact", seenAt: at, noRefusalStatement: true, pageCheck: { fetchedAt: at, addressShown: true, refusalPhrase: null }, by: "Basem" });
      s1.store.putQueueItem({ key: "lg-crm1:email", leadId: "lg-crm1", step: "email", template: "t", draft: "---\nto: info@acme.example\n---\nHi", status: "pending_review", createdAt: at, updatedAt: at, history: [] });
      s1.store.appendEvent({ type: "reply", leadId: "lg-crm1", at, bounce: false, optOut: false, by: "outreach" });
      await s1.flush();
      const s2 = await openCrmStore(store);
      assert.equal(s2.store.getLead("lg-crm1")?.code, "ABC123");
      assert.equal(s2.store.contacts("lg-crm1")[0].email, "info@acme.example", "a hand-entered contact round-trips through ContactEvidence");
      assert.equal(s2.store.queue().find((q) => q.key === "lg-crm1:email")?.status, "pending_review");
      assert.ok(s2.store.events("lg-crm1").some((e) => e.type === "consent") && s2.store.events("lg-crm1").some((e) => e.type === "reply"));
      // An update is an update, not a second row.
      const q = s2.store.queue().find((x) => x.key === "lg-crm1:email")!;
      s2.store.putQueueItem({ ...q, status: "rejected" });
      await s2.flush();
      assert.equal((raw.prepare(`SELECT COUNT(*) AS n FROM "OutreachQueue" WHERE "Key" = 'lg-crm1:email'`).get() as { n: number }).n, 1);
      assert.equal((await openCrmStore(store)).store.queue().find((x) => x.key === "lg-crm1:email")?.status, "rejected");
      // The sender's state lives in Settings.
      const s3 = await openCrmStore(store);
      // A failed load stops the run; a failed write throws.
      state.broken = true;
      await assert.rejects(() => openCrmStore(store), /D1|read|failed/i, "a failed load stops the run before anything is sent");
      state.broken = false;
      s3.store.appendEvent({ type: "reply", leadId: "lg-crm1", at, bounce: true, optOut: true, by: "outreach" });
      state.broken = true;
      await assert.rejects(() => s3.flush(), /CRM write incomplete/, "a failed write is loud");
      state.broken = false;
      setStateIO(null);
      console.log("✓ lead store in D1: load, flush, reload; updates in place; failed load or write stops the run");
    }
  }

  setD1ForTests(null);
  console.log("d1 test passed");
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
