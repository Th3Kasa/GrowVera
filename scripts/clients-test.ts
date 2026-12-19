/**
 * Offline regression for the Client CRM and per-service delivery tracker (src/lib/clientCrm.ts, ops/delivery/client-crm.md).
 *
 * D1 is stood in for by an in-memory SQLite database (node:sqlite, Node 22+) running the committed migrations.
 * Covers: the stage model as data, Sydney business-day due dates, stage seeding, the validators (no email or phone in
 * notes, blockers or links), status changes that log activity, engagement status roll-up, overdue, pipeline and MRR,
 * the clients.* agent tools with their roles and audit log, and migration 0017 (idempotent, same tables as 0001).
 * Test names only: no real client data. Nothing leaves the process.
 *
 *   npm run clients:test
 */
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { createRequire } from "node:module";
import { MIGRATION } from "./d1-schema";

Object.assign(process.env, { CRM_BACKEND: "d1", ZOHO_SMTP_PASS: "fake", NOTIFY_TO: "founder@example.test", AGENT_TOKEN_CEO: "x".repeat(30), AGENT_TOKEN_DELIVERY: "y".repeat(30) });
globalThis.fetch = (async (input: RequestInfo | URL) => {
  throw new Error(`unexpected network call in clients test: ${String(input)}`);
}) as typeof fetch;

const C = await import("../src/lib/clientCrm");
const { SERVICES, SERVICE_KEYS, SELLABLE_SERVICE_KEYS } = await import("../src/lib/delivery/services");
const { setD1ForTests } = await import("../src/lib/d1");
const { runTool } = await import("../src/lib/agentTools");

type Stmt = { bind(...v: unknown[]): Stmt; all<T>(): Promise<{ results: T[] }>; run(): Promise<unknown>; exec(): unknown };
type Raw = { exec(s: string): void; prepare(s: string): { all(...p: unknown[]): unknown[]; run(...p: unknown[]): unknown } };
const { DatabaseSync } = createRequire(import.meta.url)("node:sqlite") as { DatabaseSync: new (p: string) => Raw };

function sqliteD1() {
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
  return {
    db: {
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
    },
    raw,
  };
}

const ids = (service: keyof typeof SERVICES) => SERVICES[service].stages.map((s) => s.id);

// ===== 1. the stage model is data and matches the agreed list
{
  assert.deepEqual(SERVICE_KEYS, ["sale", "setup", "ads", "reply", "local", "web", "booking", "engine"]);
  assert.deepEqual(SELLABLE_SERVICE_KEYS, ["setup", "ads", "reply", "local", "web", "booking", "engine"]);
  assert.deepEqual(ids("sale"), ["S1", "S2", "S3", "S4", "S5"]);
  assert.deepEqual(ids("setup"), ["R1", "R2", "R3", "R4", "R5", "R6"]);
  assert.deepEqual(ids("booking"), ids("setup"), "Quote Visit Booking uses the setup stages");
  assert.deepEqual(ids("ads"), ["A1", "A2", "A3", "A4", "A5", "A6", "A7"]);
  assert.deepEqual(ids("reply"), ["F1", "F2", "F3", "F4", "F5"]);
  assert.deepEqual(ids("local"), ["L1", "L2", "L3", "L4", "L5"]);
  assert.deepEqual(ids("web"), ["W1", "W2", "W3", "W4", "W5", "W6"]);
  assert.deepEqual(ids("engine"), [...ids("setup"), ...ids("ads"), ...ids("reply")], "Enquiry Engine = setup + ads + reply");
  assert.equal(new Set(ids("engine")).size, 18, "engine stage ids are unique");
  for (const key of SERVICE_KEYS) for (const s of SERVICES[key].stages) assert.ok(s.name && s.owner && s.doneWhen, `${key} ${s.id} is fully defined`);
  assert.equal(SERVICES.setup.billing, "one-off");
  assert.equal(SERVICES.setup.targetBusinessDays, 10);
  for (const k of ["ads", "reply", "local", "engine"] as const) assert.equal(SERVICES[k].billing, "monthly", k);
  for (const k of ["setup", "web", "booking"] as const) assert.equal(SERVICES[k].billing, "one-off", k);
  assert.deepEqual(SERVICES.setup.stages.map((s) => s.timeBox), [{ amount: 3, unit: "bd" }, { amount: 2, unit: "bd" }, { amount: 2, unit: "bd" }, { amount: 1, unit: "bd" }, { amount: 1, unit: "bd" }, { amount: 14, unit: "d" }]);
}

