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
const mails: { to: string; subject: string; text: string }[] = [];
(nodemailer as unknown as { createTransport: unknown }).createTransport = () => ({
  sendMail: async (m: { to: string; subject: string; text: string }) => {
    mails.push({ to: m.to, subject: m.subject, text: m.text });
    return { messageId: "fake" };
  },
});

const F = await import("../src/lib/founding");
const { setD1ForTests } = await import("../src/lib/d1");
const S = await import("../src/lib/foundingStore");
const { runTool } = await import("../src/lib/agentTools");
const { POST } = await import("../src/app/api/founding-webhook/[clientId]/route");
const { default: CountPage } = await import("../src/app/count/[token]/page");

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

console.log("founding:test ok");
