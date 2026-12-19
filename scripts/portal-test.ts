/**
 * Offline regression for client portal onboarding: the one-email invite, Reissue, and Reissue with reset
 * (src/lib/portalInvite.ts, src/lib/portalInviteAdmin.ts, the admin actions in src/app/admin/clients/actions.ts).
 *
 * D1 is stood in for by an in-memory SQLite database (node:sqlite, Node 22+) running the committed migrations.
 * PORTAL_INVITE_SEND is never "on" in this run, every call that gets as far as building an email passes dryRun:true,
 * there is no SMTP password, and fetch throws: no email or network call can leave the process.
 *
 * Covers: the bundled guide PDF (same bytes as the public file, loads with atob, no file read or fetch at runtime); the
 * dry run; a second invite for the same email returns 409; the temporary password never reaches a log line, any D1 row,
 * the activity trail or an admin redirect; it works once and expires exactly 72 hours after issue; a missing guide stops
 * the invite before anything is written; Reissue and Reissue-with-reset; a reset needs its confirmation; and nobody who
 * fails the admin check can invite or reissue; sending is off unless PORTAL_INVITE_SEND is exactly "on" (unset, empty
 * and wrong values all refuse invite and reissue before any write); one login per email and per client, enforced by unique
 * indexes, so a double submit makes one login, and a failed read refuses the create; passkey sign-in options answer 503
 * from the route and store nothing while the portal is off, and are limited per address while on; the guide matches the
 * portal (QR code drawn on our side, guide linked from Support, /guides/ noindex). Test names only: no
 * real client data.
 *
 *   npm run portal:test
 */
import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { readFileSync } from "node:fs";
import { createRequire } from "node:module";
import { MIGRATION } from "./d1-schema";
import { GUIDE_PDF, GUIDE_MODULE, guideModuleSource } from "./generate-portal-guide";

Object.assign(process.env, { CRM_BACKEND: "d1", PORTAL_SECRET: "portal-test-only-secret-0123456789-abcdefghij" });
for (const k of ["ZOHO_SMTP_PASS", "SUPPORT_AGENT_ENABLED", "ANTHROPIC_API_KEY", "PORTAL_INVITE_SEND", "PORTAL_INVITE_DRYRUN"]) delete process.env[k];
let fetchCalls = 0;
globalThis.fetch = (async (input: RequestInfo | URL) => {
  fetchCalls++;
  throw new Error(`unexpected network call in portal test: ${String(input)}`);
}) as typeof fetch;

// Every console line the code under test writes, so the leak checks can read them.
const logged: string[] = [];
const out = (s: string) => process.stdout.write(`${s}\n`);
for (const m of ["log", "info", "warn", "error", "debug"] as const) {
  console[m] = (...a: unknown[]) => {
    logged.push(a.map((x) => (typeof x === "string" ? x : JSON.stringify(x))).join(" "));
  };
}

const Invite = await import("../src/lib/portalInvite");
const Admin = await import("../src/lib/portalInviteAdmin");
const Auth = await import("../src/lib/portalAuth");
const Pdf = await import("../src/lib/portalGuidePdf");
const Crm = await import("../src/lib/clientCrm");
const { setD1ForTests } = await import("../src/lib/d1");
const { createRecords, TABLES } = await import("../src/lib/store");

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
          const res = s.map((x) => x.exec());
          raw.exec("COMMIT");
          return res;
        } catch (e) {
          raw.exec("ROLLBACK");
          throw e;
        }
      },
    },
    raw,
  };
}

function must<T extends { ok: boolean }>(r: T): Extract<T, { ok: true }> {
  assert.ok(r.ok, `expected ok, got ${JSON.stringify(r)}`);
  return r as Extract<T, { ok: true }>;
}
function refused<T extends { ok: boolean }>(r: T): Extract<T, { ok: false }> {
  assert.equal(r.ok, false, `expected a refusal, got ${JSON.stringify(r)}`);
  return r as Extract<T, { ok: false }>;
}

const T0 = new Date(Date.UTC(2026, 11, 19, 3, 0, 0));
const hours = (h: number, from = T0) => new Date(from.getTime() + h * 3_600_000);
const IP = "203.0.113.7";
const TEMP_SHAPE = /[A-HJ-NP-Za-hj-np-z2-9]{4}-[A-HJ-NP-Za-hj-np-z2-9]{4}-[A-HJ-NP-Za-hj-np-z2-9]{4}-[A-HJ-NP-Za-hj-np-z2-9]{4}/;
const tempIn = (text: string): string => {
  const m = /^Temporary password: (\S+)$/m.exec(text);
  assert.ok(m, "the dry-run email carries a temporary password line");
  assert.match(m[1], new RegExp(`^${TEMP_SHAPE.source}$`));
  return m[1];
};

const h = sqliteD1();
setD1ForTests(h.db as never);
const raw = h.raw;
const rowsOf = (table: string) => raw.prepare(`SELECT * FROM "${table}"`).all() as Record<string, unknown>[];
const userRow = (username: string) => rowsOf("PortalUsers").find((r) => r.Username === username) as Record<string, unknown> | undefined;
const clientByEmail = (email: string) => rowsOf("Clients").find((r) => r.ContactEmail === email) as Record<string, unknown> | undefined;
/** Every value in every table, as one string, for the leak checks. */
const everyRow = (): string =>
  (raw.prepare(`SELECT name FROM sqlite_master WHERE type='table'`).all() as { name: string }[]).map((t) => JSON.stringify(rowsOf(t.name))).join("\n");

const temps: string[] = [];
const guideBytes = new Uint8Array(readFileSync(GUIDE_PDF));