// ===== 2. business days, Sydney time (public holidays are not modelled)
{
  const fri = { y: 2026, m: 12, d: 18 };
  assert.deepEqual(C.addBusinessDays(fri, 0), fri);
  assert.deepEqual(C.addBusinessDays(fri, 1), { y: 2026, m: 12, d: 21 }, "Friday + 1 is Monday");
  assert.deepEqual(C.addBusinessDays(fri, 5), { y: 2026, m: 12, d: 25 });
  assert.deepEqual(C.addBusinessDays({ y: 2026, m: 12, d: 19 }, 1), { y: 2026, m: 12, d: 21 }, "Saturday + 1 is Monday");
  assert.deepEqual(C.addBusinessDays({ y: 2026, m: 12, d: 20 }, 1), { y: 2026, m: 12, d: 21 }, "Sunday + 1 is Monday");
  assert.deepEqual(C.addBusinessDays(fri, 10), { y: 2027, m: 1, d: 1 }, "10 business days across a year end");
  assert.deepEqual(C.addDays(fri, 14), { y: 2027, m: 1, d: 1 }, "calendar days count weekends");
  // the due instant is the end of that Sydney day (00:00 Sydney the next day)
  assert.equal(C.businessDaysAfter("2026-12-18T09:00:00+11:00", 1).toISOString(), "2026-12-21T13:00:00.000Z", "summer: AEDT is UTC+11");
  assert.equal(C.businessDaysAfter("2027-06-30T09:00:00+10:00", 1).toISOString(), "2027-07-01T14:00:00.000Z", "winter: AEST is UTC+10");
  // Sydney date, not UTC date: 14:00Z on Friday 18th is 01:00 Saturday 19th in Sydney
  assert.equal(C.businessDaysAfter("2026-12-18T14:00:00Z", 1).toISOString(), "2026-12-21T13:00:00.000Z");
  assert.equal(C.businessDaysAfter("2026-12-18T23:30:00+11:00", 1).toISOString(), "2026-12-21T13:00:00.000Z");
  assert.equal(C.monthKey("2026-12-31T12:00:00Z"), "2026-12");
  assert.equal(C.monthKey("2026-12-31T14:00:00Z"), "2027-01", "1 Jan in Sydney");
  assert.equal(C.cycleStageId("2026-12"), "M1-2026-12");
}

// ===== 3. stage seeding and due dates
{
  const start = "2026-12-18T09:00:00+11:00";
  const setup = Object.fromEntries(C.seedStageRows("setup", start).map((s) => [s.Stage, s.DueAt]));
  assert.deepEqual(setup, {
    R1: "2026-12-23T13:00:00.000Z",
    R2: "2026-12-25T13:00:00.000Z",
    R3: "2026-12-29T13:00:00.000Z",
    R4: "2026-12-30T13:00:00.000Z",
    R5: "2026-12-31T13:00:00.000Z",
    R6: "2027-01-14T13:00:00.000Z",
  });
  const sale = Object.fromEntries(C.seedStageRows("sale", start).map((s) => [s.Stage, s.DueAt]));
  assert.deepEqual(sale, { S1: "2026-12-18T13:00:00.000Z", S2: "2026-12-25T13:00:00.000Z", S3: "2026-12-29T13:00:00.000Z", S4: undefined, S5: "2026-12-30T13:00:00.000Z" }, "no time box (S4) gets no date and does not move the clock");
  assert.equal(C.seedStageRows("engine", start).length, 18);
  assert.ok(C.seedStageRows("ads", start).every((s) => s.DueAt === undefined), "stages without a time box are undated");
  for (const bad of [undefined, "", "not a date"]) assert.ok(C.seedStageRows("setup", bad).every((s) => s.DueAt === undefined), `no valid start date: nothing dated (${String(bad)})`);
  assert.equal(C.targetDateFor("setup", start), "2027-01-01T13:00:00.000Z", "10 business days");
  assert.equal(C.targetDateFor("booking", start), "2027-01-01T13:00:00.000Z");
  assert.equal(C.targetDateFor("setup", start, "2027-02-01T00:00:00Z"), "2027-02-01T00:00:00Z", "an explicit target wins");
  assert.equal(C.targetDateFor("ads", start), undefined, "no target for a monthly service");
  assert.equal(C.targetDateFor("setup", undefined), undefined);
  assert.deepEqual(C.stageMeta("setup", "R2")?.name, "Booking link built");
  assert.equal(C.stageMeta("setup", "M1-2026-12")?.name, "Monthly cycle 2026-12");
  assert.equal(C.stageMeta("setup", "R9"), null);
  assert.equal(C.stageMeta("setup", "M1-2026-13"), null);
}

