/**
 * Offline regression for the Founding Offer count (Terms clause 20, Option 1): hashing, classification,
 * cancellation versus no-show, the 60-day window and paused days, the Sydney midnight edge, idempotency,
 * signature checks, the webhook route on an in-memory D1, the agent tools and the PII-free count list.
 * Nothing leaves the process.
 *
 *   npm run founding:test
 */
import assert from "node:assert/strict";
import { createHmac } from "node:crypto";
import { readFileSync } from "node:fs";
import { createRequire } from "node:module";
import nodemailer from "nodemailer";
import { NextRequest } from "next/server";
import { MIGRATION } from "./d1-schema";

Object.assign(process.env, { CRM_BACKEND: "d1", ZOHO_SMTP_PASS: "fake", NOTIFY_TO: "founder@example.test", AGENT_TOKEN_CEO: "x".repeat(30), AGENT_TOKEN_DELIVERY: "y".repeat(30) });
const mails: { to: string; subject: string; text: string; from?: string; replyTo?: string }[] = [];
(nodemailer as unknown as { createTransport: unknown }).createTransport = () => ({
  sendMail: async (m: { to: string; subject: string; text: string; from?: string; replyTo?: string }) => {
    mails.push({ to: m.to, subject: m.subject, text: m.text, from: m.from, replyTo: m.replyTo });
    return { messageId: "fake" };
  },
});

const F = await import("../src/lib/founding");
const { setD1ForTests } = await import("../src/lib/d1");
const S = await import("../src/lib/foundingStore");
const { runTool } = await import("../src/lib/agentTools");
const { POST } = await import("../src/app/api/founding-webhook/[clientId]/route");
const { default: CountPage } = await import("../src/app/count/[token]/page");
const Meta = await import("../src/lib/metaLeads");
const MetaRoute = await import("../src/app/api/founding-meta/route");