// ===== 1. the guide PDF is bundled as code, byte for byte the public file, and needs no file read or fetch
{
  const loaded = Invite.loadGuide();
  assert.ok(loaded, "the bundled guide loads");
  assert.equal(Buffer.compare(Buffer.from(loaded), Buffer.from(guideBytes)), 0, "bundled guide = public/guides/growvera-client-guide.pdf");
  assert.equal(Pdf.GUIDE_PDF_BYTES, guideBytes.length);
  assert.equal(Pdf.GUIDE_PDF_SHA256, createHash("sha256").update(guideBytes).digest("hex"));
  const committed = readFileSync(GUIDE_MODULE, "utf8").replace(/\r\n/g, "\n");
  assert.equal(committed, guideModuleSource(guideBytes), "src/lib/portalGuidePdf.ts is stale: run npm run portal:guide -- --module-only");
  assert.ok(Invite.looksLikePdf(loaded));

  assert.equal(Invite.loadGuide("not base64 at all!!"), null, "damaged base64");
  assert.equal(Invite.loadGuide(Buffer.from("hello").toString("base64"), 5), null, "not a PDF");
  assert.equal(Invite.loadGuide(Pdf.GUIDE_PDF_BASE64, Pdf.GUIDE_PDF_BYTES + 1), null, "wrong length");

  // What the Worker build relies on: no runtime file read, fetch or Node-only import on the invite path.
  for (const f of ["src/lib/portalInvite.ts", "src/lib/portalGuidePdf.ts", "src/lib/portalInviteAdmin.ts"]) {
    const src = readFileSync(f, "utf8");
    assert.doesNotMatch(src, /from\s+["']node:|require\(|readFileSync|\bfetch\(/, `${f} must not read files, fetch or import node: modules`);
  }
  out("ok 1 guide PDF bundled as code, same bytes as the public file");
}

// ===== 2. the dry run: client made, login made, email built with the guide, nothing sent
let codeA = "";
let tempA = "";
const userA = "owner@test-solar-a.example";
{
  const before = rowsOf("Clients").length;
  const r = must(await Invite.inviteByEmail("  Owner@Test-Solar-A.example ", "Basem", { dryRun: true, now: T0 }));
  assert.equal(r.sent, false);
  assert.equal(r.username, userA, "username is the email, trimmed and lower-cased");
  assert.equal(r.expiresAt, hours(72).toISOString(), "expires exactly 72 hours after issue");
  assert.ok(r.rendered);
  assert.equal(r.rendered.to, userA);
  assert.equal(r.rendered.subject, "Your GrowVera client portal login");
  assert.equal(r.rendered.attachment, Invite.GUIDE_FILENAME);
  assert.equal(r.rendered.attachmentBytes, guideBytes.length, "the whole guide is attached");
  tempA = tempIn(r.rendered.text);
  temps.push(tempA);
  codeA = r.clientCode;

  assert.equal(rowsOf("Clients").length, before + 1, "one client created");
  const c = clientByEmail(userA);
  assert.ok(c);
  assert.equal(c.ClientId, codeA);
  assert.equal(c.Source, "Portal invite");
  const u = userRow(userA);
  assert.ok(u);
  assert.equal(u.MustChange, 1);
  assert.equal(u.TempExpiresAt, r.expiresAt);
  assert.match(String(u.PasswordHash), /^pbkdf2\$100000\$/);
  assert.ok(!String(u.PasswordHash).includes(tempA), "only a hash is stored");

  const b = must(await Invite.inviteByEmail("owner@test-solar-b.example", "Basem", { dryRun: true, now: T0 }));
  assert.equal(b.sent, false);
  assert.ok(b.rendered);
  temps.push(tempIn(b.rendered.text));
  out("ok 2 dry run builds the invitation with the guide and sends nothing");
}

// ===== 3. an existing client with that email is reused; a second invite for the same email is 409
{
  const made = must(await Crm.createClient({ business: "Test Solar C", trade: "solar", contactEmail: "office@test-solar-c.example" }, "Basem", T0));
  const clientsBefore = rowsOf("Clients").length;
  const r = must(await Invite.inviteByEmail("office@test-solar-c.example", "Basem", { dryRun: true, now: T0 }));
  assert.equal(r.clientCode, made.client.fields.ClientId, "the existing client is used");
  assert.equal(rowsOf("Clients").length, clientsBefore, "no second client");
  assert.ok(r.rendered);
  temps.push(tempIn(r.rendered.text));

  const usersBefore = rowsOf("PortalUsers").length;
  for (const again of [userA, "  OWNER@test-solar-a.EXAMPLE", "office@test-solar-c.example"]) {
    const dup = refused(await Invite.inviteByEmail(again, "Basem", { dryRun: true, now: hours(1) }));
    assert.equal(dup.status, 409, `a second invite for ${again} is 409`);
    assert.match(dup.error, /already has a portal login/);
  }
  assert.equal(rowsOf("PortalUsers").length, usersBefore, "no second login");
  assert.equal(rowsOf("Clients").length, clientsBefore);

  const badEmail = refused(await Invite.inviteByEmail("not-an-email", "Basem", { dryRun: true }));
  assert.equal(badEmail.status, 400);
  out("ok 3 existing client reused; duplicate invite is 409 and changes nothing");
}

// ===== 4. the temporary password works once and expires exactly 72 hours after issue
{
  const wrong = refused(await Auth.signInPassword(userA, "Wrong-Pass-Word-Here", IP, hours(1)));
  assert.equal(wrong.code, "invalid");

  const first = must(await Auth.signInPassword(userA, tempA, IP, new Date(hours(72).getTime() - 60_000)));
  assert.equal(first.stage, "change-password", "one minute before expiry it works, straight to the forced password change");
  const second = refused(await Auth.signInPassword(userA, tempA, IP, new Date(hours(72).getTime() - 30_000)));
  assert.equal(second.code, "used", "it works only once");

  // Two fresh logins: one tried at exactly 72 hours, one just after.
  for (const [email, at] of [
    ["expiry-exact@test.example", hours(72)],
    ["expiry-after@test.example", new Date(hours(72).getTime() + 1000)],
  ] as const) {
    const r = must(await Invite.inviteByEmail(email, "Basem", { dryRun: true, now: T0 }));
    assert.ok(r.rendered);
    const temp = tempIn(r.rendered.text);
    temps.push(temp);
    const late = refused(await Auth.signInPassword(email, temp, IP, at));
    assert.equal(late.code, "expired", `${email}: refused at ${at.toISOString()}`);
    assert.equal(userRow(email)?.TempUsedAt ?? null, null, "an expired try does not use it up");
  }
  out("ok 4 temporary password works once and expires at 72 hours");
}

// ===== 5. no guide, no invite: refused before anything is written
{
  const users = rowsOf("PortalUsers").length;
  const clients = rowsOf("Clients").length;
  for (const guide of [null, new Uint8Array([1, 2, 3, 4, 5, 6, 7])]) {
    const r = refused(await Invite.inviteByEmail("no-guide@test.example", "Basem", { dryRun: true, now: T0, guide }));
    assert.equal(r.status, 500);
    assert.equal(r.error, Invite.GUIDE_MISSING);
  }
  assert.equal(rowsOf("PortalUsers").length, users, "no login created");
  assert.equal(rowsOf("Clients").length, clients, "no client created");

  const hashBefore = userRow(userA)?.PasswordHash;
  const re = refused(await Invite.reissueForClient(codeA, "Basem", { dryRun: true, now: T0, guide: null }));
  assert.equal(re.status, 500);
  assert.equal(re.error, Invite.GUIDE_MISSING);
  assert.equal(userRow(userA)?.PasswordHash, hashBefore, "reissue without the guide changes nothing");
  out("ok 5 missing or damaged guide stops invite and reissue before any write");
}

// ===== 6. Reissue, and Reissue with reset
const userB = "owner@test-solar-b.example";
const codeB = String(clientByEmail(userB)?.ClientId);
{
  const T1 = hours(100);
  const r = must(await Invite.reissueForClient(codeA, "Basem", { dryRun: true, now: T1 }));
  assert.ok(r.rendered);
  assert.equal(r.rendered.subject, "Your new GrowVera client portal login");
  assert.equal(r.rendered.attachment, Invite.GUIDE_FILENAME);
  assert.equal(r.expiresAt, hours(72, T1).toISOString());
  const tempA2 = tempIn(r.rendered.text);
  temps.push(tempA2);
  assert.notEqual(tempA2, tempA);
  assert.equal(refused(await Auth.signInPassword(userA, tempA, "203.0.113.8", hours(1, T1))).code, "invalid", "the old temporary password no longer works");
  assert.equal(must(await Auth.signInPassword(userA, tempA2, "203.0.113.8", hours(1, T1))).stage, "change-password");

  // B has two-step sign-in and a passkey; a plain reissue keeps them, a reset clears them.
  const uB = await Auth.findUserByUsername(userB);
  assert.ok(uB);
  raw.prepare(`UPDATE "PortalUsers" SET "TotpEnabled" = 1, "TotpSecret" = 'enc-test', "RecoveryHashes" = '["h1","h2"]' WHERE "Username" = ?`).run(userB);
  await createRecords(TABLES.portalCredentials(), [{ UserId: uB.id, CredentialId: "cred-test-1", PublicKey: "pk-test", CreatedAt: T1.toISOString() }]);

  const plain = must(await Invite.reissueForClient(codeB, "Basem", { dryRun: true, now: T1 }));
  assert.ok(plain.rendered);
  temps.push(tempIn(plain.rendered.text));
  assert.equal(userRow(userB)?.TotpEnabled, 1, "plain reissue keeps two-step sign-in");
  assert.equal(rowsOf("PortalCredentials").find((c) => c.UserId === uB.id)?.PublicKey, "pk-test", "plain reissue keeps passkeys");

  const reset = must(await Invite.reissueForClient(codeB, "Basem", { dryRun: true, now: T1, resetSecurity: true }));
  assert.ok(reset.rendered);
  temps.push(tempIn(reset.rendered.text));
  const after = userRow(userB);
  assert.equal(after?.TotpEnabled, 0);
  assert.equal(after?.TotpSecret, "");
  assert.equal(after?.RecoveryHashes, "[]");
  const cred = rowsOf("PortalCredentials").find((c) => c.UserId === uB.id);
  assert.equal(cred?.PublicKey, "", "passkey can no longer verify");
  assert.match(String(cred?.CredentialId), /^revoked-/);

  const noLogin = must(await Crm.createClient({ business: "Test Solar D", trade: "solar" }, "Basem", T1));
  assert.equal(refused(await Invite.reissueForClient(noLogin.client.fields.ClientId, "Basem", { dryRun: true })).status, 404);
  assert.equal(refused(await Invite.reissueForClient("C-ZZZZZZ", "Basem", { dryRun: true })).status, 404);
  out("ok 6 reissue replaces the password; reset also clears two-step sign-in and passkeys");
}

// ===== 7. the admin gate: nobody who fails the admin check can invite or reissue
const notAdmin = async () => false;
const admin = async () => true;
const form = (o: Record<string, string>) => {
  const fd = new FormData();
  for (const [k, v] of Object.entries(o)) fd.set(k, v);
  return fd;
};
{
  const snapshot = everyRow();
  assert.equal(await Admin.adminInvite(form({ email: "gate@test.example" }), notAdmin), "/admin/login");
  assert.equal(await Admin.adminReissue(form({ code: codeA }), notAdmin), "/admin/login");
  assert.equal(await Admin.adminReissue(form({ code: codeB, reset: "1", confirm: Admin.RESET_CONFIRM }), notAdmin), "/admin/login");
  assert.equal(everyRow(), snapshot, "a refused admin check reads nothing into existence and writes nothing");

  // The actions hand the real admin cookie check to these functions.
  const actions = readFileSync("src/app/admin/clients/actions.ts", "utf8");
  assert.match(actions, /adminInvite\(fd, isAdminRequest\)/);
  assert.match(actions, /adminReissue\(fd, isAdminRequest\)/);
  out("ok 7 not signed in as admin: invite and reissue go to /admin/login and change nothing");
}

// ===== 8. signed in as admin: the redirects carry fixed wording only, and a reset needs its confirmation
{
  const dry = { dryRun: true };
  const to = await Admin.adminInvite(form({ email: " Gate@Test.example " }), admin, dry);
  const gateCode = String(clientByEmail("gate@test.example")?.ClientId);
  assert.equal(to, `/admin/clients/${gateCode}?ok=${encodeURIComponent("dry run, nothing sent: portal invitation built for gate@test.example")}`);
  assert.ok(userRow("gate@test.example"), "the login exists");

  const dup = await Admin.adminInvite(form({ email: "gate@test.example" }), admin, dry);
  assert.ok(dup.startsWith("/admin/clients?error="));
  assert.match(decodeURIComponent(dup), /already has a portal login/);
  assert.ok((await Admin.adminInvite(form({ email: "nope" }), admin, dry)).startsWith("/admin/clients?error="));

  // Reset without the confirmation (or with the wrong value) changes nothing.
  raw.prepare(`UPDATE "PortalUsers" SET "TotpEnabled" = 1 WHERE "Username" = ?`).run("gate@test.example");
  const hashBefore = userRow("gate@test.example")?.PasswordHash;
  for (const confirm of [undefined, "", "yes", "RESET"]) {
    const r = await Admin.adminReissue(form({ code: gateCode, reset: "1", ...(confirm === undefined ? {} : { confirm }) }), admin, dry);
    assert.ok(r.startsWith(`/admin/clients/${gateCode}?error=`), `confirm=${confirm} is refused`);
    assert.match(decodeURIComponent(r), /Nothing changed: tick the box/);
  }
  assert.equal(userRow("gate@test.example")?.PasswordHash, hashBefore);
  assert.equal(userRow("gate@test.example")?.TotpEnabled, 1);

  const plain = await Admin.adminReissue(form({ code: gateCode }), admin, dry);
  assert.equal(plain, `/admin/clients/${gateCode}?ok=${encodeURIComponent("dry run, nothing sent: new portal login built for gate@test.example")}`);
  assert.notEqual(userRow("gate@test.example")?.PasswordHash, hashBefore);
  assert.equal(userRow("gate@test.example")?.TotpEnabled, 1);

  const reset = await Admin.adminReissue(form({ code: gateCode, reset: "1", confirm: Admin.RESET_CONFIRM }), admin, dry);
  assert.equal(
    reset,
    `/admin/clients/${gateCode}?ok=${encodeURIComponent("dry run, nothing sent: new portal login with two-step sign-in and passkeys reset built for gate@test.example")}`,
  );
  assert.equal(userRow("gate@test.example")?.TotpEnabled, 0);

  assert.ok((await Admin.adminReissue(form({ code: "" }), admin, dry)).startsWith("/admin/clients?error="));
  for (const u of [to, dup, plain, reset]) assert.doesNotMatch(decodeURIComponent(u), TEMP_SHAPE, "no password-shaped text in a redirect");
  out("ok 8 admin redirects carry fixed wording only; reset refused without its confirmation");
}

// ===== 9. sending is off unless PORTAL_INVITE_SEND is exactly "on": invite and reissue stop before any write
{
  const setSend = (v: string | undefined) => {
    if (v === undefined) delete process.env.PORTAL_INVITE_SEND;
    else process.env.PORTAL_INVITE_SEND = v;
  };
  const offValues: (string | undefined)[] = [undefined, "", "1", "true", "yes", "ON", "On", " on", "on ", "onn", "of", "0", "false"];
  for (const v of offValues) {
    setSend(v);
    assert.equal(Invite.inviteSendingOn(), false, `PORTAL_INVITE_SEND=${JSON.stringify(v)} is off`);
  }
  setSend("on");
  assert.equal(Invite.inviteSendingOn(), true, "exactly on is the only value that sends");
  setSend(undefined);
  // The old opt-out switch is gone from the code, so leaving it unset can no longer mean "send".
  for (const f of ["src/lib/portalInvite.ts", "src/lib/portalInviteAdmin.ts", "src/lib/envSpec.ts", "src/app/admin/clients/actions.ts", ".env.example"]) {
    assert.doesNotMatch(readFileSync(f, "utf8"), /PORTAL_INVITE_DRYRUN/, `${f} no longer mentions the old switch`);
  }

  const offUrl = (path: string) => `${path}?error=${encodeURIComponent(Invite.SENDING_OFF)}`;
  for (const [i, v] of offValues.entries()) {
    setSend(v);
    const snapshot = everyRow();
    const label = `PORTAL_INVITE_SEND=${JSON.stringify(v)}`;
    // Library, as the admin actions call it (no dryRun): a new email, an existing client's email, a reissue, a reset.
    for (const r of [
      await Invite.inviteByEmail(`sending-off-${i}@test.example`, "Basem", { now: T0 }),
      await Invite.inviteByEmail(userA, "Basem", { now: T0 }),
      await Invite.reissueForClient(codeA, "Basem", { now: T0 }),
      await Invite.reissueForClient(codeB, "Basem", { now: T0, resetSecurity: true }),
    ]) {
      const no = refused(r);
      assert.equal(no.status, 503, label);
      assert.equal(no.error, Invite.SENDING_OFF, label);
    }
    // Admin actions, signed in, with no test options: exactly what the site does.
    assert.equal(await Admin.adminInvite(form({ email: `sending-off-${i}@test.example` }), admin), offUrl("/admin/clients"), label);
    assert.equal(await Admin.adminReissue(form({ code: codeA }), admin), offUrl(Admin.clientPage(codeA)), label);
    assert.equal(await Admin.adminReissue(form({ code: codeB, reset: "1", confirm: Admin.RESET_CONFIRM }), admin), offUrl(Admin.clientPage(codeB)), label);
    assert.equal(everyRow(), snapshot, `${label}: no client, login, password, two-step, passkey or activity change`);
  }
  setSend(undefined);
  assert.equal(clientByEmail("sending-off-0@test.example"), undefined, "no client record was made while sending was off");

  // Both admin pages hide the Invite and Reissue forms while sending is off.
  for (const f of ["src/app/admin/clients/page.tsx", "src/app/admin/clients/[id]/page.tsx"]) {
    assert.match(readFileSync(f, "utf8"), /!inviteSendingOn\(\)/, `${f} checks the send switch`);
  }
  out(`ok 9 sending off for ${offValues.length} values (unset, empty, wrong case, misspelt, old-style): invite, reissue and reset refused, nothing written`);
}

// ===== 10. one login per email and per client, enforced by the database, and a failed read refuses instead of passing
{
  const countUsers = () => rowsOf("PortalUsers").length;
  // The unique indexes exist in the committed schema (0001, and 0018 which must match it).
  const indexes = raw.prepare(`SELECT name, sql FROM sqlite_master WHERE type='index' AND tbl_name='PortalUsers'`).all() as { name: string; sql: string }[];
  for (const name of ["portal_users_username", "portal_users_client"]) {
    assert.match(indexes.find((i) => i.name === name)?.sql ?? "", /^CREATE UNIQUE INDEX/, `${name} is a unique index`);
  }
  assert.match(readFileSync("migrations/0018_client_portal.sql", "utf8"), /CREATE UNIQUE INDEX IF NOT EXISTS "portal_users_username"[\s\S]*CREATE UNIQUE INDEX IF NOT EXISTS "portal_users_client"/, "0018 makes both indexes unique");

  // Through the store, a second row for the same username or the same client is refused by the database itself.
  const first = must(await Auth.createPortalUser("recUniqueA", "unique-a@test.example", T0));
  const before = countUsers();
  assert.equal((await createRecords(TABLES.portalUsers(), [{ ClientId: "recUniqueOther", Username: "unique-a@test.example" }])).length, 0, "same username refused by the index");
  assert.equal((await createRecords(TABLES.portalUsers(), [{ ClientId: "recUniqueA", Username: "unique-other@test.example" }])).length, 0, "same client refused by the index");
  assert.equal(countUsers(), before, "no second row written");
  assert.ok(first.user.id);

  // A double submit: two creates at once for the same client and email make exactly one login.
  const both = await Promise.all([Auth.createPortalUser("recUniqueB", "unique-b@test.example", T0), Auth.createPortalUser("recUniqueB", "unique-b@test.example", T0)]);
  assert.equal(both.filter((r) => r.ok).length, 1, "exactly one of two simultaneous creates succeeds");
  const lost = refused(both.find((r) => !r.ok)!);
  assert.equal(lost.code, "bad-input", "the loser is told a login exists (maps to 409 in inviteByEmail)");
  assert.equal(rowsOf("PortalUsers").filter((r) => r.Username === "unique-b@test.example").length, 1, "one row for that email");

  // Two simultaneous invites of a brand-new email through the library: one dry-run email built, the other refused.
  const pair = await Promise.all([
    Invite.inviteByEmail("unique-c@test.example", "Basem", { dryRun: true, now: T0 }),
    Invite.inviteByEmail("unique-c@test.example", "Basem", { dryRun: true, now: T0 }),
  ]);
  assert.equal(pair.filter((r) => r.ok).length, 1, "only one of two simultaneous invites builds an email");
  assert.equal(rowsOf("PortalUsers").filter((r) => r.Username === "unique-c@test.example").length, 1, "one login for the double-submitted invite");

  // When the read of PortalUsers fails, the existence check refuses instead of reading the failure as "no login yet".
  const failingReads = {
    ...h.db,
    prepare: (q: string) => (/^SELECT[\s\S]*"PortalUsers"/i.test(q) ? { ...h.db.prepare(q), bind: () => ({ all: async () => { throw new Error("simulated read failure"); } }), all: async () => { throw new Error("simulated read failure"); } } : h.db.prepare(q)),
  };
  setD1ForTests(failingReads as never);
  const atFailure = countUsers();
  const r = refused(await Auth.createPortalUser("recUniqueD", "unique-d@test.example", T0));
  setD1ForTests(h.db as never);
  assert.equal(r.code, "unavailable", "a failed read refuses the create");
  assert.equal(countUsers(), atFailure, "nothing written when the existence check could not run");
  out("ok 10 unique logins: the database refuses a second row per email and per client; a double submit makes one login; a failed read refuses");
}

// ===== 11. passkey sign-in options: refused while the portal is off, limited per address while on
{
  const rp = Auth.relyingParty("https://www.growvera.com.au");
  const counts = () => `${rowsOf("PortalChallenges").length}/${rowsOf("PortalAttempts").length}`;
  const Route = await import("../src/app/api/portal/passkey/route");
  const post = (op: string) =>
    Route.POST(new Request("https://www.growvera.com.au/api/portal/passkey", {
      method: "POST",
      headers: { origin: rp.origins[0], "content-type": "application/json" },
      body: JSON.stringify({ op }),
    }) as never);

  // Off: PORTAL_SECRET missing (as on the live site today), and separately CRM_BACKEND not d1.
  const savedSecret = process.env.PORTAL_SECRET;
  for (const off of [{ PORTAL_SECRET: undefined }, { PORTAL_SECRET: "too-short" }, { CRM_BACKEND: "airtable" }] as Record<string, string | undefined>[]) {
    for (const [k, v] of Object.entries(off)) v === undefined ? delete process.env[k] : (process.env[k] = v);
    assert.equal(Auth.portalReady(), false);
    const before = counts();
    assert.equal(refused(await Auth.passkeyLoginOptions(rp, IP)).code, "unavailable", `library refuses while off (${JSON.stringify(off)})`);
    for (const op of ["login-options", "login-verify", "register-options", "register-verify", "nonsense"]) {
      const res = await post(op);
      assert.equal(res.status, 503, `route ${op} answers 503 while off (${JSON.stringify(off)})`);
    }
    assert.equal(counts(), before, "nothing stored while the portal is off");
    Object.assign(process.env, { CRM_BACKEND: "d1", PORTAL_SECRET: savedSecret });
  }
  assert.equal(Auth.portalReady(), true);

  // On: the window is measured against the real clock, so these use the real time.
  const now = new Date();
  const flood = "198.51.100.23";
  const max = Auth.LIMITS.passkeyOptionsPerIp.max;
  const challengesBefore = rowsOf("PortalChallenges").length;
  for (let i = 0; i < max; i++) must(await Auth.passkeyLoginOptions(rp, flood, now));
  const blocked = refused(await Auth.passkeyLoginOptions(rp, flood, now));
  assert.equal(blocked.code, "locked", `request ${max + 1} from one address inside the window is refused`);
  assert.equal(rowsOf("PortalChallenges").length, challengesBefore + max, "a refused request stores no challenge");
  must(await Auth.passkeyLoginOptions(rp, "198.51.100.24", now));
  // The address is kept only as a keyed hash.
  assert.ok(!JSON.stringify(rowsOf("PortalAttempts")).includes(flood), "the address is not stored in plain");
  out(`ok 11 passkey options: 503 from every route op and nothing stored while the portal is off; ${max} per address per 15 minutes while on`);
}

// ===== 12. no leaks, no sends, no network
{
  // 2 (dry run) + 1 (existing client) + 2 (expiry) + 3 (reissue, plain, reset); the admin actions in 8 never expose one.
  assert.equal(temps.length, 8, `collected ${temps.length} temporary passwords`);
  const db = everyRow();
  const logs = logged.join("\n");
  const activity = JSON.stringify(rowsOf("ClientActivity"));
  for (const t of temps) {
    assert.ok(!db.includes(t), "a temporary password is in a D1 row");
    assert.ok(!logs.includes(t), "a temporary password is in a log line");
    assert.ok(!activity.includes(t), "a temporary password is in the activity trail");
  }
  assert.doesNotMatch(logs, TEMP_SHAPE, "no password-shaped text in any log line");
  assert.doesNotMatch(activity, TEMP_SHAPE, "no password-shaped text in the activity trail");
  assert.ok(!logged.some((l) => l.includes("[notify]")), "sendEmail was never called (it logs [notify] when there is no SMTP password)");
  assert.equal(fetchCalls, 0, "no network call");
  out(`ok 12 ${temps.length} temporary passwords: none in ${rowsOf("ClientActivity").length} activity rows, any D1 table or ${logged.length} log lines; nothing sent, no network`);
}

// ===== 13. the guide matches the portal: QR code drawn on our side, guide linked from Support, no promise of a missing screen
{
  const { qrSvg } = await import("../src/lib/portalQr");
  const { create } = await import("qrcode/lib/core/qrcode");
  const { GUIDE_URL_PATH } = await import("./generate-portal-guide");
  const src = (p: string) => readFileSync(new URL(`../${p}`, import.meta.url), "utf8");

  // The QR code: one square per dark module, the same every time, and nothing in it that points outside the page.
  const otpauth = "otpauth://totp/GrowVera:qr%40test.example?secret=JBSWY3DPEHPK3PXPJBSWY3DPEHPK3PXP&issuer=GrowVera&algorithm=SHA1&digits=6&period=30";
  const svg = qrSvg(otpauth);
  const { modules } = create(otpauth, { errorCorrectionLevel: "M" });
  let dark = 0;
  for (let r = 0; r < modules.size; r++) for (let c = 0; c < modules.size; c++) if (modules.get(r, c)) dark++;
  assert.equal((svg.match(/h1v1h-1z/g) ?? []).length, dark, "one square per dark module");
  assert.match(svg, new RegExp(`viewBox="0 0 ${modules.size + 8} ${modules.size + 8}"`), "4-module quiet zone on each side");
  assert.equal(qrSvg(otpauth), svg, "the same code every time");
  assert.ok(!svg.includes("JBSWY3DP") && !svg.includes("otpauth"), "the secret is drawn, not written into the SVG as text");
  assert.deepEqual(svg.match(/https?:\/\/[^"]+/g), ["http://www.w3.org/2000/svg"], "no URL in the SVG except its namespace");
  const qrSrc = src("src/lib/portalQr.ts");
  assert.match(qrSrc, /from "qrcode\/lib\/core\/qrcode"/, "only the pure encoder is imported");
  assert.doesNotMatch(qrSrc.replace("http://www.w3.org/2000/svg", ""), /from "qrcode"|require\(|fetch\(|https?:\/\//, "no main entry, no fetch, no outside address (the SVG namespace aside)");
  const twoStep = src("src/app/portal/setup/2fa/page.tsx");
  assert.match(twoStep, /qrSvg\(setup\.otpauth/, "the two-step page draws the QR code from the setup link");
  assert.doesNotMatch(twoStep, /https?:\/\//, "the two-step page calls no outside address");

  // Support links the guide, at the path the PDF is served from.
  assert.equal(Invite.GUIDE_PATH, GUIDE_URL_PATH);
  assert.match(src("src/app/portal/support/page.tsx"), /href=\{GUIDE_PATH\}/, "the Support page links the guide");

  // The guide's words: each claim is backed by a screen, and the two promises with no screen behind them are gone.
  const guide = src("ops/portal-guide/guide.md");
  assert.match(guide, /scan the square code \(QR code\) shown on the portal page/);
  assert.match(guide, /\*\*Support\*\*: how to reach us, and this guide to download again/);
  assert.doesNotMatch(guide, /lock the account/, "no page can lock an account yet");
  assert.doesNotMatch(guide, /using one of your recovery codes/, "no page sets up a new authenticator app");
  assert.match(guide, /contact us and we will reset your two-step sign-in/);
  assert.doesNotMatch(src("src/app/portal/PasskeyButtons.tsx"), /add one later/i, "no page adds a passkey later");
  assert.ok(Buffer.from(Pdf.GUIDE_PDF_BASE64, "base64").includes(Buffer.from("%PDF")), "the rebuilt guide is a PDF");

  // /guides/ is kept out of search results by a header rule (static files on the Worker get next.config.ts headers).
  assert.match(src("next.config.ts"), /source: "\/guides\/:path\*", headers: \[\{ key: "X-Robots-Tag", value: "noindex, nofollow" \}\]/);
  out(`ok 13 guide matches the portal: QR code drawn locally (${dark} modules, no outside address), guide linked from Support, two unbacked promises removed, /guides/ noindex`);
}

// ----- helpers for 14 onwards: a client taken through the real sign-in path, and a database that fails chosen statements
const Crypto = await import("../src/lib/portalCrypto");
const NEW_PASSWORD = "Kangaroo-Harbour-2026!";
let ipSeq = 10;
const freshIp = () => `192.0.2.${ipSeq++}`;

/** Invites (dry run), signs in with the temporary password, changes it, sets up two-step and skips the passkey: a finished client. */
async function finishedClient(email: string, now = new Date()) {
  const inv = must(await Invite.inviteByEmail(email, "Basem", { dryRun: true, now }));
  const temp = tempIn(inv.rendered!.text);
  const s1 = must(await Auth.signInPassword(email, temp, freshIp(), now));
  const s2 = must(await Auth.changePassword((await Auth.getSession(s1.token, now))!, NEW_PASSWORD, now));
  assert.equal(s2.stage, "totp-setup");
  const cur2 = (await Auth.getSession(s2.token, now))!;
  const setup = must(await Auth.beginTotpSetup(cur2, now));
  const code = await Crypto.totpCode(setup.secret, Crypto.totpStepAt(now));
  const s3 = must(await Auth.confirmTotpSetup((await Auth.getSession(s2.token, now))!, code, now));
  const s4 = must(await Auth.skipPasskey((await Auth.getSession(s3.token, now))!, now));
  assert.equal(s4.stage, "full");
  return { code: inv.clientCode, user: (await Auth.findUserByUsername(email))!, token: s4.token, secret: setup.secret, recovery: s3.recoveryCodes };
}

/** The test database, except that any statement `shouldFail` picks throws when it runs (inside a batch too). */
function faulty(shouldFail: (q: string) => boolean) {
  const wrap = (q: string, s: Stmt): Stmt =>
    ({
      bind: (...v: unknown[]) => wrap(q, s.bind(...v)),
      all: async () => {
        if (shouldFail(q)) throw new Error("simulated database failure");
        return s.all();
      },
      run: async () => {
        if (shouldFail(q)) throw new Error("simulated database failure");
        return s.run();
      },
      exec: () => {
        if (shouldFail(q)) throw new Error("simulated database failure");
        return s.exec();
      },
    }) as Stmt;
  return { prepare: (q: string) => wrap(q, h.db.prepare(q)), batch: h.db.batch };
}
async function withDb<T>(db: unknown, fn: () => Promise<T>): Promise<T> {
  setD1ForTests(db as never);
  try {
    return await fn();
  } finally {
    setD1ForTests(h.db as never);
  }
}
const sessionsRead = /^SELECT[\s\S]*FROM "PortalSessions"/;
const sessionsWrite = /^UPDATE "PortalSessions"/;
const credsRead = /^SELECT[\s\S]*FROM "PortalCredentials"/;
const credsWrite = /^UPDATE "PortalCredentials"/;
const usersWrite = /^UPDATE "PortalUsers"/;
const nth = (re: RegExp, n: number) => {
  let seen = 0;
  return (q: string) => re.test(q) && ++seen === n;
};
const liveSessions = (userId: string, now: Date) => rowsOf("PortalSessions").filter((s) => s.UserId === userId && String(s.ExpiresAt) > now.toISOString()).length;

// ===== 14. finding 3: every write is checked, a failed sign-out is reported, single-use steps succeed once
{
  const now = new Date();

  // Reissue: a failed read of the sessions (which used to look like "no sessions") refuses, and nothing changes.
  const a = await finishedClient("f3-read@test.example", now);
  const hashA = userRow("f3-read@test.example")?.PasswordHash;
  for (const [label, rule] of [["sessions read fails", (q: string) => sessionsRead.test(q)], ["sessions write fails", (q: string) => sessionsWrite.test(q)]] as const) {
    const r = refused(await withDb(faulty(rule), () => Auth.reissueLogin(a.user, {}, now)));
    assert.equal(r.error, Auth.REISSUE_SIGN_OUT_FAILED, label);
    assert.equal(userRow("f3-read@test.example")?.PasswordHash, hashA, `${label}: the client's password is unchanged`);
    assert.ok(await Auth.getSession(a.token, now), `${label}: their session still works (nothing was half done)`);
    const viaInvite = refused(await withDb(faulty(rule), () => Invite.reissueForClient(a.code, "Basem", { dryRun: true, now })));
    assert.equal(viaInvite.status, 502, `${label}: the admin is told it failed`);
    assert.equal(viaInvite.error, Auth.REISSUE_SIGN_OUT_FAILED);
    assert.ok(!("rendered" in viaInvite), `${label}: no email is built`);
  }

  // Reissue: the sign-out after the password change cannot be confirmed: reported, no email built.
  const late = refused(await withDb(faulty(nth(sessionsRead, 2)), () => Invite.reissueForClient(a.code, "Basem", { dryRun: true, now })));
  assert.equal(late.status, 502);
  assert.equal(late.error, Auth.REISSUE_SIGN_OUT_UNCONFIRMED);
  assert.ok(!("rendered" in late), "no email built when the second sign-out is unconfirmed");

  // Reissue with reset: a failed passkey read or write refuses before the password or two-step change.
  const b = await finishedClient("f3-passkey@test.example", now);
  await createRecords(TABLES.portalCredentials(), [{ UserId: b.user.id, CredentialId: "cred-f3", PublicKey: "pk-f3", CreatedAt: now.toISOString() }]);
  const hashB = userRow("f3-passkey@test.example")?.PasswordHash;
  for (const [label, rule] of [["passkey read fails", (q: string) => credsRead.test(q)], ["passkey write fails", (q: string) => credsWrite.test(q)]] as const) {
    const r = refused(await withDb(faulty(rule), () => Auth.reissueLogin(b.user, { resetSecurity: true }, now)));
    assert.equal(r.error, Auth.REISSUE_PASSKEYS_FAILED, label);
    const row = userRow("f3-passkey@test.example");
    assert.equal(row?.PasswordHash, hashB, `${label}: password unchanged`);
    assert.equal(row?.TotpEnabled, 1, `${label}: two-step unchanged`);
    assert.equal(rowsOf("PortalCredentials").find((c) => c.CredentialId === "cred-f3")?.PublicKey, "pk-f3", `${label}: the passkey is untouched, and the admin knows`);
  }
  // And when it works, the passkey and every session really are gone.
  must(await Auth.reissueLogin(b.user, { resetSecurity: true }, now));
  assert.equal(rowsOf("PortalCredentials").find((c) => String(c.CredentialId).startsWith("revoked-") && c.UserId === b.user.id)?.PublicKey, "");
  assert.equal(liveSessions(b.user.id, now), 0);
  assert.equal(await Auth.getSession(b.token, now), null, "the old session no longer signs in");

  // More than 1000 old session rows no longer hide a live one (the read is limited to unexpired rows, with no cap).
  const c = await finishedClient("f3-many@test.example", now);
  const oldRows = Array.from({ length: 1200 }, (_, i) => ({ UserId: c.user.id, TokenHash: `old-${i}`, Stage: "full", ExpiresAt: "2026-01-01T00:00:00.000Z", CreatedAt: "2026-01-01T00:00:00.000Z" }));
  raw.exec("UPDATE \"PortalSessions\" SET \"createdTime\" = '2099-01-01T00:00:00.000Z' WHERE \"UserId\" = '" + c.user.id + "'");
  assert.equal((await createRecords(TABLES.portalSessions(), oldRows)).length, 1200);
  must(await Auth.reissueLogin(c.user, {}, now));
  assert.equal(liveSessions(c.user.id, now), 0, "the live session is ended despite 1200 older rows");

  // disableUser: a failed write is reported; an unconfirmed sign-out is reported, and the session is refused anyway.
  const d = await finishedClient("f3-disable@test.example", now);
  assert.equal(refused(await withDb(faulty((q) => usersWrite.test(q)), () => Auth.disableUser(d.user, now))).error, Auth.DISABLE_FAILED);
  assert.equal(userRow("f3-disable@test.example")?.Status, "active");
  assert.ok(await Auth.getSession(d.token, now));
  assert.equal(refused(await withDb(faulty((q) => sessionsWrite.test(q)), () => Auth.disableUser(d.user, now))).error, Auth.DISABLE_SIGN_OUT_UNCONFIRMED);
  assert.equal(userRow("f3-disable@test.example")?.Status, "disabled");
  assert.equal(await Auth.getSession(d.token, now), null, "a disabled login's session is refused even before it is ended");
  must(await Auth.disableUser(d.user, now));
  assert.equal(liveSessions(d.user.id, now), 0);
  assert.equal(refused(await Auth.signInPassword("f3-disable@test.example", NEW_PASSWORD, freshIp(), now)).code, "invalid", "a disabled login cannot sign in");

  // Single use under a double submit: the temporary password, a password change, an authenticator code, a recovery code.
  const inv = must(await Invite.inviteByEmail("f3-race@test.example", "Basem", { dryRun: true, now }));
  const temp = tempIn(inv.rendered!.text);
  const pair = await Promise.all([Auth.signInPassword("f3-race@test.example", temp, freshIp(), now), Auth.signInPassword("f3-race@test.example", temp, freshIp(), now)]);
  assert.equal(pair.filter((r) => r.ok).length, 1, "the temporary password signs in once, even twice at the same moment");
  const tok = (pair.find((r) => r.ok) as { token: string }).token;
  const cur = (await Auth.getSession(tok, now))!;
  const changes = await Promise.all([Auth.changePassword(cur, NEW_PASSWORD, now), Auth.changePassword(cur, "Another-Strong-Pass-99", now)]);
  assert.equal(changes.filter((r) => r.ok).length, 1, "the forced password change happens once");

  const e = await finishedClient("f3-codes@test.example", now);
  const later = new Date(now.getTime() + 60_000);
  const signIn = async () => (await Auth.getSession(must(await Auth.signInPassword("f3-codes@test.example", NEW_PASSWORD, freshIp(), later)).token, later))!;
  const code = await Crypto.totpCode(e.secret, Crypto.totpStepAt(later));
  const [x, y] = [await signIn(), await signIn()];
  const codeRace = await Promise.all([Auth.verifySecondStep(x, code, later), Auth.verifySecondStep(y, code, later)]);
  assert.equal(codeRace.filter((r) => r.ok).length, 1, "one authenticator code signs in once");
  const [p, q] = [await signIn(), await signIn()];
  const recRace = await Promise.all([Auth.verifySecondStep(p, e.recovery[0], later), Auth.verifySecondStep(q, e.recovery[0], later)]);
  assert.equal(recRace.filter((r) => r.ok).length, 1, "one recovery code signs in once");
  assert.equal(Auth.recoveryCodesLeft((await Auth.findUserByUsername("f3-codes@test.example"))!.fields), 9);
  const stageRace = await signIn();
  const fresh = await Crypto.totpCode(e.secret, Crypto.totpStepAt(later) + 1);
  const advanceRace = await Promise.all([Auth.verifySecondStep(stageRace, fresh, new Date(later.getTime() + 30_000)), Auth.verifySecondStep(stageRace, e.recovery[1], later)]);
  assert.equal(advanceRace.filter((r) => r.ok).length, 1, "one sign-in session advances once");
  out("ok 14 finding 3: failed sign-out or passkey removal refuses and is reported (no email), 1200 old rows hide nothing, disable reports failure, single-use steps succeed once");
}

// ===== 15. finding 4: two-step setup cannot be replaced once it is on, and confirming ends the other setup sessions
{
  const now = new Date();
  const email = "f4-setup@test.example";
  const inv = must(await Invite.inviteByEmail(email, "Basem", { dryRun: true, now }));
  const s1 = must(await Auth.signInPassword(email, tempIn(inv.rendered!.text), freshIp(), now));
  const setupTok = must(await Auth.changePassword((await Auth.getSession(s1.token, now))!, NEW_PASSWORD, now)).token;
  // A second setup session, opened before the client finishes (a password sign-in while two-step is still off).
  const second = must(await Auth.signInPassword(email, NEW_PASSWORD, freshIp(), now));
  assert.equal(second.stage, "totp-setup");
  const setup = must(await Auth.beginTotpSetup((await Auth.getSession(setupTok, now))!, now));
  must(await Auth.confirmTotpSetup((await Auth.getSession(setupTok, now))!, await Crypto.totpCode(setup.secret, Crypto.totpStepAt(now)), now));
  assert.equal(await Auth.getSession(second.token, now), null, "confirming ends the other setup session");

  // Even a setup-stage session that is still live cannot replace or re-confirm a working authenticator app.
  const u = (await Auth.findUserByUsername(email))!;
  const token = Crypto.newToken();
  await createRecords(TABLES.portalSessions(), [{ UserId: u.id, TokenHash: await Crypto.sha256Hex(token), Stage: "totp-setup", ExpiresAt: new Date(now.getTime() + 600_000).toISOString(), CreatedAt: now.toISOString() }]);
  const before = userRow(email);
  const stale = (await Auth.getSession(token, now))!;
  assert.equal(refused(await Auth.beginTotpSetup(stale, now)).error, Auth.TOTP_ALREADY_ON);
  assert.equal(refused(await Auth.confirmTotpSetup(stale, "123456", now)).error, Auth.TOTP_ALREADY_ON);
  // A session holding a stale copy of the row (two-step looked off when it was read) is refused by the database check.
  const staleCopy = { session: stale.session, user: { ...u, fields: { ...u.fields, TotpEnabled: 0, TotpSecret: "" } } };
  assert.equal(refused(await Auth.beginTotpSetup(staleCopy, now)).error, Auth.TOTP_ALREADY_ON);
  const after = userRow(email);
  assert.equal(after?.TotpSecret, before?.TotpSecret, "the secret is unchanged");
  assert.equal(after?.TotpEnabled, 1);
  assert.equal(after?.RecoveryHashes, before?.RecoveryHashes, "the recovery codes are unchanged");
  out("ok 15 finding 4: two-step setup refused once on (also against a stale row), and confirming ends the other setup sessions");
}

// ===== 16. finding 5: the admin can switch a login off (with confirmation), and the page warns about ended clients
{
  const now = new Date();
  const email = "f5-off@test.example";
  const k = await finishedClient(email, now);
  const page = Admin.clientPage(k.code);
  const notes = () => rowsOf("ClientActivity").filter((a) => String(a.Summary ?? "").startsWith("Portal login switched off")).length;
  assert.equal(process.env.PORTAL_INVITE_SEND, undefined, "switching off works with invitation emails off");

  const snapshot = everyRow();
  assert.equal(await Admin.adminDisable(form({ code: k.code, confirm: Admin.DISABLE_CONFIRM }), notAdmin, now), "/admin/login");
  assert.equal(everyRow(), snapshot, "not signed in as admin: nothing changes");
  for (const confirm of [undefined, "", "yes", "reset", "SWITCH-OFF"]) {
    const r = await Admin.adminDisable(form({ code: k.code, ...(confirm === undefined ? {} : { confirm }) }), admin, now);
    assert.ok(r.startsWith(`${page}?error=`), `confirm=${confirm} is refused`);
    assert.match(decodeURIComponent(r), /Nothing changed: tick the box/);
  }
  assert.equal(everyRow(), snapshot, "without the confirmation nothing changes");

  // A failed write is reported, and nothing is noted.
  const failed = await withDb(faulty((q) => usersWrite.test(q)), () => Admin.adminDisable(form({ code: k.code, confirm: Admin.DISABLE_CONFIRM }), admin, now));
  assert.equal(failed, `${page}?error=${encodeURIComponent(Auth.DISABLE_FAILED)}`);
  assert.equal(userRow(email)?.Status, "active");
  assert.equal(notes(), 0);

  const done = await Admin.adminDisable(form({ code: k.code, confirm: Admin.DISABLE_CONFIRM }), admin, now);
  assert.ok(done.startsWith(`${page}?ok=`), done);
  assert.match(decodeURIComponent(done), /portal login switched off for f5-off@test\.example: they can no longer sign in/);
  assert.doesNotMatch(decodeURIComponent(done), TEMP_SHAPE);
  assert.equal(userRow(email)?.Status, "disabled");
  assert.equal(await Auth.getSession(k.token, now), null, "their open session ends");
  assert.equal(refused(await Auth.signInPassword(email, NEW_PASSWORD, freshIp(), now)).code, "invalid", "they cannot sign in");
  assert.equal(notes(), 1, "the activity trail records it");

  // The warning: an ended client (churned or lost) whose login still works.
  for (const s of ["churned", "lost"]) assert.match(Admin.portalAccessWarning(s, "active") ?? "", new RegExp(`marked ${s}, but their portal login still works`));
  for (const [s, l] of [["churned", "disabled"], ["active", "active"], ["paused", "active"], [undefined, "active"]] as const) assert.equal(Admin.portalAccessWarning(s, l), null, `${s}/${l}: no warning`);

  // The page and the action are wired to these, with the real admin check.
  assert.match(readFileSync("src/app/admin/clients/actions.ts", "utf8"), /adminDisable\(fd, isAdminRequest\)/);
  const detailPage = readFileSync("src/app/admin/clients/[id]/page.tsx", "utf8");
  assert.match(detailPage, /action=\{disableLoginAction\}/);
  assert.match(detailPage, /name="confirm" value=\{DISABLE_CONFIRM\} required/);
  assert.match(detailPage, /portalAccessWarning\(c\.Status, login\.fields\.Status\)/);
  out("ok 16 finding 5: switch off needs admin and confirmation, reports a failed write, ends the session and is noted; ended clients with a working login are flagged");
}

// ===== 17. finding 8: Reissue stops, before any change, when the login email and the client's contact email differ
{
  const now = new Date();
  const email = "f8-login@test.example";
  const k = await finishedClient(email, now);
  const setContact = (v: string | null) => raw.prepare(`UPDATE "Clients" SET "ContactEmail" = ? WHERE "ClientId" = ?`).run(v, k.code);
  const snapshotOf = () => JSON.stringify([userRow(email), rowsOf("PortalCredentials").filter((c) => c.UserId === k.user.id), rowsOf("ClientActivity").length]);

  for (const [contact, expect] of [
    ["new-person@test.example", /the portal login is f8-login@test\.example, but the client's contact email is now new-person@test\.example/],
    ["", /the client has no contact email on file/],
    [null, /the client has no contact email on file/],
  ] as const) {
    setContact(contact);
    const before = snapshotOf();
    for (const resetSecurity of [false, true]) {
      const r = refused(await Invite.reissueForClient(k.code, "Basem", { dryRun: true, now, resetSecurity }));
      assert.equal(r.status, 409, `contact ${JSON.stringify(contact)}, reset ${resetSecurity}`);
      assert.match(r.error, expect);
      assert.match(r.error, /Nothing changed and no email was sent/);
      assert.ok(!("rendered" in r), "no email built");
    }
    const viaAdmin = decodeURIComponent(await Admin.adminReissue(form({ code: k.code }), admin, { dryRun: true }));
    assert.ok(viaAdmin.startsWith(`${Admin.clientPage(k.code)}?error=`));
    assert.match(viaAdmin, expect, "the admin sees both addresses");
    assert.equal(snapshotOf(), before, "no password, two-step, passkey or activity change");
    assert.ok(await Auth.getSession(k.token, now), "the client is not signed out");
  }

  // The same address with different case or spaces is the same address.
  setContact("  F8-Login@Test.example ");
  const ok = must(await Invite.reissueForClient(k.code, "Basem", { dryRun: true, now }));
  assert.equal(ok.rendered?.to, email);
  assert.match(readFileSync("src/app/admin/clients/[id]/page.tsx", "utf8"), /reissueAddressProblem\(login\.fields\.Username, c\.ContactEmail\)/, "the client page warns before Reissue");
  out("ok 17 finding 8: Reissue refused (409, both addresses shown to the admin, nothing changed) when the contact email differs or is missing");
}

// ===== 18. finding 9: the part before the @ only blocks a password when it is 4 or more characters
{
  const accept = (pw: string, user: string) => assert.equal(Crypto.checkNewPassword(pw, user).ok, true, `${pw} for ${user} is accepted`);
  const reject = (pw: string, user: string) => assert.equal(Crypto.checkNewPassword(pw, user).ok, false, `${pw} for ${user} is refused`);
  accept("Jolly-Kangaroo-Harbour", "j@example.com");
  accept("Majorly-Harbour-2026", "jo@example.com");
  accept("Banner-Harbour-2026", "ann@example.com");
  reject("Hannah-Harbour-2026", "anna@example.com");
  reject("John-Harbour-2026!", "john@example.com");
  reject("x-j@example.com-Harbour", "j@example.com");
  reject("short", "j@example.com");
  reject("aaaaaaaaaaaaaaaa", "j@example.com");
  assert.equal(Crypto.LOCAL_PART_MIN, 4);
  out("ok 18 finding 9: a 1 to 3 character name before the @ no longer blocks ordinary letters; 4 or more, and the whole address, still do");
}

// ===== 19. review follow-ups: a failed sign-out is not reported as signed out; a failed step write is not "already
// completed"; a sign-in whose password was replaced (or login switched off) after its check opens no session
{
  const now = new Date();
  const later = new Date(now.getTime() + 120_000);

  // endSession: true = ended now, false = already ended, null = the write failed and the session is still live.
  const a = await finishedClient("r19-logout@test.example", now);
  const curA = (await Auth.getSession(a.token, now))!;
  assert.equal(await withDb(faulty((q) => sessionsWrite.test(q)), () => Auth.endSession(curA, now)), null, "a failed write answers null");
  assert.ok(await Auth.getSession(a.token, now), "and the session is still live");
  assert.equal(await Auth.endSession(curA, now), true);
  assert.equal(await Auth.endSession(curA, now), false, "a second end answers false");
  // The sign-out action drops the cookie only on true or false, and otherwise tells the client on the portal page.
  const portalActions = readFileSync("src/app/portal/actions.ts", "utf8");
  assert.match(portalActions, /if \(ended !== true && ended !== false\) redirect\("\/portal\?signout=failed"\);\s*\}\s*await clearPortalCookie\(\);/);
  assert.match(readFileSync("src/app/portal/page.tsx", "utf8"), /\.signout === "failed"/);

  // advance: a failed write is "could not be saved" (the client can retry), not "already completed".
  const b = await finishedClient("r19-advance@test.example", now);
  const atTotp = (await Auth.getSession(must(await Auth.signInPassword("r19-advance@test.example", NEW_PASSWORD, freshIp(), later)).token, later))!;
  assert.equal(atTotp.session.fields.Stage, "totp");
  const totp = await Crypto.totpCode(b.secret, Crypto.totpStepAt(later));
  const failedStep = refused(await withDb(faulty((q) => sessionsWrite.test(q)), () => Auth.verifySecondStep(atTotp, totp, later)));
  assert.equal(failedStep.code, "unavailable");
  assert.equal(failedStep.error, Auth.STEP_NOT_SAVED);
  assert.ok(liveSessions(b.user.id, later) >= 1, "the sign-in session was not spent");

  // A database that runs `before` once, just ahead of the first statement `match` picks.
  const interleave = (match: (q: string) => boolean, before: () => void) => {
    let fired = false;
    return faulty((q) => {
      if (!fired && match(q)) {
        fired = true;
        before();
      }
      return false;
    });
  };
  const replaceHash = (userId: string) => () => raw.exec(`UPDATE "PortalUsers" SET "PasswordHash" = 'replaced-by-a-reissue' WHERE "id" = '${userId}'`);
  const switchOff = (userId: string) => () => raw.exec(`UPDATE "PortalUsers" SET "Status" = 'disabled' WHERE "id" = '${userId}'`);
  const lastLoginWrite = (q: string) => usersWrite.test(q) && q.includes("LastLoginAt");

  // Password sign-in: the password passed its check, then a reissue replaced it before LastLoginAt was written.
  const c = await finishedClient("r19-race@test.example", now);
  const beforeC = liveSessions(c.user.id, later);
  const raced = refused(await withDb(interleave(lastLoginWrite, replaceHash(c.user.id)), () => Auth.signInPassword("r19-race@test.example", NEW_PASSWORD, freshIp(), later)));
  assert.equal(raced.code, "invalid", "the old password opens nothing once the reissue has landed");
  assert.equal(liveSessions(c.user.id, later), beforeC, "no session was opened");

  // The same with a switch-off landing in between.
  const d = await finishedClient("r19-off@test.example", now);
  const beforeD = liveSessions(d.user.id, later);
  assert.equal(refused(await withDb(interleave(lastLoginWrite, switchOff(d.user.id)), () => Auth.signInPassword("r19-off@test.example", NEW_PASSWORD, freshIp(), later))).code, "invalid");
  assert.equal(liveSessions(d.user.id, later), beforeD);

  // The temporary password: checked, then replaced by a reissue before it was spent.
  const inv19 = must(await Invite.inviteByEmail("r19-temp@test.example", "Basem", { dryRun: true, now }));
  const temp19 = tempIn(inv19.rendered!.text);
  const tempUser = (await Auth.findUserByUsername("r19-temp@test.example"))!;
  const tempWrite = (q: string) => usersWrite.test(q) && q.includes("TempUsedAt");
  assert.equal(refused(await withDb(interleave(tempWrite, replaceHash(tempUser.id)), () => Auth.signInPassword("r19-temp@test.example", temp19, freshIp(), now))).code, "used");
  assert.equal(liveSessions(tempUser.id, now), 0, "no session from the replaced temporary password");
  assert.ok(!userRow("r19-temp@test.example")?.TempUsedAt, "the replacement login's temporary password is not spent by the old one");

  // Control: with nothing in between, the same sign-in still works.
  must(await Auth.signInPassword("r19-advance@test.example", NEW_PASSWORD, freshIp(), later));
  out("ok 19 review follow-ups: failed sign-out keeps the client signed in and says so; failed step write is not 'already completed'; a reissue or switch-off after the password check opens no session");
}

// ----- 20: Microsoft Clarity never records a portal page (sign-in, two-step setup, recovery codes, support)
{
  const { isClarityPath } = await import("../src/components/ClarityScript");
  for (const p of ["/portal", "/portal/", "/portal/login", "/portal/setup/password", "/portal/setup/2fa", "/portal/setup/passkey", "/portal/verify", "/portal/support"]) {
    assert.equal(isClarityPath(p), false, `Clarity must not run on ${p}`);
  }
  // The prefix rule matches whole path segments only, and public pages are still recorded.
  assert.equal(isClarityPath("/portals"), true);
  assert.equal(isClarityPath("/"), true);
  assert.equal(isClarityPath("/services"), true);
  out("ok 20 Clarity is off on every portal page");
}

setD1ForTests(null);
out("portal:test passed");