// ===== 4. validators: no homeowner contact details in free text
{
  const allowed = ids("setup");
  const now = new Date("2026-12-21T01:00:00Z");
  const good = C.validateStageInput({ stage: "r1", done: true, hours: "2.5", note: "access invites accepted", evidenceUrl: "https://example.test/proof" }, allowed, false, "ceo", now);
  assert.equal(good.ok, true);
  if (good.ok) {
    assert.equal(good.stage, "R1", "stage id is upper-cased");
    assert.equal(good.fields.DoneAt, now.toISOString());
    assert.equal(good.fields.Hours, 2.5);
    assert.equal(good.fields.UpdatedBy, "ceo");
  }
  for (const key of ["note", "blocker", "evidenceUrl"] as const) {
    for (const pii of ["sam@example.test", "0412 345 678", "+61 412 345 678", "call 02 9999 8888"]) {
      const r = C.validateStageInput({ stage: "R1", [key]: pii }, allowed, false, "ceo", now);
      assert.equal(r.ok, false, `${key} rejects ${pii}`);
    }
  }
  assert.equal(C.validateStageInput({ stage: "R1", evidenceUrl: "ftp://example.test/x" }, allowed, false, "ceo", now).ok, false, "link must be http or https");
  assert.equal(C.validateStageInput({ stage: "R1", evidenceUrl: "javascript:alert(1)" }, allowed, false, "ceo", now).ok, false);
  assert.equal(C.validateStageInput({ stage: "R9", done: true }, allowed, false, "ceo", now).ok, false, "unknown stage");
  assert.equal(C.validateStageInput({ stage: "M1-2026-12", done: true }, allowed, false, "ceo", now).ok, false, "a one-off has no monthly cycle");
  assert.equal(C.validateStageInput({ stage: "M1-2026-12", done: true }, allowed, true, "ceo", now).ok, true, "a monthly service does");
  assert.equal(C.validateStageInput({ stage: "R1" }, allowed, false, "ceo", now).ok, false, "nothing to update");
  assert.equal(C.validateStageInput({ stage: "R1", done: "yes" }, allowed, false, "ceo", now).ok, false);
  assert.equal(C.validateStageInput({ stage: "R1", hours: -1 }, allowed, false, "ceo", now).ok, false);
  assert.equal(C.validateStageInput({ stage: "R1", hours: 1e6 }, allowed, false, "ceo", now).ok, false);
  const cleared = C.validateStageInput({ stage: "R1", blocker: "", note: "", evidenceUrl: "", doneAt: "" }, allowed, false, "ceo", now);
  assert.equal(cleared.ok, true);
  if (cleared.ok) assert.deepEqual([cleared.fields.Blocker, cleared.fields.Note, cleared.fields.EvidenceUrl, cleared.fields.DoneAt], ["", "", "", ""], "an empty string clears");

  // client fields: the installer's own business contact is allowed in its contact fields, never in free text
  const ok = C.validateClientInput({ business: "Test Solar Pty", trade: "Solar", contactEmail: "office@testsolar.example", contactPhone: "02 9999 8888", abn: "12 345 678 901", website: "https://testsolar.example", monthlyValue: "990" }, false);
  assert.equal(ok.ok, true);
  if (ok.ok) assert.deepEqual([ok.fields.Trade, ok.fields.ABN, ok.fields.MonthlyValue], ["solar", "12345678901", 990]);
  for (const key of ["notes", "nextAction", "source"]) {
    assert.equal(C.validateClientInput({ business: "x", trade: "solar", [key]: "homeowner Sam 0412 345 678" }, false).ok, false, `${key} rejects a phone`);
    assert.equal(C.validateClientInput({ business: "x", trade: "solar", [key]: "sam@example.test asked" }, false).ok, false, `${key} rejects an email`);
  }
  assert.equal(C.validateClientInput({ trade: "solar" }, false).ok, false, "business required");
  assert.equal(C.validateClientInput({ business: "x" }, false).ok, false, "trade required");
  assert.equal(C.validateClientInput({ business: "x", trade: "plumbing" }, false).ok, false, "trade is a fixed list");
  assert.equal(C.validateClientInput({ business: "x", trade: "solar", status: "bogus" }, false).ok, false);
  assert.equal(C.validateClientInput({ status: "active" }, true).ok, false, "status changes go through setClientStatus so they are logged");
  assert.equal(C.validateClientInput({ abn: "123" }, true).ok, false);
  assert.equal(C.validateClientInput({ contactEmail: "not an email" }, true).ok, false);
  assert.equal(C.validateClientInput({ website: "javascript:x" }, true).ok, false);
  assert.equal(C.validateClientInput({ monthlyValue: -5 }, true).ok, false);
  assert.equal(C.validateClientInput({}, true).ok, false, "nothing to update");
}