type Stmt = { bind(...v: unknown[]): Stmt; all<T>(): Promise<{ results: T[] }>; run(): Promise<unknown>; exec(): unknown };
const { DatabaseSync } = createRequire(import.meta.url)("node:sqlite") as { DatabaseSync: new (p: string) => { exec(s: string): void; prepare(s: string): { all(...p: unknown[]): unknown[]; run(...p: unknown[]): unknown } } };
function sqliteD1() {
  const raw = new DatabaseSync(":memory:");
  raw.exec(readFileSync(MIGRATION, "utf8"));
  raw.exec(readFileSync("migrations/0014_founding_visits.sql", "utf8"));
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

// ===== 1. normalise and hash
{
  assert.equal(F.normaliseEmail("  Sam@Example.TEST "), "sam@example.test");
  assert.equal(F.normalisePhone("+61 412 345 678"), "412345678");
  assert.equal(F.normalisePhone("0412 345 678"), "412345678");
  assert.equal(F.normalisePhone("0061412345678"), "412345678");
  assert.equal(F.normalisePhone("123"), "");
  assert.equal(F.normaliseAddress("Unit 3, 12 Smith St.", "2000"), F.normaliseAddress("3/12 smith street", "2000").replace("3/12", "3 12").replace(/^3 12/, "3 12"), "street abbreviations unify");
  const a = F.hashValue("s1", "email", "sam@example.test");
  assert.match(a, /^[0-9a-f]{64}$/);
  assert.equal(a, F.hashValue("s1", "email", "sam@example.test"), "stable");
  assert.notEqual(a, F.hashValue("s2", "email", "sam@example.test"), "salted");
  assert.notEqual(a, F.hashValue("s1", "phone", "sam@example.test"), "kind separates");
  assert.equal(F.hashValue("s1", "email", ""), "", "nothing to hash");
  const h1 = F.hashIdentity("s", { email: "A@x.test", phone: "0412 345 678", address: "12 Smith St", postcode: "2000" });
  const h2 = F.hashIdentity("s", { email: " a@X.test", phone: "+61412345678", address: "12 smith street", postcode: "2000" });
  assert.deepEqual(h1, h2);
  assert.ok(!JSON.stringify(h1).includes("smith"));
}

// ===== 2. window: 60 days, paused days, Sydney midnight edge (including a DST change)
{
  // Start 1 Mar 2027 (AEDT, +11). Day 1 is 1 Mar, day 60 is 29 Apr, the window ends at 00:00 Sydney on 30 Apr (AEST, +10).
  const start = "2027-03-01T03:00:00+11:00";
  const end = F.windowEnd(start, 0);
  assert.equal(end.toISOString(), "2027-04-29T14:00:00.000Z", "00:00 30 Apr AEST = 14:00Z 29 Apr");
  assert.equal(F.sydneyDate(end), "2027-04-30");
  assert.equal(F.windowEnd(start, 5).toISOString(), "2027-05-04T14:00:00.000Z", "5 paused days push it out 5 days");
  assert.equal(F.windowStart(start).toISOString(), "2027-02-28T13:00:00.000Z", "day 1 starts at Sydney midnight (AEDT)");
  // An evening start in UTC that is already the next day in Sydney.
  assert.equal(F.sydneyDate("2027-03-01T14:30:00Z"), "2027-03-02");
  const c = { StartDate: start, PausedDays: 0 };
  const at = (iso: string) => ({ Status: "counted" as const, BookingRef: iso, BookedAt: iso });
  assert.equal(F.inWindow(at("2027-04-29T13:59:59Z"), c), true, "one second before midnight on day 60 counts");
  assert.equal(F.inWindow(at("2027-04-29T14:00:00Z"), c), false, "midnight and later does not");
  assert.equal(F.inWindow(at("2027-02-28T12:59:59Z"), c), false, "before day 1 does not");
  assert.equal(F.inWindow(at("2027-04-29T14:00:00Z"), { ...c, PausedDays: 1 }), true, "a paused day extends the window");
  assert.equal(F.summarise([], c, new Date("2027-04-29T13:59:59Z")).closed, false);
  assert.equal(F.summarise([], c, new Date("2027-04-29T14:00:00Z")).closed, true);
}

// ===== 3. classification
// Postcode must never be stored. Random fields (ids, salted hashes, timestamps) can contain "2150" by chance,
// so check the key names and the values of every other column, not a substring of the whole row.
const RANDOM_COL = /hash|^id$|time$|at$/i;
function assertNoPostcode(rows: Record<string, unknown>[], label: string) {
  for (const r of rows)
    for (const [k, v] of Object.entries(r)) {
      assert.ok(!/postcode/i.test(k), `${label}: no postcode column (${k})`);
      if (!RANDOM_COL.test(k) && v != null) assert.ok(!String(v).includes("2150"), `${label}: ${k} holds no postcode value`);
    }
}

const scope = { Trade: "solar,battery", Areas: JSON.stringify(["Parramatta", "2150", "Blacktown"]), StartDate: "2027-03-01T00:00:00+11:00", PausedDays: 0 };
const ev = (o: Partial<ReturnType<typeof base>> = {}) => ({ ...base(), ...o });
function base() {
  return { bookingRef: "r1", bookedAt: "2027-03-05T01:00:00Z", visitAt: "2027-03-10T01:00:00Z", suburb: "Parramatta", postcode: "2150", source: "facebook/paid/spring", trade: "solar", hashes: { personHash: "", phoneHash: "", propertyHash: "" } };
}
{
  assert.deepEqual(F.classifyBooking(ev(), scope, []), { status: "counted" });
  assert.equal(F.classifyBooking(ev({ suburb: "Penrith", postcode: "2750" }), scope, []).reason, "out_of_area");
  assert.equal(F.classifyBooking(ev({ suburb: "Elsewhere", postcode: "2150" }), scope, []).status, "counted", "a listed postcode is enough");
  assert.equal(F.classifyBooking(ev({ suburb: " blacktown ", postcode: "" }), scope, []).status, "counted", "suburb match is case and space tolerant");
  assert.equal(F.classifyBooking(ev({ suburb: "", postcode: "" }), scope, []).reason, "out_of_area", "unverifiable area is held out");
  assert.equal(F.classifyBooking(ev({ trade: "hvac" }), scope, []).reason, "out_of_trade");
  assert.equal(F.classifyBooking(ev({ trade: "Solar panels" }), scope, []).status, "counted");
  assert.equal(F.classifyBooking(ev({ source: "" }), scope, []).reason, "not_from_ads");
  assert.equal(F.classifyBooking(ev({ source: "google/cpc" }), scope, []).reason, "not_from_ads");
  assert.equal(F.classifyBooking(ev({ source: "ig/paid" }), scope, []).status, "counted");
  assert.equal(F.classifyBooking(ev({ source: "" }), { ...scope, Options: JSON.stringify({ requireAdSource: false }) }, []).status, "counted", "ad rule is configurable");
  const h = { personHash: "P", phoneHash: "T", propertyHash: "A" };
  const prior = [{ BookingRef: "old", Status: "counted" as const, PersonHash: "P", PhoneHash: "T", PropertyHash: "A" }];
  assert.equal(F.classifyBooking(ev({ hashes: h }), scope, prior).reason, "repeat");
  assert.equal(F.classifyBooking(ev({ hashes: { ...h, personHash: "Z", phoneHash: "Z" } }), scope, prior).reason, "repeat", "same property alone");
  assert.equal(F.classifyBooking(ev({ hashes: { personHash: "P", phoneHash: "", propertyHash: "" } }), scope, prior).reason, "repeat", "same person alone");
  assert.equal(F.classifyBooking(ev({ hashes: { personHash: "Z", phoneHash: "Z", propertyHash: "Z" } }), scope, prior).status, "counted");
  assert.equal(F.classifyBooking(ev({ hashes: h }), scope, [{ ...prior[0], Status: "cancelled" }]).status, "counted", "a cancelled earlier booking does not make a repeat");
  assert.equal(F.classifyBooking(ev({ hashes: h }), scope, [{ ...prior[0], BookingRef: "r1" }]).status, "counted", "never a repeat of itself");
  assert.equal(F.classifyBooking(ev(), scope, prior).status, "counted", "no hashes (hashing off): never an automatic repeat");
}

// ===== 4. cancellation versus no-show
{
  const visitAt = "2027-03-10T01:00:00Z";
  assert.equal(F.applyCancellation("counted", { at: "2027-03-09T00:00:00Z", visitAt, byClient: false })?.status, "cancelled");
  assert.equal(F.applyCancellation("counted", { at: "2027-03-09T00:00:00Z", visitAt, byClient: false })?.reason, "homeowner_cancelled");
  assert.equal(F.applyCancellation("counted", { at: "2027-03-09T00:00:00Z", visitAt, byClient: null })?.status, "cancelled", "unknown canceller treated as homeowner");
  assert.equal(F.applyCancellation("counted", { at: "2027-03-09T00:00:00Z", visitAt, byClient: true })?.status, "counted", "client cancels: still counts");
  assert.equal(F.applyCancellation("counted", { at: "2027-03-10T03:00:00Z", visitAt, byClient: false })?.status, "counted", "no-show after the visit time still counts");
  assert.equal(F.applyCancellation("excluded", { at: "2027-03-09T00:00:00Z", visitAt, byClient: false }), null, "excluded stays excluded");
  assert.equal(F.applyCancellation("cancelled", { at: "2027-03-09T00:00:00Z", visitAt, byClient: false }), null);
}

// ===== 5. signature
{
  const raw = '{"a":1}';
  const sig = createHmac("sha256", "sec").update(raw).digest("hex");
  assert.equal(F.verifySignature(raw, sig, "sec"), true);
  assert.equal(F.verifySignature(raw, sig.toUpperCase(), "sec"), true);
  assert.equal(F.verifySignature(raw, sig, "other"), false);
  assert.equal(F.verifySignature(raw + " ", sig, "sec"), false);
  assert.equal(F.verifySignature(raw, null, "sec"), false);
  assert.equal(F.verifySignature(raw, "abc", "sec"), false, "wrong length");
  assert.equal(F.verifySignature(raw, sig, ""), false);
}

// ===== 6. parseBooking: hashing off by default, no PII in the result
{
  const payload = {
    uid: "bk1",
    startTime: "2027-03-10T01:00:00Z",
    createdAt: "2027-03-05T01:00:00Z",
    attendees: [{ email: "Sam@Example.test", phoneNumber: "0412345678" }],
    organizer: { email: "owner@client.test" },
    responses: { suburb: { value: "Parramatta" }, postcode: { value: "2150" }, address: { value: "12 Smith St" }, service: { value: "solar" }, utm_source: { value: "Facebook" }, utm_medium: { value: "paid" }, utm_campaign: { value: "spring" } },
  };
  const off = F.parseBooking(payload, "salt")!;
  assert.deepEqual(off.event.hashes, { personHash: "", phoneHash: "", propertyHash: "" });
  assert.equal(off.event.source, "facebook/paid/spring");
  assert.equal(off.event.postcode, "2150");
  const on = F.parseBooking(payload, "salt", true)!;
  assert.match(on.event.hashes.personHash, /^[0-9a-f]{64}$/);
  for (const parsed of [off, on]) {
    const j = JSON.stringify(parsed);
    for (const pii of ["sam@example", "0412", "412345678", "smith", "owner@client"]) assert.ok(!j.toLowerCase().includes(pii), `parsed booking holds no ${pii}`);
  }
  assert.equal(F.parseBooking({ ...payload, uid: "" }, "s"), null);
  assert.equal(F.parseBooking({ ...payload, cancelledBy: "owner@client.test" }, "s")!.cancelledByClient, true);
  assert.equal(F.parseBooking({ ...payload, cancelledBy: "sam@example.test" }, "s")!.cancelledByClient, false);
  assert.equal(F.parseBooking(payload, "s")!.cancelledByClient, null);
}

// ===== 7. route, store, tools, page (in-memory D1)
{
  const { db, raw } = sqliteD1();
  setD1ForTests(db as never);
  assert.equal(S.foundingReady(), true);

  const created = await runTool("founding.create", "ceo", { business: "Test Solar Pty", trade: "solar,battery", areas: ["Parramatta", "2150"], startDate: "2027-03-01T09:00:00+11:00", target: 3, repeatHashing: true });
  assert.equal(created.status, 200);
  const made = created.body as { id: string; webhookPath: string; viewPath: string };
  assert.equal(made.webhookPath, `/api/founding-webhook/${made.id}`);
  assert.match(made.viewPath, /^\/count\/[A-Za-z0-9_-]{32,}$/);
  const row = raw.prepare(`SELECT * FROM "FoundingClients"`).all()[0] as Record<string, string>;
  assert.ok(row.WebhookSecret.length >= 40 && row.Salt.length >= 20 && row.ViewToken.length >= 32);
  assert.ok(!JSON.stringify(created.body).includes(row.WebhookSecret), "secret never returned");
  assert.ok(!JSON.stringify(raw.prepare(`SELECT * FROM "AgentLog"`).all()).includes(row.WebhookSecret), "secret never logged");
  assert.equal((await runTool("founding.create", "delivery", { business: "x", trade: "y", areas: ["z"] })).status, 403, "ceo only");
  assert.equal((await runTool("founding.create", "ceo", { business: "x" })).status, 400);
  const secret = row.WebhookSecret;

  let n = 0;
  const send = async (triggerEvent: string, payload: Record<string, unknown>, opts: { secret?: string; sign?: boolean; id?: string } = {}) => {
    const body = JSON.stringify({ triggerEvent, payload });
    const sig = opts.sign === false ? "" : createHmac("sha256", opts.secret ?? secret).update(body).digest("hex");
    const req = new NextRequest(`https://example.test/api/founding-webhook/${made.id}`, { method: "POST", body, headers: { "x-cal-signature-256": sig, "content-type": "application/json" } });
    const res = await POST(req, { params: Promise.resolve({ clientId: opts.id ?? made.id }) });
    return { status: res.status, body: (await res.json()) as Record<string, unknown> };
  };
  const booking = (uid: string, o: Record<string, unknown> = {}, resp: Record<string, string> = {}) => ({
    uid,
    startTime: "2027-03-20T01:00:00Z",
    createdAt: `2027-03-0${(++n % 8) + 1}T01:00:00Z`,
    attendees: [{ email: `person${uid}@example.test`, name: "Real Name", phoneNumber: `04000000${String(n).padStart(2, "0")}` }],
    organizer: { email: "owner@client.test" },
    responses: { suburb: { value: "Parramatta" }, postcode: { value: "2150" }, address: { value: `${n} Unique St` }, service: { value: "solar" }, utm_source: { value: "facebook" }, ...Object.fromEntries(Object.entries(resp).map(([k, v]) => [k, { value: v }])) },
    ...o,
  });

  // signature and routing
  assert.equal((await send("BOOKING_CREATED", booking("u1"), { sign: false })).status, 401);
  assert.equal((await send("BOOKING_CREATED", booking("u1"), { secret: "wrong" })).status, 401);
  assert.equal((await send("BOOKING_CREATED", booking("u1"), { id: "recNOPE" })).status, 404);
  assert.equal((await send("PING", {})).status, 200);
  assert.equal((await send("BOOKING_CREATED", { startTime: "2027-03-20T01:00:00Z" })).status, 400);
  assert.equal(mails.length, 0);

  // create, idempotent, classified
  assert.deepEqual((await send("BOOKING_CREATED", booking("u1"))).body, { ok: true, action: "created", counted: true });
  assert.equal((await send("BOOKING_CREATED", booking("u1"))).body.action, "duplicate", "same uid twice: no second row");
  assert.equal((raw.prepare(`SELECT count(*) n FROM "FoundingVisits"`).all()[0] as { n: number }).n, 1);
  const out = await send("BOOKING_CREATED", booking("u2", {}, { suburb: "Penrith", postcode: "2750" }));
  assert.equal(out.body.reason, "out_of_area");
  const fromAds = await send("BOOKING_CREATED", booking("u3", {}, { utm_source: "" }));
  assert.equal(fromAds.body.reason, "not_from_ads");
  // repeat by property (hashing on for this client): same address, different email
  const rep = booking("u4");
  (rep.responses as Record<string, { value: string }>).address = { value: "1 unique st" };
  const first = await send("BOOKING_CREATED", { ...booking("u3b"), responses: { ...booking("u3b").responses, address: { value: "1 Unique Street" } } });
  assert.equal(first.body.counted, true);
  assert.equal((await send("BOOKING_CREATED", rep)).body.reason, "repeat");

  // cancellation by homeowner before the visit; a no-show (cancel after) stays counted; client cancel stays counted
  assert.equal((await send("BOOKING_CANCELLED", { ...booking("u1"), cancelledBy: "personu1@example.test" })).body.action, "cancelled");
  assert.equal((await send("BOOKING_CANCELLED", { ...booking("u1"), cancelledBy: "personu1@example.test" })).body.action, "already_not_counted", "cancel is idempotent");
  assert.equal((await send("BOOKING_CANCELLED", booking("nope"))).body.action, "unknown_booking");

  // reschedule moves VisitAt and keeps the count; a reschedule from an old uid re-keys the row
  await send("BOOKING_CREATED", booking("u5"));
  assert.equal((await send("BOOKING_RESCHEDULED", { ...booking("u5"), startTime: "2027-03-25T01:00:00Z" })).body.action, "rescheduled");
  assert.equal((await send("BOOKING_RESCHEDULED", { ...booking("u5new"), rescheduleUid: "u5", startTime: "2027-03-26T01:00:00Z" })).body.action, "rescheduled");
  const refs = (raw.prepare(`SELECT "BookingRef" r FROM "FoundingVisits"`).all() as { r: string }[]).map((x) => x.r);
  assert.ok(refs.includes("u5new") && !refs.includes("u5"));
  // no-show: the visit time is in the past when the cancel arrives
  await send("BOOKING_CREATED", booking("u6", { startTime: "2020-01-01T00:00:00Z" }));
  assert.equal((await send("BOOKING_CANCELLED", { ...booking("u6"), cancelledBy: "x@example.test" })).body.action, "kept_counted");
  await send("BOOKING_CREATED", booking("u7"));
  assert.equal((await send("BOOKING_CANCELLED", { ...booking("u7"), cancelledBy: "owner@client.test" })).body.action, "kept_counted", "client cancel still counts");

  // no PII in storage
  const onRows = raw.prepare(`SELECT * FROM "FoundingVisits"`).all() as Record<string, unknown>[];
  const dump = JSON.stringify(onRows).toLowerCase();
  for (const pii of ["@example.test", "real name", "04000000", "unique st"]) assert.ok(!dump.includes(pii), `stored visits hold no "${pii}"`);
  assert.ok(dump.includes("personhash"), "hashing on: hashes stored");
  const onCols = raw.prepare(`PRAGMA table_info("FoundingVisits")`).all() as { name: string }[];
  assert.ok(!onCols.some((c) => c.name.toLowerCase() === "postcode"), "FoundingVisits has no postcode column");
  assertNoPostcode(onRows, "hashing on");

  // count: u3b, u5new, u6, u7 counted = 4 >= target 3, so the owner was told once and the client never
  const target = mails.filter((m) => /reached/.test(m.subject));
  assert.equal(target.length, 1, "one internal notice when the target is reached");
  assert.equal(target[0].to, "founder@example.test");
  assert.ok(mails.every((m) => m.to === "founder@example.test"), "no email to anyone but the owner");

  // agent tools
  const count = (await runTool("founding.count", "website", { clientId: made.id })).body as { list: Record<string, string>[]; summary: { counted: number; target: number }; notCounted: { visitId: string; ref: string; status: string; reason: string }[] };
  assert.equal(count.summary.counted, 4);
  for (const item of count.list) assert.deepEqual(Object.keys(item).sort(), ["date", "ref", "suburb"], "count list is date, ref, suburb only");
  assert.match(count.list[0].date, /^\d{4}-\d{2}-\d{2}$/);
  const listAll = JSON.stringify((await runTool("founding.list", "website", {})).body);
  assert.ok(!listAll.includes(secret) && !listAll.includes(row.Salt) && !listAll.includes(row.ViewToken), "list leaks no secret, salt or token");
  assert.equal((await runTool("founding.exclude", "website", { clientId: made.id, reason: "fake", note: "n" })).status, 403);
  const victim = (await runTool("founding.count", "ceo", { clientId: made.id })).body as { countedVisitIds: { visitId: string; ref: string }[] };
  const v = victim.countedVisitIds.find((x) => x.ref === "u7")!;
  assert.equal((await runTool("founding.exclude", "delivery", { clientId: made.id, visitId: v.visitId, reason: "fake", note: "client says not real" })).status, 200);
  assert.equal((await runTool("founding.exclude", "delivery", { clientId: made.id, visitId: v.visitId, reason: "bogus", note: "n" })).status, 400);
  assert.equal((await runTool("founding.exclude", "delivery", { clientId: made.id, visitId: v.visitId, reason: "fake" })).status, 400, "note required");
  assert.equal(((await runTool("founding.count", "ceo", { clientId: made.id })).body as { summary: { counted: number } }).summary.counted, 3);
  assert.equal((await runTool("founding.restore", "delivery", { clientId: made.id, visitId: v.visitId, note: "checked, real" })).status, 200);
  assert.equal(((await runTool("founding.count", "ceo", { clientId: made.id })).body as { summary: { counted: number } }).summary.counted, 4);
  assert.equal(mails.filter((m) => /reached/.test(m.subject)).length, 1, "still at or above the target: no second notice");

  // pause moves the end date
  const before = (raw.prepare(`SELECT "EndDate" e FROM "FoundingClients"`).all()[0] as { e: string }).e;
  assert.equal((await runTool("founding.pause", "delivery", { clientId: made.id, days: 3, note: "client paused their ad account" })).status, 200);
  const after = (raw.prepare(`SELECT "EndDate" e, "PausedDays" p FROM "FoundingClients"`).all()[0] as { e: string; p: number });
  assert.equal(new Date(after.e).getTime() - new Date(before).getTime(), 3 * 86400_000);
  assert.equal(after.p, 3);
  assert.equal((await runTool("founding.pause", "delivery", { clientId: made.id, days: 0, note: "n" })).status, 400);

  // client page: noindex metadata, bad token 404, no PII in the render
  const { metadata } = await import("../src/app/count/[token]/page");
  assert.equal((metadata.robots as { index: boolean }).index, false);
  const html = JSON.stringify(await CountPage({ params: Promise.resolve({ token: row.ViewToken }) }));
  assert.ok(html.includes("Test Solar Pty") && html.includes("This list counts bookings. It is not a promise of jobs."));
  assert.ok(!/@example\.test|Real Name|Unique/.test(html));
  await assert.rejects(CountPage({ params: Promise.resolve({ token: "short" }) }), /NEXT_HTTP_ERROR_FALLBACK|NEXT_NOT_FOUND/);
  const robots = (await import("../src/app/robots")).default();
  assert.ok(JSON.stringify(robots.rules).includes("/count/"), "robots disallows /count/");
  const { findBannedClaims } = await import("../src/lib/claims");
  assert.deepEqual(findBannedClaims("This list counts bookings. It is not a promise of jobs."), []);

  // hashing OFF (the default): nothing hashed, nothing stored, repeats are manual
  const off = await runTool("founding.create", "ceo", { business: "Off Co", trade: "solar", areas: ["Parramatta"], startDate: "2027-03-01T09:00:00+11:00" });
  const offId = (off.body as { id: string }).id;
  const offRow = raw.prepare(`SELECT * FROM "FoundingClients" WHERE id = ?`).all(offId)[0] as Record<string, unknown>;
  assert.ok(!offRow.RepeatHashing);
  const offSecret = String(offRow.WebhookSecret);
  const sendOff = async (uid: string) => {
    const body = JSON.stringify({ triggerEvent: "BOOKING_CREATED", payload: { ...booking(uid), attendees: [{ email: "same@example.test", phoneNumber: "0411111111" }], responses: { suburb: { value: "Parramatta" }, postcode: { value: "2150" }, address: { value: "5 Same St" }, utm_source: { value: "fb" } } } });
    const req = new NextRequest("https://example.test/x", { method: "POST", body, headers: { "x-cal-signature-256": createHmac("sha256", offSecret).update(body).digest("hex") } });
    return (await POST(req, { params: Promise.resolve({ clientId: offId }) })).json() as Promise<Record<string, unknown>>;
  };
  assert.equal((await sendOff("o1")).counted, true);
  assert.equal((await sendOff("o2")).counted, true, "same person again is not auto-detected with hashing off");
  const offVisits = raw.prepare(`SELECT * FROM "FoundingVisits" WHERE "FoundingClientId" = ?`).all(offId) as Record<string, unknown>[];
  assert.equal(offVisits.length, 2);
  assertNoPostcode(offVisits, "hashing off");
  for (const r of offVisits) {
    assert.equal(r.PersonHash, null);
    assert.equal(r.PhoneHash, null);
    assert.equal(r.PropertyHash, null);
    assert.ok(!("Postcode" in r), "no postcode column on a stored visit");
  }
  const ov = (await runTool("founding.count", "ceo", { clientId: offId })).body as { countedVisitIds: { visitId: string }[]; list: Record<string, string>[] };
  assert.equal((await runTool("founding.exclude", "delivery", { clientId: offId, visitId: ov.countedVisitIds[1].visitId, reason: "repeat", note: "same person as o1" })).status, 200);
  const ov2 = (await runTool("founding.count", "ceo", { clientId: offId })).body as { summary: { counted: number }; list: Record<string, string>[] };
  assert.equal(ov2.summary.counted, 1, "manual repeat exclusion");
  assert.deepEqual(Object.keys(ov2.list[0]).sort(), ["date", "ref", "suburb"], "postcode is not in the client list");
  setD1ForTests(null);
}

// ===== 8. Meta lead webhook, instant reply, booking match, CAPI, count page numbers, founding.showed (all stubbed: no network)
{
  const { db, raw } = sqliteD1();
  setD1ForTests(db as never);
  Object.assign(process.env, { META_VERIFY_TOKEN: "verify-tok", META_APP_SECRET: "app-secret", META_SYSTEM_USER_TOKEN: "sys-tok", META_CAPI_TOKEN: "capi-tok" });
  for (const k of ["FOUNDING_INSTANT_REPLY", "FOUNDING_SMS", "FOUNDING_CAPI", "FOUNDING_CAPI_DRY_RUN", "META_GRAPH_VERSION"]) delete process.env[k];

  // Stub fetch (Graph lead fetch and Conversions API) and capture every log line: neither may carry personal data.
  const realFetch = globalThis.fetch;
  const calls: { url: string; method: string; body?: string }[] = [];
  let capiMode: "ok" | "500" | "throw" = "ok";
  const PII = { email: "homeowner.one@example.test", phone: "0412345678", name: "Sam Realname" };
  globalThis.fetch = (async (url: string | URL, init?: { method?: string; body?: string }) => {
    const u = String(url);
    calls.push({ url: u, method: init?.method ?? "GET", body: init?.body });
    if (/\/events\?/.test(u)) {
      if (capiMode === "throw") throw new Error("network down");
      return new Response("{}", { status: capiMode === "500" ? 500 : 200 });
    }
    return new Response(JSON.stringify({ id: "x", field_data: [{ name: "full_name", values: [PII.name] }, { name: "email", values: [PII.email] }, { name: "phone_number", values: [PII.phone] }] }), { status: 200 });
  }) as typeof fetch;
  const logs: string[] = [];
  const realLog = console.log;
  const realErr = console.error;
  console.log = (...a: unknown[]) => void logs.push(a.map(String).join(" "));
  console.error = (...a: unknown[]) => void logs.push(a.map(String).join(" "));
  const restore = () => {
    globalThis.fetch = realFetch;
    console.log = realLog;
    console.error = realErr;
  };

  try {
    const mk = async (o: Record<string, unknown>) => {
      const res = await runTool("founding.create", "ceo", { business: "Bright Solar Pty", trade: "solar", areas: ["Parramatta"], startDate: "2027-03-01T09:00:00+11:00", ...o });
      assert.equal(res.status, 200, JSON.stringify(res.body));
      const id = (res.body as { id: string }).id;
      return { id, viewToken: String((raw.prepare(`SELECT "ViewToken" v FROM "FoundingClients" WHERE id = ?`).all(id)[0] as { v: string }).v), secret: String((raw.prepare(`SELECT "WebhookSecret" v FROM "FoundingClients" WHERE id = ?`).all(id)[0] as { v: string }).v) };
    };

    // --- create args and validation
    assert.equal((await runTool("founding.create", "ceo", { business: "x", trade: "y", areas: ["z"], pageId: "abc" })).status, 400, "pageId digits only");
    assert.equal((await runTool("founding.create", "ceo", { business: "x", trade: "y", areas: ["z"], bookingUrl: "http://insecure.example.test/x" })).status, 400, "https booking link only");
    assert.equal((await runTool("founding.create", "ceo", { business: "x", trade: "y", areas: ["z"], replyTo: "not-an-email" })).status, 400);
    assert.equal((await runTool("founding.create", "ceo", { business: "x", trade: "y", areas: ["z"], datasetId: "abc" })).status, 400);
    const A = await mk({ pageId: "1111111111", bookingUrl: "https://cal.example.test/bright/quote-visit", senderName: "Bright Solar", replyTo: "office@bright.example.test", datasetId: "9990001112223" });
    assert.equal((await runTool("founding.create", "ceo", { business: "Other", trade: "solar", areas: ["z"], pageId: "1111111111" })).status, 409, "one client per page");
    const rowA = raw.prepare(`SELECT * FROM "FoundingClients" WHERE id = ?`).all(A.id)[0] as Record<string, string>;
    assert.equal(rowA.PageId, "1111111111");
    assert.equal(rowA.SenderName, "Bright Solar");
    assert.equal(JSON.parse(rowA.Options).datasetId, "9990001112223");

    // --- GET verify
    const get = (q: string) => MetaRoute.GET(new NextRequest(`https://example.test/api/founding-meta?${q}`));
    const ok = await get("hub.mode=subscribe&hub.verify_token=verify-tok&hub.challenge=12345");
    assert.equal(ok.status, 200);
    assert.equal(await ok.text(), "12345", "echoes the challenge");
    assert.equal((await get("hub.mode=subscribe&hub.verify_token=wrong&hub.challenge=12345")).status, 403, "wrong token");
    assert.equal((await get("hub.mode=subscribe&hub.challenge=12345")).status, 403, "no token");
    assert.equal((await get("hub.mode=unsubscribe&hub.verify_token=verify-tok&hub.challenge=1")).status, 403, "wrong mode");
    const saved = process.env.META_VERIFY_TOKEN;
    delete process.env.META_VERIFY_TOKEN;
    assert.equal((await get("hub.mode=subscribe&hub.verify_token=&hub.challenge=1")).status, 403, "unset token never matches an empty one");
    process.env.META_VERIFY_TOKEN = saved;

    // --- POST: signature, unknown page, idempotency
    const hook = (leadgenId: string, pageId = "1111111111", createdTime?: number) => ({ object: "page", entry: [{ id: pageId, time: 1, changes: [{ field: "leadgen", value: { leadgen_id: leadgenId, page_id: pageId, form_id: "55", ...(createdTime ? { created_time: createdTime } : {}) } }] }] });
    const post = async (body: unknown, opts: { sig?: string | null; secret?: string } = {}) => {
      const raws = JSON.stringify(body);
      const sig = opts.sig === undefined ? `sha256=${createHmac("sha256", opts.secret ?? "app-secret").update(raws).digest("hex")}` : opts.sig;
      const res = await MetaRoute.POST(new NextRequest("https://example.test/api/founding-meta", { method: "POST", body: raws, headers: { ...(sig ? { "x-hub-signature-256": sig } : {}), "content-type": "application/json" } }));
      return { status: res.status, body: (await res.json()) as Record<string, number> };
    };
    const leadsN = () => (raw.prepare(`SELECT count(*) n FROM "FoundingLeads"`).all()[0] as { n: number }).n;
    assert.equal((await post(hook("700001"), { sig: null })).status, 401, "no signature");
    assert.equal((await post(hook("700001"), { sig: "sha256=" + "0".repeat(64) })).status, 401, "wrong signature");
    assert.equal((await post(hook("700001"), { secret: "other-secret" })).status, 401, "signed with another secret");
    assert.equal((await post(hook("700001"), { sig: "garbage" })).status, 401, "malformed header");
    assert.equal(leadsN(), 0, "nothing stored for a bad signature");
    assert.equal(Meta.verifyMetaSignature("{}", `sha256=${createHmac("sha256", "s").update("{}").digest("hex").toUpperCase()}`, "s"), true, "hex case does not matter");

    const unknown = await post(hook("700002", "424242"));
    assert.equal(unknown.status, 200);
    assert.equal(unknown.body.unknownPage, 1);
    assert.equal(leadsN(), 0, "unknown page: nothing stored");
    assert.ok(logs.some((l) => /unknown page/.test(l)), "unknown page is logged");

    // reply flag OFF: lead stored, no Graph fetch, no mail
    const mailsBefore = mails.length;
    const first = await post(hook("700003"));
    assert.deepEqual(first, { status: 200, body: { ok: true, leads: 1, duplicates: 0, unknownPage: 0, replied: 0 } });
    assert.equal((await post(hook("700003"))).body.duplicates, 1, "same leadgen twice: no second row");
    assert.equal(leadsN(), 1);
    assert.equal(calls.length, 0, "reply off: no fetch");
    assert.equal(mails.length, mailsBefore, "reply off: no mail");
    assert.equal((raw.prepare(`SELECT "FirstReplyAt" f FROM "FoundingLeads"`).all()[0] as { f: unknown }).f, null);

    // reply flag ON: stubbed Graph fetch and stubbed mail
    process.env.FOUNDING_INSTANT_REPLY = "1";
    const on = await post(hook("700004"));
    assert.equal(on.body.replied, 1);
    assert.equal(calls.length, 1);
    assert.match(calls[0].url, /^https:\/\/graph\.facebook\.com\/v21\.0\/700004\?access_token=sys-tok$/, "default Graph version, lead fetched by leadgen_id");
    assert.equal(mails.length, mailsBefore + 1);
    const m = mails[mails.length - 1];
    assert.equal(m.to, PII.email);
    assert.match(m.from ?? "", /^Bright Solar </, "installer's brand as the display name");
    assert.equal(m.replyTo, "office@bright.example.test", "reply-to is the installer's email");
    assert.match(m.text, /https:\/\/cal\.example\.test\/bright\/quote-visit\?lead=700004&utm_source=facebook&utm_medium=paid-social/, "booking link carries lead=");
    assert.ok(m.text.includes("Bright Solar") && /Reply|reply/.test(m.text), "identifies the installer, offers a reply");
    assert.ok(!m.text.includes(PII.name), "no homeowner name in the copy");
    const l4 = raw.prepare(`SELECT * FROM "FoundingLeads" WHERE "LeadgenId" = '700004'`).all()[0] as Record<string, string>;
    assert.ok(l4.FirstReplyAt && l4.ReceivedAt, "FirstReplyAt set");
    // a repeat delivery does not reply again
    assert.equal((await post(hook("700004"))).body.replied, 0);
    assert.equal(mails.length, mailsBefore + 1, "no second email for the same lead");
    assert.equal(calls.length, 1, "no second Graph fetch");
    // a configured Graph version is honoured
    process.env.META_GRAPH_VERSION = "v99.0";
    await post(hook("700005"));
    assert.match(calls[calls.length - 1].url, /\/v99\.0\/700005\?/);
    delete process.env.META_GRAPH_VERSION;
    // suppression is still checked
    raw.exec(`INSERT INTO "Suppression" ("id","createdTime","Email") VALUES ('sup1','2026-01-01','${PII.email}')`);
    const supBefore = mails.length;
    const sup = await post(hook("700006"));
    assert.equal(sup.body.replied, 0, "suppressed address gets nothing");
    assert.equal(mails.length, supBefore);
    assert.equal((raw.prepare(`SELECT "FirstReplyAt" f FROM "FoundingLeads" WHERE "LeadgenId" = '700006'`).all()[0] as { f: unknown }).f, null);
    raw.exec(`DELETE FROM "Suppression"`);
    // a client with no booking link is not replied to
    await mk({ pageId: "2222222222", senderName: "No Link Co" });
    const noLink = await post(hook("700007", "2222222222"));
    assert.equal(noLink.body.replied, 0);
    // SMS: flag off = provider untouched; on = the provider is used (NullProvider logs a dry run only)
    const smsSent: { to: string; text: string }[] = [];
    Meta.setSmsProviderForTests({ send: async (to, text) => (smsSent.push({ to, text }), { ok: true }) });
    await post(hook("700008"));
    assert.equal(smsSent.length, 0, "FOUNDING_SMS off: no SMS");
    process.env.FOUNDING_SMS = "1";
    await post(hook("700009"));
    assert.equal(smsSent.length, 1);
    assert.match(smsSent[0].text, /lead=700009/);
    Meta.setSmsProviderForTests(null);
    const nullBefore = logs.length;
    await post(hook("700010"));
    assert.ok(logs.slice(nullBefore).some((l) => /\[founding-sms\] dry run/.test(l)), "NullProvider logs a dry run");
    assert.equal((await Meta.NullProvider.send(PII.phone, "text", "x")).ok, false);
    delete process.env.FOUNDING_SMS;

    // --- storage and logs hold no email, phone or name
    const dumpTables = ["FoundingLeads", "FoundingVisits", "FoundingClients", "Messages", "AgentLog"].map((tb) => JSON.stringify(raw.prepare(`SELECT * FROM "${tb}"`).all())).join("\n");
    const everything = (dumpTables + "\n" + logs.join("\n")).toLowerCase();
    for (const pii of [PII.email, PII.phone, "412345678", PII.name, "sam realname", "homeowner.one"]) assert.ok(!everything.includes(pii.toLowerCase()), `nothing stored or logged holds "${pii}"`);
    const msgRows = raw.prepare(`SELECT "To" t, "Body" b FROM "Messages"`).all() as { t: string; b: string }[];
    assert.ok(msgRows.some((r) => r.t === "lead:700004"), "the mail ledger is keyed by the lead, not the address");
    const leadCols = (raw.prepare(`PRAGMA table_info("FoundingLeads")`).all() as { name: string }[]).map((c) => c.name);
    assert.deepEqual(leadCols.filter((c) => !["id", "createdTime", "extra"].includes(c)), ["FoundingClientId", "LeadgenId", "PageId", "ReceivedAt", "FirstReplyAt", "BookedAt", "Note"]);

    // --- claims: the email and the SMS copy
    const { findBannedClaims } = await import("../src/lib/claims");
    const link = "https://cal.example.test/bright/quote-visit?lead=700004&utm_source=facebook&utm_medium=paid-social";
    for (const brand of ["Bright Solar", "Sunny Side Solar and Battery Pty Ltd"]) {
      const em = Meta.instantReplyEmail(brand, link);
      assert.deepEqual(findBannedClaims(`${em.subject}\n${em.text}`), [], "instant reply email passes the claims gate");
      assert.deepEqual(findBannedClaims(Meta.instantReplySms(brand, link)), [], "instant reply SMS passes the claims gate");
    }

    // --- booking match and CAPI. Leads for client A, then Cal.com bookings carrying lead=<id>
    const send = async (c: { id: string; secret: string }, uid: string, leadAnswer: string | null, createdAt: string) => {
      const payload = { uid, startTime: "2027-03-20T01:00:00Z", createdAt, attendees: [{ email: `p${uid}@example.test` }], organizer: { email: "owner@client.test" }, responses: { suburb: { value: "Parramatta" }, postcode: { value: "2150" }, utm_source: { value: "facebook" }, ...(leadAnswer ? { lead: { value: leadAnswer } } : {}) } };
      const body = JSON.stringify({ triggerEvent: "BOOKING_CREATED", payload });
      const req = new NextRequest("https://example.test/x", { method: "POST", body, headers: { "x-cal-signature-256": createHmac("sha256", c.secret).update(body).digest("hex") } });
      const res = await POST(req, { params: Promise.resolve({ clientId: c.id }) });
      return { status: res.status, body: (await res.json()) as Record<string, unknown> };
    };
    process.env.FOUNDING_INSTANT_REPLY = "0";
    for (const id of ["800001", "800002", "800003", "800004", "800005", "800006"]) await post(hook(id));
    const leadRow = (id: string) => raw.prepare(`SELECT * FROM "FoundingLeads" WHERE "LeadgenId" = ?`).all(id)[0] as Record<string, string | null>;
    const visitRow = (uid: string) => raw.prepare(`SELECT * FROM "FoundingVisits" WHERE "BookingRef" = ?`).all(uid)[0] as Record<string, string | null>;
    const capiCalls = () => calls.filter((c) => /\/events\?/.test(c.url));

    // CAPI flag off (default): booking matches, BookedAt set, only a dry-run log, no fetch
    const fetchBefore = calls.length;
    const logBefore = logs.length;
    const r1 = await send(A, "b1", "800001", "2027-03-05T01:00:00Z");
    assert.deepEqual(r1, { status: 200, body: { ok: true, action: "created", counted: true } });
    assert.ok(leadRow("800001").BookedAt, "a booking with lead= sets BookedAt on the lead");
    assert.equal(visitRow("b1").LeadgenId, "800001", "the visit is linked to the lead");
    assert.equal(calls.length, fetchBefore, "FOUNDING_CAPI off: no fetch");
    const dry = logs.slice(logBefore).find((l) => /\[founding-capi\] dry run/.test(l));
    assert.ok(dry && dry.includes('"lead_id":"800001"') && dry.includes('"event_name":"booked"'), "dry-run line carries the payload");
    // a lead that is not ours, or not known, is not linked
    const r2 = await send(A, "b2", "999999", "2027-03-05T02:00:00Z");
    assert.equal(r2.status, 200);
    assert.equal(visitRow("b2").LeadgenId, null, "an unknown lead id is not stored");
    const C = await mk({ pageId: "3333333333", bookingUrl: "https://cal.example.test/c" });
    await send(C, "c1", "800002", "2027-03-05T03:00:00Z");
    assert.equal(visitRow("c1").LeadgenId, null, "another client's lead id does not match");
    assert.equal(leadRow("800002").BookedAt, null);
    // a second booking for the same lead does not fire again
    const logN = logs.length;
    await send(A, "b1again", "800001", "2027-03-05T04:00:00Z");
    assert.ok(!logs.slice(logN).some((l) => /founding-capi/.test(l)), "BookedAt already set: no second event");

    // CAPI on + dry run flag: still no fetch
    process.env.FOUNDING_CAPI = "1";
    process.env.FOUNDING_CAPI_DRY_RUN = "1";
    const n1 = calls.length;
    await send(A, "b3", "800003", "2027-03-05T05:00:00Z");
    assert.equal(calls.length, n1, "dry run: no fetch");
    assert.ok(leadRow("800003").BookedAt);
    // CAPI on, stubbed fetch: payload shape
    delete process.env.FOUNDING_CAPI_DRY_RUN;
    await send(A, "b4", "800004", "2027-03-05T06:00:00Z");
    assert.equal(capiCalls().length, 1);
    const capi = capiCalls()[0];
    assert.equal(capi.method, "POST");
    assert.equal(capi.url, "https://graph.facebook.com/v21.0/9990001112223/events?access_token=capi-tok");
    const sent = JSON.parse(capi.body ?? "{}") as { data: Record<string, unknown>[] };
    assert.equal(sent.data.length, 1);
    const ev0 = sent.data[0] as { event_time: number };
    assert.deepEqual(sent.data[0], { event_name: "booked", event_time: ev0.event_time, action_source: "system_generated", custom_data: { event_source: "crm", lead_event_source: "GrowVera" }, user_data: { lead_id: "800004" } });
    assert.equal(ev0.event_time, Math.floor(new Date("2027-03-05T06:00:00Z").getTime() / 1000), "event_time is the booking time, in seconds");
    // a CAPI failure (HTTP 500, or a thrown error) never breaks the webhook answer
    capiMode = "500";
    const f1 = await send(A, "b5", "800005", "2027-03-05T07:00:00Z");
    assert.deepEqual(f1, { status: 200, body: { ok: true, action: "created", counted: true } });
    capiMode = "throw";
    const f2 = await send(A, "b6", "800006", "2027-03-05T08:00:00Z");
    assert.deepEqual(f2, { status: 200, body: { ok: true, action: "created", counted: true } });
    assert.ok(leadRow("800005").BookedAt && leadRow("800006").BookedAt, "the booking is stored even when CAPI fails");
    capiMode = "ok";
    // on, but the client has no dataset id: skipped, not sent
    assert.equal(await Meta.sendBookedEvent("", "1", new Date()), "skipped");
    delete process.env.FOUNDING_CAPI;
    const hookPayload = JSON.stringify(Meta.bookedPayload("800004", new Date()));
    for (const pii of [PII.email, PII.phone]) assert.ok(!hookPayload.includes(pii));

    // --- count page numbers: leads, answered within 5 min, booked, showed
    const D = await mk({ pageId: "4444444444" });
    const at = (iso: string, plusSec: number | null) => ({ received: iso, reply: plusSec === null ? null : new Date(new Date(iso).getTime() + plusSec * 1000).toISOString() });
    const seeds = [at("2027-03-02T01:00:00Z", 299), at("2027-03-02T02:00:00Z", 300), at("2027-03-02T03:00:00Z", 301), at("2027-03-02T04:00:00Z", null), at("2027-02-01T01:00:00Z", 10)];
    seeds.forEach((s, i) => raw.prepare(`INSERT INTO "FoundingLeads" ("id","createdTime","FoundingClientId","LeadgenId","PageId","ReceivedAt","FirstReplyAt") VALUES (?,?,?,?,?,?,?)`).run(`seed${i}`, s.received, D.id, `90000${i}`, "4444444444", s.received, s.reply));
    await send(D, "d1", null, "2027-03-05T01:00:00Z");
    await send(D, "d2", null, "2027-03-06T01:00:00Z");
    const counted = (await runTool("founding.count", "ceo", { clientId: D.id })).body as { funnel: Record<string, number | null>; countedVisitIds: { visitId: string; ref: string }[] };
    assert.deepEqual(counted.funnel, { leads: 4, answeredFast: 2, answeredFastPct: 50, booked: 2, showed: 0 }, "299s and 300s count, 301s and no reply do not, a lead outside the window is out");
    // founding.showed
    const v1 = counted.countedVisitIds.find((x) => x.ref === "d1")!.visitId;
    assert.equal((await runTool("founding.showed", "website", { clientId: D.id, visitId: v1, note: "n" })).status, 403, "delivery and ceo only");
    assert.equal((await runTool("founding.showed", "delivery", { clientId: D.id, visitId: v1 })).status, 400, "note required");
    assert.equal((await runTool("founding.showed", "delivery", { clientId: D.id, visitId: "nope", note: "n" })).status, 404);
    assert.equal((await runTool("founding.showed", "delivery", { clientId: D.id, visitId: v1, note: "client confirmed by phone" })).status, 200);
    assert.ok(visitRow("d1").ShowedAt, "ShowedAt set");
    assert.match(String(visitRow("d1").Note), /showed: client confirmed by phone/);
    assert.equal(((await runTool("founding.count", "ceo", { clientId: D.id })).body as { funnel: { showed: number } }).funnel.showed, 1);
    const html = JSON.stringify(await CountPage({ params: Promise.resolve({ token: D.viewToken }) }));
    for (const s of ["Leads", "Answered in 5 min or less", "50% (2 of 4)", "Booked", "Showed"]) assert.ok(html.includes(s), `count page shows ${s}`);
    assert.equal((await runTool("founding.showed", "ceo", { clientId: D.id, visitId: v1, showed: false, note: "mistake" })).status, 200);
    assert.equal(visitRow("d1").ShowedAt, "", "cleared");
    assert.equal(((await runTool("founding.count", "ceo", { clientId: D.id })).body as { funnel: { showed: number } }).funnel.showed, 0);
    // no leads at all: n/a
    const E = await mk({ pageId: "5555555555" });
    const htmlE = JSON.stringify(await CountPage({ params: Promise.resolve({ token: E.viewToken }) }));
    assert.ok(htmlE.includes('"n/a"'), "no leads: n/a, not 0%");
    assert.ok(!/@example\.test|Sam Realname|0412/.test(html + htmlE), "count page carries no personal data");
  } finally {
    restore();
    Meta.setSmsProviderForTests(null);
    for (const k of ["FOUNDING_INSTANT_REPLY", "FOUNDING_SMS", "FOUNDING_CAPI", "FOUNDING_CAPI_DRY_RUN", "META_GRAPH_VERSION"]) delete process.env[k];
    setD1ForTests(null);
  }
}

// ===== 9. trial stages F0 to F6 (D1 only table FoundingStages)
{
  const St = await import("../src/lib/foundingStages");
  const START = "2027-03-01T09:00:00+11:00";

  // pure: the stage list, the default due rules, the F6 due date
  assert.deepEqual(St.STAGE_IDS, ["F0", "F1", "F2", "F3", "F4", "F5", "F6"]);
  assert.deepEqual(St.STAGES.map((x) => x.owner), ["Basem", "System", "Installer (we check daily)", "Installer", "System, Basem", "Installer", "Basem"]);
  assert.equal(St.defaultDue("F0", START), new Date(START).toISOString(), "F0 is due at the start");
  assert.equal(St.defaultDue("F0", undefined), null, "no start date, no F0 due date");
  for (const id of ["F1", "F2", "F3", "F4", "F5"] as const) assert.equal(St.defaultDue(id, START), null, `${id} has no fixed due date`);
  const f6 = St.defaultDue("F6", START)!;
  assert.equal(F.sydneyDate(f6), "2027-04-30", "F6 is day 61 Sydney: day 1 is 1 Mar, so day 61 is 30 Apr");
  assert.equal(F.sydneyDate(f6), St.sydneyDayN(START, 61));
  assert.equal(f6, new Date(F.sydneyMidnight(2027, 4, 30)).toISOString(), "00:00 Sydney on day 61");
  assert.equal(f6, F.windowEnd(START, 0).toISOString(), "F6 reuses the window end helper");
  assert.equal(F.sydneyDate(St.defaultDue("F6", START, 3)!), "2027-05-03", "each paused day moves F6 out by one day");
  assert.equal(F.sydneyDate(St.defaultDue("F6", "2027-03-01T00:30:00+11:00")!), "2027-04-30", "start just after Sydney midnight is still day 1 = 1 Mar");
  assert.equal(F.sydneyDate(St.defaultDue("F6", "2027-02-28T23:30:00Z")!), "2027-04-30", "13:30 on 1 Mar Sydney is 1 Mar, not 28 Feb");
  assert.equal(St.seedRows("c1", START).length, 7);

  // validation
  const v = (i: Record<string, unknown>) => St.validateStageUpdate({ stage: "F2", ...i }, "delivery", new Date("2027-03-05T00:00:00Z"));
  const okv = v({ done: true, hours: 1.5, blocker: "Installer on leave until Monday", evidenceUrl: "https://example.test/evidence/1", note: "Called the installer on 2027-03-05" });
  assert.ok(okv.ok && okv.fields.DoneAt === "2027-03-05T00:00:00.000Z" && okv.fields.Hours === 1.5 && okv.fields.UpdatedBy === "delivery" && okv.fields.UpdatedAt === "2027-03-05T00:00:00.000Z");
  assert.equal(St.validateStageUpdate({ stage: "f6", note: "ok" }, "ceo").ok, true, "stage id is case-insensitive");
  const rej = (i: Record<string, unknown>, re: RegExp) => { const r = v(i); assert.ok(!r.ok && re.test(r.error), `rejects ${JSON.stringify(i)}: ${JSON.stringify(r)}`); };
  rej({ stage: "F7", note: "x" }, /stage must be/);
  rej({ stage: undefined, note: "x" }, /stage must be/);
  rej({}, /nothing to update/);
  rej({ note: "email sam@example.test about it" }, /note looks like/);
  rej({ blocker: "waiting on sam@example.test" }, /blocker looks like/);
  for (const phone of ["call 0412 345 678", "ring +61 412 345 678", "(02) 9123 4567", "mobile 0412345678", "61412345678"]) {
    rej({ note: phone }, /note looks like/);
    rej({ blocker: phone }, /blocker looks like/);
  }
  assert.equal(v({ note: "Booked for 2027-03-05, 3 leads, 12 min reply" }).ok, true, "dates and small numbers are fine");
  rej({ evidenceUrl: "ftp://example.test/x" }, /http or https/);
  rej({ evidenceUrl: "javascript:alert(1)" }, /http or https/);
  rej({ evidenceUrl: "example.test/x" }, /http or https/);
  rej({ evidenceUrl: "https://example.test/?email=sam@example.test" }, /evidenceUrl looks like/);
  rej({ evidenceUrl: "http://example.test/call/0412345678" }, /evidenceUrl looks like/);
  rej({ evidenceUrl: "https://example.test/" + "a".repeat(300) }, /too long/);
  rej({ note: "a".repeat(St.NOTE_MAX + 1) }, /too long/);
  rej({ blocker: "a".repeat(St.BLOCKER_MAX + 1) }, /too long/);
  rej({ hours: -1 }, /hours must be/);
  rej({ hours: "lots" }, /hours must be/);
  rej({ doneAt: "not a date" }, /doneAt must be/);
  rej({ done: "yes" }, /done must be/);
  rej({ note: 5 }, /note must be text/);
  const cleared = v({ done: false, blocker: "", evidenceUrl: null });
  assert.ok(cleared.ok && cleared.fields.DoneAt === "" && cleared.fields.Blocker === "" && cleared.fields.EvidenceUrl === "", "empty clears");

  // tools on an in-memory D1
  const { db, raw } = sqliteD1();
  setD1ForTests(db as never);
  try {
    const rows = (id: string) => raw.prepare(`SELECT * FROM "FoundingStages" WHERE "FoundingClientId" = ? ORDER BY "Stage"`).all(id) as Record<string, unknown>[];
    const created = await runTool("founding.create", "ceo", { business: "Stage Solar Pty", trade: "solar", areas: ["Parramatta"], startDate: START });
    const cid = (created.body as { id: string; stagesSeeded: boolean }).id;
    assert.equal((created.body as { stagesSeeded: boolean }).stagesSeeded, true, "founding.create seeds the stages");
    assert.equal(rows(cid).length, 7);

    // seeding is idempotent: read twice, row ids and count do not change
    const a = (await runTool("founding.stages", "website", { clientId: cid })).body as { stages: { stage: string; dueAt: string | null; doneAt: string | null; owner: string }[] };
    const idsBefore = rows(cid).map((r) => r.id);
    const b = (await runTool("founding.stages", "website", { clientId: cid })).body as typeof a;
    assert.deepEqual(a, b);
    assert.deepEqual(rows(cid).map((r) => r.id), idsBefore, "second read changes nothing");
    assert.equal(rows(cid).length, 7);
    assert.deepEqual(a.stages.map((x) => x.stage), ["F0", "F1", "F2", "F3", "F4", "F5", "F6"]);
    assert.equal(a.stages[0].dueAt, new Date(START).toISOString());
    assert.equal(F.sydneyDate(a.stages[6].dueAt!), "2027-04-30");
    assert.deepEqual(a.stages.slice(1, 6).map((x) => x.dueAt), [null, null, null, null, null]);
    // a missing row is re-created, the others are untouched
    raw.prepare(`DELETE FROM "FoundingStages" WHERE "FoundingClientId" = ? AND "Stage" = 'F3'`).run(cid);
    await runTool("founding.stages", "ceo", { clientId: cid });
    assert.equal(rows(cid).length, 7);
    assert.equal(rows(cid).filter((r) => r.Stage === "F3").length, 1);
    assert.equal(St.seedRows(cid, START).length, 7);
    // a client made without a start date gets undated rows, then the dates fill in when the start is known
    const nd = (await runTool("founding.create", "ceo", { business: "No Date Co", trade: "solar", areas: ["Parramatta"] })).body as { id: string };
    assert.equal(rows(nd.id).length, 7);
    assert.ok(rows(nd.id).every((r) => !r.DueAt), "no start date, no due dates");
    raw.prepare(`UPDATE "FoundingClients" SET "StartDate" = ? WHERE id = ?`).run(new Date(START).toISOString(), nd.id);
    const filled = (await runTool("founding.stages", "ceo", { clientId: nd.id })).body as { stages: { dueAt: string | null }[] };
    assert.equal(F.sydneyDate(filled.stages[6].dueAt!), "2027-04-30", "F6 due date fills in once the start date is set");
    // pausing moves F6 out by a day per paused day
    assert.equal((await runTool("founding.pause", "delivery", { clientId: cid, days: 2, note: "ads off" })).status, 200);
    const paused = (await runTool("founding.stages", "ceo", { clientId: cid })).body as { stages: { dueAt: string | null }[] };
    assert.equal(F.sydneyDate(paused.stages[6].dueAt!), "2027-05-02");

    // stage_update: roles, validation, effect
    assert.equal((await runTool("founding.stage_update", "website", { clientId: cid, stage: "F1", note: "x" })).status, 403, "delivery and ceo only");
    assert.equal((await runTool("founding.stage_update", "acquisition", { clientId: cid, stage: "F1", note: "x" })).status, 403);
    assert.equal((await runTool("founding.stage_update", "delivery", { clientId: "nope", stage: "F1", note: "x" })).status, 404);
    assert.equal((await runTool("founding.stage_update", "delivery", { clientId: cid, stage: "F9", note: "x" })).status, 400);
    assert.equal((await runTool("founding.stage_update", "delivery", { clientId: cid, stage: "F2", note: "sam@example.test said yes" })).status, 400, "email rejected");
    assert.equal((await runTool("founding.stage_update", "delivery", { clientId: cid, stage: "F2", blocker: "call 0412 345 678" })).status, 400, "phone rejected");
    assert.equal((await runTool("founding.stage_update", "delivery", { clientId: cid, stage: "F2", evidenceUrl: "ftp://example.test/x" })).status, 400, "non-http link rejected");
    assert.equal(rows(cid).filter((r) => r.Stage === "F2")[0].Note ?? null, null, "a rejected update writes nothing");
    const up = await runTool("founding.stage_update", "delivery", { clientId: cid, stage: "F0", done: true, hours: 2.5, evidenceUrl: "https://example.test/checklist", note: "Go-live checklist ticked", blocker: "" });
    assert.equal(up.status, 200);
    const f0 = rows(cid).find((r) => r.Stage === "F0")!;
    assert.ok(f0.DoneAt && f0.Hours === 2.5 && f0.EvidenceUrl === "https://example.test/checklist" && f0.Note === "Go-live checklist ticked" && f0.UpdatedBy === "delivery" && f0.UpdatedAt);
    assert.equal((await runTool("founding.stage_update", "ceo", { clientId: cid, stage: "F6", blocker: "waiting on the count" })).status, 200);
    assert.equal(rows(cid).find((r) => r.Stage === "F6")!.UpdatedBy, "ceo", "UpdatedBy is the role");
    assert.equal(rows(cid).length, 7, "updates do not add rows");
    assert.equal((await runTool("founding.stage_update", "delivery", { clientId: cid, stage: "F0", done: false })).status, 200);
    assert.equal(rows(cid).find((r) => r.Stage === "F0")!.DoneAt, "", "done:false clears DoneAt");
    // a client without rows (created before 0016) is seeded by the update too
    raw.prepare(`DELETE FROM "FoundingStages" WHERE "FoundingClientId" = ?`).run(cid);
    assert.equal((await runTool("founding.stage_update", "delivery", { clientId: cid, stage: "F4", note: "counted" })).status, 200);
    assert.equal(rows(cid).length, 7);
    // no homeowner data got in
    assert.ok(!/@|\b04\d{2}/.test(JSON.stringify(raw.prepare(`SELECT * FROM "FoundingStages"`).all())), "no email or phone stored");

    // readOnly: founding.stages keeps working when agents are paused; founding.stage_update does not
    process.env.AGENTS_ENABLED = "false";
    try {
      assert.equal((await runTool("founding.stages", "website", { clientId: cid })).status, 200, "read-only tool works while paused");
      assert.equal((await runTool("founding.stage_update", "delivery", { clientId: cid, stage: "F1", note: "x" })).status, 423, "write tool is paused");
    } finally {
      delete process.env.AGENTS_ENABLED;
    }
    assert.equal((await runTool("founding.stage_update", "delivery", { clientId: cid, stage: "F1", note: "x" })).status, 200);
    // the stage tools are not on the public count page
    const tok = (raw.prepare(`SELECT "ViewToken" FROM "FoundingClients" WHERE id = ?`).all(cid)[0] as { ViewToken: string }).ViewToken;
    assert.ok(!JSON.stringify(await CountPage({ params: Promise.resolve({ token: tok }) })).includes("Go-live"), "stages are not on /count");
  } finally {
    setD1ForTests(null);
  }
}

console.log("founding:test ok");