// ===== 5. roll-ups
{
  const mk = (Status: string, MonthlyValue?: number) => ({ fields: { Status, MonthlyValue } }) as never;
  const list = [mk("active", 1650), mk("retained", 990), mk("lead", 2950), mk("paused", 990), mk("lost"), mk("active")];
  assert.equal(C.mrr(list), 2640, "only active and retained count");
  const counts = C.pipelineCounts(list);
  assert.equal(counts.active, 2);
  assert.equal(counts.lead, 1);
  assert.deepEqual(Object.keys(counts), [...C.CLIENT_STATUSES]);
  assert.equal(C.deriveEngagementStatus("one-off", "in-progress", [{ Stage: "R1", DoneAt: "x" }, { Stage: "R2", Blocker: "waiting on client" }] as never), "blocked");
  assert.equal(C.deriveEngagementStatus("one-off", "in-progress", [{ Stage: "R1", DoneAt: "x" }, { Stage: "R2", DoneAt: "y" }] as never), "delivered");
  assert.equal(C.deriveEngagementStatus("monthly", "in-progress", [{ Stage: "A1", DoneAt: "x" }] as never), "in-progress", "a monthly service is never delivered by ticking stages");
  assert.equal(C.deriveEngagementStatus("one-off", "cancelled", [{ Stage: "R1", DoneAt: "x" }] as never), "cancelled");
  assert.equal(C.deriveEngagementStatus("one-off", "not-started", []), "not-started");
}

// ===== 6. migration 0017: idempotent, and the same four tables as the generated 0001
{
  const sql = readFileSync("migrations/0017_clients.sql", "utf8");
  const fresh = new DatabaseSync(":memory:");
  fresh.exec(sql);
  fresh.exec(sql);
  const have = (fresh.prepare(`SELECT name FROM sqlite_master WHERE type='table'`).all() as { name: string }[]).map((r) => r.name).sort();
  assert.deepEqual(have, ["ClientActivity", "Clients", "EngagementStages", "Engagements"]);
  assert.ok(!/DROP |ALTER |DELETE /i.test(sql), "the migration only creates");
  assert.ok(!/CREATE TABLE (?!IF NOT EXISTS)/i.test(sql), "CREATE TABLE IF NOT EXISTS only");
  const block = (text: string, table: string) => {
    const at = text.indexOf(`CREATE TABLE IF NOT EXISTS "${table}"`);
    assert.ok(at >= 0, `${table} is missing`);
    return text.slice(at, text.indexOf(");", at) + 2).replace(/\s+/g, " ");
  };
  const generated = readFileSync(MIGRATION, "utf8");
  for (const t of ["Clients", "Engagements", "EngagementStages", "ClientActivity"]) assert.equal(block(sql, t), block(generated, t), `${t}: 0017 matches src/lib/schema.ts`);
}

// ===== 7. store, status log, engagements, stages, overdue (in-memory D1)
{
  const { db, raw } = sqliteD1();
  setD1ForTests(db as never);
  assert.equal(C.crmReady(), true);
  const count = (table: string) => (raw.prepare(`SELECT COUNT(*) AS n FROM "${table}"`).all() as { n: number }[])[0].n;
  const rows = (sql: string, ...p: unknown[]) => raw.prepare(sql).all(...p) as Record<string, unknown>[];
  const start = new Date("2026-12-18T09:00:00+11:00");

  // create
  const made = await C.createClient({ business: "Test Solar Pty", trade: "solar", contactEmail: "office@testsolar.example", source: "referral" }, "ceo", start);
  if (!made.ok) throw new Error(made.error);
  const a = made.client;
  assert.match(a.fields.ClientId, /^C-[A-Z2-9]{6}$/);
  assert.equal(a.fields.Status, "lead");
  assert.equal(a.fields.Owner, "Basem");
  assert.ok(made.saleEngagementId, "every client gets a sale engagement");
  const saleStages = rows(`SELECT "Stage","DueAt","DoneAt" FROM "EngagementStages" WHERE "EngagementId"=?`, made.saleEngagementId).sort((x, y) => String(x.Stage).localeCompare(String(y.Stage)));
  assert.deepEqual(saleStages.map((s) => s.Stage), ["S1", "S2", "S3", "S4", "S5"]);
  assert.ok(saleStages[0].DoneAt, "S1 Lead logged is done on creation");
  assert.ok(saleStages.slice(1).every((s) => !s.DoneAt));
  assert.equal(count("ClientActivity"), 2, "a created log row and a sale-started log row");
  assert.equal((await C.createClient({ business: "  test SOLAR pty ", trade: "solar" }, "ceo", start)).ok, false, "duplicate business name (case-insensitive)");
  assert.equal(count("Clients"), 1);
  assert.equal((await C.createClient({ business: "Other Co", trade: "solar", notes: "ring 0412 345 678" }, "ceo", start)).ok, false, "phone in notes is rejected");
  assert.equal(count("Clients"), 1, "a rejected create writes nothing");
  assert.equal((await C.getClient(a.fields.ClientId.toLowerCase()))?.id, a.id, "found by display code, any case");
  assert.equal((await C.getClient(a.id))?.id, a.id, "found by row id");
  assert.equal(await C.getClient("C-NOPE99"), null);

  // status change logs one activity row
  const before = count("ClientActivity");
  const later = new Date("2026-12-18T10:00:00+11:00"); // after every row written at `start`, so "newest row" is unambiguous
  const s1 = await C.setClientStatus(a, "call-booked", { note: "Growth Call booked", fields: { nextAction: "Run Growth Call", nextActionAt: "2026-12-22T10:00:00+11:00" } }, "delivery", later);
  assert.equal(s1.ok, true);
  assert.equal(count("ClientActivity"), before + 1, "exactly one activity row per status change");
  const last = rows(`SELECT "Type","Summary","By" FROM "ClientActivity" WHERE "ClientId"=? ORDER BY "At" DESC, "id" DESC`, a.id)[0];
  assert.equal(last.Type, "status");
  assert.match(String(last.Summary), /Status lead to call-booked: Growth Call booked/);
  assert.equal(last.By, "delivery");
  const stored = rows(`SELECT "Status","NextAction","NextActionAt" FROM "Clients" WHERE "id"=?`, a.id)[0];
  assert.deepEqual([stored.Status, stored.NextAction, stored.NextActionAt], ["call-booked", "Run Growth Call", "2026-12-21T23:00:00.000Z"]);
  const a2 = (await C.getClient(a.id))!;
  assert.equal((await C.setClientStatus(a2, "call-booked", {}, "ceo")).ok, false, "same status is refused");
  assert.equal((await C.setClientStatus(a2, "bogus", {}, "ceo")).ok, false);
  assert.equal((await C.setClientStatus(a2, "proposal", { note: "sam@example.test said yes" }, "ceo")).ok, false, "an email in the note is refused");
  assert.equal(rows(`SELECT "Status" FROM "Clients" WHERE "id"=?`, a.id)[0].Status, "call-booked", "a refused change does not move the status");
  assert.equal(count("ClientActivity"), before + 1, "a refused change logs nothing");

  // engagements
  assert.equal((await C.addEngagement(a2, { service: "sale" }, "ceo", start)).ok, false, "the sale is not sold as a service");
  assert.equal((await C.addEngagement(a2, { service: "nonsense" }, "ceo", start)).ok, false);
  assert.equal((await C.addEngagement(a2, { service: "setup", startDate: "garbage" }, "ceo", start)).ok, false);
  assert.equal((await C.addEngagement(a2, { service: "setup", notes: "text 0412 345 678" }, "ceo", start)).ok, false);
  assert.equal(count("Engagements"), 1, "only the sale so far");
  const setup = await C.addEngagement(a2, { service: "setup", price: 990, startDate: "2026-12-18T09:00:00+11:00" }, "ceo", start);
  if (!setup.ok) throw new Error(setup.error);
  assert.equal(setup.stages, 6);
  assert.equal(setup.engagement.fields.Billing, "one-off");
  assert.equal(setup.engagement.fields.Price, 990);
  assert.equal(setup.engagement.fields.TargetDate, "2027-01-01T13:00:00.000Z");
  assert.deepEqual(
    Object.fromEntries((rows(`SELECT "Stage","DueAt" FROM "EngagementStages" WHERE "EngagementId"=?`, setup.engagement.id)).map((r) => [r.Stage, r.DueAt])),
    { R1: "2026-12-23T13:00:00.000Z", R2: "2026-12-25T13:00:00.000Z", R3: "2026-12-29T13:00:00.000Z", R4: "2026-12-30T13:00:00.000Z", R5: "2026-12-31T13:00:00.000Z", R6: "2027-01-14T13:00:00.000Z" },
  );
  const dupe = await C.addEngagement(a2, { service: "setup" }, "ceo", start);
  assert.equal(dupe.ok, false);
  if (!dupe.ok) assert.equal(dupe.status, 409, "one open engagement per service");
  const ads = await C.addEngagement(a2, { service: "ads", price: 990, startDate: "2026-12-18T09:00:00+11:00" }, "ceo", start);
  if (!ads.ok) throw new Error(ads.error);
  assert.equal(ads.stages, 8, "7 ads stages plus this month's cycle row");
  assert.equal(rows(`SELECT "Stage" FROM "EngagementStages" WHERE "EngagementId"=? AND "Stage" LIKE 'M1-%'`, ads.engagement.id)[0].Stage, "M1-2026-12");
  assert.equal(ads.engagement.fields.TargetDate, undefined);

  // stages self-heal: a missing row comes back when the client is opened
  raw.prepare(`DELETE FROM "EngagementStages" WHERE "EngagementId"=? AND "Stage"='R3'`).run(setup.engagement.id);
  const detail = await C.loadClientDetail(a.fields.ClientId, start);
  assert.ok(detail);
  const setupView = detail!.engagements.find((e) => e.rec.id === setup.engagement.id)!;
  assert.deepEqual(setupView.stages.map((s) => s.rec.fields.Stage), ids("setup"), "all six stages, in service order");
  assert.equal(setupView.stages[2].name, "Auto reply built");

  // overdue (the client is call-booked, so it is being delivered for)
  const dueR1 = new Date("2026-12-23T13:00:00.000Z");
  assert.equal((await C.listOverdue(new Date("2026-12-19T00:00:00Z"))).length, 0, "nothing overdue yet");
  assert.equal((await C.listOverdue(dueR1)).length, 0, "due at the instant is not overdue");
  const late = await C.listOverdue(new Date("2026-12-24T12:00:00Z"));
  assert.deepEqual(late.map((o) => `${o.service}:${o.stage}`), ["setup:R1"]);
  assert.equal(late[0].business, "Test Solar Pty");
  assert.equal(late[0].code, a.fields.ClientId);
  assert.equal(late[0].daysOverdue, 0);
  const jan = await C.listOverdue(new Date("2027-01-05T00:00:00Z"));
  assert.deepEqual(jan.map((o) => `${o.service}:${o.stage}`).sort(), ["sale:S2", "sale:S3", "sale:S5", "setup:R1", "setup:R2", "setup:R3", "setup:R4", "setup:R5"]);
  assert.deepEqual(jan.map((o) => o.dueAt), [...jan.map((o) => o.dueAt)].sort(), "oldest first");
  assert.equal(jan.every((o) => o.daysOverdue >= 0), true);
  assert.ok(jan.every((o) => o.stage !== "R6" && o.stage !== "S4"), "R6 is not due yet; S4 has no date");
  const board = await C.loadBoard(new Date("2027-01-05T00:00:00Z"));
  assert.equal(board.clients.find((c) => c.rec.id === a.id)!.overdueCount, 8);
  assert.deepEqual(board.clients[0].activeServices.sort(), ["Automatic Reply and Booking Setup", "Google & Meta Ads", "Sale"]);

  // stage updates and the engagement status roll-up
  const eng = (await C.getEngagement(setup.engagement.id))!;
  const t = (n: number) => new Date(Date.UTC(2026, 11, 21, n));
  let r = await C.updateEngagementStage(eng, { stage: "R1", done: true, hours: 2 }, "delivery", t(1));
  assert.equal(r.ok && r.engagementStatus, "in-progress");
  r = await C.updateEngagementStage((await C.getEngagement(eng.id))!, { stage: "R2", blocker: "waiting on client to accept the Cal.com invite" }, "delivery", t(2));
  assert.equal(r.ok && r.engagementStatus, "blocked");
  const bad = await C.updateEngagementStage((await C.getEngagement(eng.id))!, { stage: "R2", blocker: "ring 0412 345 678" }, "delivery", t(3));
  assert.equal(bad.ok, false, "a phone number in a blocker is refused");
  assert.equal(rows(`SELECT "Blocker" FROM "EngagementStages" WHERE "EngagementId"=? AND "Stage"='R2'`, eng.id)[0].Blocker, "waiting on client to accept the Cal.com invite", "a refused update changes nothing");
  assert.equal((await C.updateEngagementStage((await C.getEngagement(eng.id))!, { stage: "R2", note: "mail sam@example.test" }, "delivery", t(3))).ok, false);
  r = await C.updateEngagementStage((await C.getEngagement(eng.id))!, { stage: "R2", blocker: "", done: true, evidenceUrl: "https://example.test/booking-test" }, "delivery", t(4));
  assert.equal(r.ok && r.engagementStatus, "in-progress", "blocker cleared");
  for (const [i, stage] of ["R3", "R4", "R5"].entries()) r = await C.updateEngagementStage((await C.getEngagement(eng.id))!, { stage, done: true }, "delivery", t(5 + i));
  assert.equal(r.ok && r.engagementStatus, "in-progress", "R6 still open");
  r = await C.updateEngagementStage((await C.getEngagement(eng.id))!, { stage: "R6", done: true }, "delivery", t(9));
  assert.equal(r.ok && r.engagementStatus, "delivered", "every stage done");
  assert.equal(rows(`SELECT "Status" FROM "Engagements" WHERE "id"=?`, eng.id)[0].Status, "delivered");
  const stageLog = rows(`SELECT "Summary","Type","EngagementId" FROM "ClientActivity" WHERE "ClientId"=? AND "Type"='stage'`, a.id).map((x) => String(x.Summary));
  assert.ok(stageLog.some((s) => /Automatic Reply and Booking Setup R2 Booking link built: .*blocker set/.test(s)), "stage changes are logged");
  assert.ok(stageLog.some((s) => /delivered: every stage is done/.test(s)));
  assert.ok(!stageLog.some((s) => /example\.test|0412/.test(s)), "the log never holds the evidence link or contact details");
  assert.deepEqual((await C.listOverdue(new Date("2027-01-05T00:00:00Z"))).map((o) => o.service).filter((s) => s === "setup"), [], "a delivered engagement is not overdue");
  r = await C.updateEngagementStage((await C.getEngagement(eng.id))!, { stage: "R6", done: false }, "delivery", t(10));
  assert.equal(r.ok && r.engagementStatus, "in-progress", "reopening a stage reopens the engagement");

  // monthly service: never "delivered", and a new month adds a cycle row once
  const adsEng = (await C.getEngagement(ads.engagement.id))!;
  for (const stage of ids("ads")) r = await C.updateEngagementStage((await C.getEngagement(adsEng.id))!, { stage, done: true }, "ceo", t(11));
  assert.equal(r.ok && r.engagementStatus, "in-progress");
  const jan1 = new Date("2027-01-04T00:00:00Z");
  const c1 = await C.startMonthlyCycle((await C.getEngagement(adsEng.id))!, "ceo", jan1);
  assert.deepEqual(c1.ok && [c1.stage, c1.created], ["M1-2027-01", true]);
  const c2 = await C.startMonthlyCycle((await C.getEngagement(adsEng.id))!, "ceo", jan1);
  assert.deepEqual(c2.ok && [c2.stage, c2.created], ["M1-2027-01", false], "safe to call again");
  assert.equal((await C.startMonthlyCycle((await C.getEngagement(eng.id))!, "ceo", jan1)).ok, false, "a one-off has no cycles");

  // notes
  const n0 = count("ClientActivity");
  assert.equal((await C.addNote(a2, "call", "Scope call held, budget agreed", "ceo", start)).ok, true);
  assert.equal((await C.addNote(a2, "status", "x", "ceo")).ok, false, "type is call, email, note or payment");
  assert.equal((await C.addNote(a2, "note", "", "ceo")).ok, false);
  assert.equal((await C.addNote(a2, "note", "their homeowner is sam@example.test", "ceo")).ok, false);
  assert.equal(count("ClientActivity"), n0 + 1);

  // pipeline and MRR from the store
  assert.equal((await C.updateClientFields(a2, { monthlyValue: 1650 }, "ceo")).ok, true);
  const b = await C.createClient({ business: "Test HVAC Pty", trade: "hvac", status: "active", monthlyValue: 990 }, "ceo", start);
  assert.equal(b.ok, true);
  assert.equal((await C.loadBoard()).mrr, 990, "a call-booked client adds no MRR");
  await C.setClientStatus((await C.getClient(a.id))!, "active", {}, "ceo");
  const live = await C.loadBoard();
  assert.equal(live.mrr, 2640);
  assert.equal(live.counts.active, 2);
  await C.setClientStatus((await C.getClient(a.id))!, "lost", { note: "went with another provider" }, "ceo");
  const lost = await C.loadBoard(new Date("2027-01-05T00:00:00Z"));
  assert.equal(lost.mrr, 990);
  assert.equal(lost.counts.lost, 1);
  assert.equal(lost.overdue.filter((o) => o.clientId === a.id).length, 0, "a lost client has nothing overdue");
  assert.equal(lost.overdue.length, 3, "the active client's sale stages S2, S3 and S5 are still overdue");
}

// ===== 8. agent tools: roles, audit log, no secrets or contact details
{
  const { db, raw } = sqliteD1();
  setD1ForTests(db as never);
  const rows = (sql: string, ...p: unknown[]) => raw.prepare(sql).all(...p) as Record<string, unknown>[];

  assert.equal((await runTool("clients.create", "delivery", { business: "Tool Test Pty", trade: "solar" })).status, 403, "ceo only");
  assert.equal((await runTool("clients.create", "ceo", { business: "Tool Test Pty" })).status, 400, "trade required");
  const created = await runTool("clients.create", "ceo", { business: "Tool Test Pty", trade: "solar", source: "referral" });
  assert.equal(created.status, 200);
  const made = created.body as { id: string; code: string; status: string; saleEngagementId: string };
  assert.equal(made.status, "lead");
  assert.match(made.code, /^C-[A-Z2-9]{6}$/);
  assert.equal((await runTool("clients.create", "ceo", { business: "tool test pty", trade: "solar" })).status, 409);

  const list = (await runTool("clients.list", "website", {})).body as { count: number; mrr: number; clients: { code: string; business: string }[] };
  assert.equal(list.count, 1, "any role may read");
  assert.equal(list.clients[0].business, "Tool Test Pty");
  assert.equal(((await runTool("clients.list", "website", { status: "active" })).body as { count: number }).count, 0);
  // The full record (contact details, money, notes) only for the roles that work with clients.
  for (const role of ["ceo", "client_relations", "delivery"] as const) {
    assert.equal((await runTool("clients.get", role, { clientId: made.code })).status, 200, `${role}: by display code`);
  }
  for (const role of ["aeo_expert", "acquisition", "website", "sop", "writing"] as const) {
    assert.equal((await runTool("clients.get", role, { clientId: made.code })).status, 403, `${role} may not read the full client record`);
  }
  assert.equal((await runTool("clients.get", "delivery", { clientId: "C-NOPE99" })).status, 404);

  assert.equal((await runTool("clients.engage", "delivery", { clientId: made.id, service: "setup" })).status, 403, "ceo only");
  const eng = await runTool("clients.engage", "ceo", { clientId: made.id, service: "setup", price: 990, startDate: "2026-01-05T09:00:00+11:00" });
  assert.equal(eng.status, 200);
  const engBody = eng.body as { engagementId: string; stages: number; targetDate: string };
  assert.equal(engBody.stages, 6);
  assert.equal(engBody.targetDate, "2026-01-19T13:00:00.000Z", "Monday 5 Jan + 10 business days = Monday 19 Jan; the tool reads the real clock, so this start is well in the past");
  assert.equal((await runTool("clients.engage", "ceo", { clientId: made.id, service: "setup" })).status, 409);
  assert.equal((await runTool("clients.engage", "ceo", { clientId: made.id, service: "bogus" })).status, 400);

  assert.equal((await runTool("clients.stage", "website", { engagementId: engBody.engagementId, stage: "R1", done: true })).status, 403);
  const ticked = await runTool("clients.stage", "delivery", { engagementId: engBody.engagementId, stage: "R1", done: true, hours: 1.5, note: "invites accepted" });
  assert.equal(ticked.status, 200);
  assert.equal((ticked.body as { engagementStatus: string }).engagementStatus, "in-progress");
  assert.equal((await runTool("clients.stage", "delivery", { engagementId: engBody.engagementId, stage: "R2", note: "ring sam on 0412 345 678" })).status, 400, "no phone numbers");
  assert.equal((await runTool("clients.stage", "delivery", { engagementId: "nope", stage: "R2", done: true })).status, 404);

  assert.equal((await runTool("clients.status", "website", { clientId: made.id, status: "active" })).status, 403);
  const moved = await runTool("clients.status", "delivery", { clientId: made.id, status: "onboarding", note: "paid", monthlyValue: 990, nextAction: "Send onboarding" });
  assert.equal(moved.status, 200);
  assert.deepEqual(moved.body, { from: "lead", to: "onboarding", logged: true });
  assert.equal((await runTool("clients.status", "delivery", { clientId: made.id, status: "onboarding" })).status, 409);
  assert.equal((await runTool("clients.status", "delivery", { clientId: made.id, status: "nonsense" })).status, 400);

  assert.equal((await runTool("clients.note", "delivery", { clientId: made.id, type: "call", summary: "Walkthrough booked" })).status, 200);
  assert.equal((await runTool("clients.note", "delivery", { clientId: made.id, type: "call", summary: "ring 0412 345 678" })).status, 400);
  const overdue = (await runTool("clients.overdue", "website", {})).body as { count: number };
  assert.ok(overdue.count > 0, "stages seeded in the past are overdue");

  const got = JSON.stringify((await runTool("clients.get", "client_relations", { clientId: made.id })).body);
  assert.match(got, /Walkthrough booked/);
  assert.match(got, /"Status":"onboarding"/);

  const logged = rows(`SELECT "Tool","Role","Ok" FROM "AgentLog"`).filter((x) => String(x.Tool).startsWith("clients."));
  for (const tool of ["clients.create", "clients.engage", "clients.stage", "clients.status", "clients.note"]) assert.ok(logged.some((x) => x.Tool === tool && x.Ok === 1), `${tool} is in the agent log`);
  assert.ok(!JSON.stringify(rows(`SELECT * FROM "AgentLog"`)).includes("0412"), "the agent log holds no phone number");
}

console.log("clients test passed");
