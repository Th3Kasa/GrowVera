/**
 * Offline tests for the lead generation system (npm run leads:test, in CI).
 * No network: fixtures and stub fetchers only.
 */
import assert from "node:assert/strict";
import { mkdtempSync, readFileSync, readdirSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { findBannedClaims } from "../../src/lib/claims";
import { lintBatch } from "../../src/lib/outreachLint";
import http from "node:http";
import { candidates, fixtureDeps } from "./fixtures";
import * as cli from "./cli";
import { scoreLead } from "./score";
import { guardedFetch } from "./fetchSafe";
import { addressShown } from "./signals";
import { draftSha, gatedTransition, transition, weeklyLetterCount, WEEKLY_LETTER_CAP } from "./queue";
import { dueTouches } from "./schedule";
import { assertNotSuppressed, syncSuppression } from "./send";
import { run as siteTests } from "./tests/site";
import { run as queueTests } from "./tests/queue";
import { run as studyTests } from "./tests/study";
import { run as probeTests } from "../tests/airtableProbe";
import { run as autoTests } from "./tests/auto";
import { run as routeTests } from "./tests/route";
import { run as gatesTests } from "./tests/gates";
import { run as repliesTests } from "./tests/replies";
import { run as exportTests } from "./tests/export";
import { run as instantlyTests } from "./tests/instantly";
import { run as sequenceTests } from "./tests/sequence";
import { run as abnTests } from "./tests/abn";
import { run as providerTests } from "./tests/provider";
import { run as minicheckTests } from "./tests/minicheck";

async function main() {
  // storeDir() reads LEADGEN_DIR at call time.
  process.env.LEADGEN_DIR = join(mkdtempSync(join(tmpdir(), "leadgen-")), ".leadgen");
  // Each area's own tests.
  await siteTests();
  await queueTests();
  await probeTests();
  await studyTests();
  await autoTests();
  await routeTests();
  await gatesTests();
  await repliesTests();
  await exportTests();
  await instantlyTests();
  await sequenceTests();
  await abnTests();
  await providerTests();
  await minicheckTests();

  // DNS rebinding: the default fetcher checks the address it connects to.
  {
    const server = http.createServer((_q, r) => r.end("private")).listen(0, "127.0.0.1");
    await new Promise((ok) => server.once("listening", ok));
    const port = (server.address() as { port: number }).port;
    await assert.rejects(() => guardedFetch(`http://localhost:${port}/`), /non-public/, "guardedFetch refuses a host that resolves to loopback at connect time");
    server.close();
  }

  // End to end: the dry run, in a temp store, without PDFs (CI has no browser download).
  const now = new Date("2026-12-10T10:00:00+11:00");
  const r = await cli.dryRun({ now, pdf: false, log: () => {} });

  assert.equal(r.queue.length, 20, "a batch of 20 first emails");
  assert.equal(r.sequences.length, 20, "20 v2 sequences from the same fixtures");
  for (const s of r.sequences) assert.equal(s.verdict, "pass", `${s.leadId}: ${s.reasons.join("; ")}`);
  assert.equal(readdirSync(join(r.batch, "sequences")).length, 60, "three emails per sequence");
  assert.ok(r.lint.ok, "first emails pass outreach:lint");
  assert.equal(r.refused.length, 2, "two fixture addresses are refused by the consent checks");
  assert.ok(r.refused.some((x) => /cl 4\(2\)\(d\)/.test(x)), "a contact page saying 'no unsolicited marketing' blocks inferred consent");
  assert.ok(r.refused.some((x) => /not found on the page/.test(x)), "an address not shown on the page is refused");

  // Places content is never stored: no review counts, ratings, or Places-only fields.
  const stored = readFileSync(join(r.store.dir, "leads.json"), "utf8") + readFileSync(join(r.store.dir, "queue.json"), "utf8");
  for (const k of ["reviewCount", "userRatingCount", "rating", "displayName", "formattedAddress", "nationalPhoneNumber"]) assert.ok(!stored.includes(`"${k}"`), `store has no "${k}" field`);
  for (const c of candidates()) assert.ok(!stored.includes(`"${c.reviewCount}"`) && !new RegExp(`\\b${c.reviewCount} (?:Google )?reviews\\b`).test(stored), `review count of ${c.name} not stored`);
  // Addresses live only in the evidence log, never in leads.json.
  assert.ok(!readFileSync(join(r.store.dir, "leads.json"), "utf8").includes("@"), "leads.json holds no email address");
  for (const c of r.store.contacts()) {
    assert.equal(c.basis, "role");
    assert.ok(c.pageCheck.addressShown && !c.pageCheck.refusalPhrase && c.noRefusalStatement, "every stored address has its consent evidence");
  }

  // First emails: one finding, dated, specific to the installer, source line, STOP and unsubscribe, claims-clean.
  const emails = readdirSync(join(r.batch, "emails")).filter((f) => f.endsWith(".md"));
  assert.equal(emails.length, 20);
  for (const f of emails) {
    const text = readFileSync(join(r.batch, "emails", f), "utf8");
    assert.deepEqual(findBannedClaims(text, { publicEnginesRaw: "" }), [], `${f} passes the claims guard`);
    assert.match(text, /growvera\.com\.au\/audit\?c=[A-Z2-9]{6}&utm_source=email/, `${f} has its /audit?c= code`);
    assert.match(text, /\.example\b/, `${f} names the installer's own domain (fails the remove-the-name test)`);
    assert.match(text, /I found this address on your website's contact page on \d{1,2} \w+ \d{4}\./, `${f} says where the address came from`);
    assert.ok(text.includes("Reply STOP and I'll remove you within 2 business days.") && text.includes("{{unsubscribe_url}}"), `${f} has the STOP line and the unsubscribe link`);
    assert.ok(!/you asked/i.test(text), `${f} does not claim they asked`);
  }

  // Lint rules for cold email.
  const good = r.queue[0].draft;
  const lintOne = async (raw: string) => (await lintBatch([{ path: join(r.batch, "emails", "x.md"), raw }], { today: "2026-12-10" })).files[0].failures.map((f) => f.rule);
  assert.ok((await lintOne(good.replace(/I found this address[^\n]*\n/, ""))).includes("cold-source"), "no source line fails");
  assert.ok((await lintOne(good.replace("I'm Sam", "You asked me to write. I'm Sam"))).includes("cold-opening"), "claiming they asked fails");
  assert.ok((await lintOne(good.replace("step: 0", "step: 3"))).includes("followup-step"), "a third follow-up fails");
  assert.ok((await lintOne(good.replace("Reply STOP and I'll remove you within 2 business days.", ""))).includes("opt-out"), "no STOP line fails");
  const leaked = await lintBatch([{ path: "ops/drafts/batches/x/cold.md", raw: good }], { today: "2026-12-10" });
  assert.ok(!leaked.ok && leaked.files[0].failures.some((f) => f.rule === "sender-block"), "a dry-run email outside the dry-run folder fails on the sample sender");

  // The consent evidence gate, with the fixture site.
  const lead = r.store.leads().find((l) => l.site.finalUrl?.includes("nepean-sun-solar"))!;
  const base = { email: "hello@nepean-sun-solar.example", pageUrl: "https://nepean-sun-solar.example/contact", basis: "role" as const, noRefusalStatement: true, by: "Basem", now };
  await assert.rejects(() => cli.checkContact(lead, { ...base, pageUrl: "https://www.facebook.com/x" }, fixtureDeps()), /own site/, "an address from another site is refused");
  await assert.rejects(() => cli.checkContact(lead, { ...base, noRefusalStatement: false }, fixtureDeps()), /no-refusal-statement/, "the person must confirm the no-refusal check");
  await assert.rejects(() => cli.checkContact(lead, { ...base, basis: "staff" as never }, fixtureDeps()), /--basis/, "only owner or role addresses");
  const guessed = await cli.checkContact(lead, { ...base, email: "basem.guess@nepean-sun-solar.example" }, fixtureDeps());
  assert.throws(() => r.store.addContact(guessed), /not found on the page/, "a guessed address is refused");

  // addressShown matches the whole address only; addContact itself checks the page is on the lead's own site.
  {
    assert.equal(addressShown("<p>Write to myinfo@acme-solar.example today</p>", "info@acme-solar.example"), false, "myinfo@ does not confirm info@");
    assert.equal(addressShown("<p>Email info@acme-solar.example.</p>", "info@acme-solar.example"), true);
    assert.equal(addressShown('<a href="mailto:info@acme-solar.example">Email us</a>', "info@acme-solar.example"), true);
    assert.equal(addressShown("<p>info@acme-solar.example.au</p>", "info@acme-solar.example"), false, "a longer domain does not match");
    const ok = await cli.checkContact(lead, base, fixtureDeps());
    assert.throws(() => r.store.addContact({ ...ok, pageUrl: "https://elsewhere.example/contact" }), /lead's own site/, "addContact refuses a page on another site even if a caller skips checkContact");
  }

  // The site check and lead records carry no address: addresses live only in the evidenced contact record
  // (the collector's full s16(5) record or a hand-entered one; tests/auto.ts).
  for (const l of r.store.leads()) assert.ok(!JSON.stringify(l.site).includes("@"), "site check output carries no address");

  // Sending: approve (lint + confirmation) then mark sent; the email_sent event drives the follow-ups.
  {
    const store = r.store;
    const item = store.queue().find((q) => q.step === "email")!;
    await assert.rejects(() => gatedTransition(store, item.key, "approved", "Basem", now, { confirmed: true }), /outreach:lint failed/, "the sample sender cannot be approved outside a dry run");
    store.putQueueItem({ ...item, lint: { ok: true, at: now.toISOString(), draftSha: draftSha(item.draft), report: "" } });
    await assert.rejects(() => gatedTransition(store, item.key, "approved", "Basem", now, {}), /outreach:lint failed|--confirmed/, "approval needs the on-phone confirmation");
    // Stand-in for a real-sender draft that passed lint (the gate re-lints, so stamp it again).
    const fresh = store.queue().find((q) => q.key === item.key)!;
    store.putQueueItem({ ...fresh, lint: { ok: true, at: now.toISOString(), draftSha: draftSha(fresh.draft), report: "" } });
    transition(store, item.key, "approved", "Basem", now);
    transition(store, item.key, "posted", "Basem", now);
    assert.ok(store.events(item.leadId).some((e) => e.type === "email_sent" && e.step === "email"), "sending records email_sent");
    const due = dueTouches(store, new Date("2026-12-13T10:00:00+11:00")).due.filter((t) => t.leadId === item.leadId);
    assert.deepEqual(due.map((t) => t.step), ["followup1"], "follow-up 1 is due on day +3");
    // The weekly cap counts first emails however they were recorded (queue or by hand).
    const before = weeklyLetterCount(store, now);
    assert.equal(before, 1, "the email marked sent counts once");
    for (let i = before; i < WEEKLY_LETTER_CAP; i++) store.appendEvent({ type: "email_sent", leadId: `cap-${i}`, at: now.toISOString(), step: "email", by: "Basem" });
    assert.equal(weeklyLetterCount(store, now), WEEKLY_LETTER_CAP);
    const another = store.queue().find((q) => q.step === "email" && q.status === "pending_review")!;
    store.putQueueItem({ ...another, lint: { ok: true, at: now.toISOString(), draftSha: draftSha(another.draft), report: "" } });
    transition(store, another.key, "approved", "Basem", now);
    assert.throws(() => transition(store, another.key, "posted", "Basem", now), /weekly cap/, "the 21st first email in a week is refused");
  }

  // The site examples in ops/drafts pass, one batch per kind.
  for (const kind of ["letter", "callcard"]) {
    const dir = join(process.cwd(), "ops/drafts/site-examples", kind);
    const drafts = readdirSync(dir).map((f) => ({ path: `ops/drafts/site-examples/${kind}/${f}`, raw: readFileSync(join(dir, f), "utf8") }));
    assert.ok((await lintBatch(drafts, { today: "2026-11-12" })).ok, `ops/drafts/site-examples/${kind} passes outreach:lint`);
  }

  // Letters and calls are off unless explicitly opted in (owner decision 10 Dec 2026).
  delete process.env.LEADGEN_OPT_IN;
  assert.throws(() => cli.requireOptIn("letters"), /switched off/);
  assert.throws(() => cli.requireOptIn("calls"), /switched off/);
  process.env.LEADGEN_OPT_IN = "letters";
  assert.doesNotThrow(() => cli.requireOptIn("letters"));
  assert.throws(() => cli.requireOptIn("calls"), /switched off/);
  delete process.env.LEADGEN_OPT_IN;

  // Scoring: tier caps and freshness.
  const site = r.store.leads()[0].site;
  const stale = scoreLead({ site, reviewCount: 40, now: new Date("2026-12-30T10:00:00+11:00") });
  assert.equal(stale.grade, "D", "a 20-day-old site check is capped at D");
  assert.match(stale.cap ?? "", /14-day rule/);
  assert.ok(!JSON.stringify(scoreLead({ site, reviewCount: 47, now })).includes("47"), "score output never carries the review count");
  assert.equal(scoreLead({ site, reviewCount: 5, now }).disqualified, "too few Google reviews for the ICP");

  // --by must be a real person.
  assert.equal(cli.leadCode("FIXTURE_x"), cli.leadCode("FIXTURE_x"), "codes are stable");
  // Opt-outs reach the site's do-not-contact list (the store /api/unsubscribe writes to), with no network when the CRM is unset.
  {
    const saved = { k: process.env.AIRTABLE_API_KEY, b: process.env.AIRTABLE_BASE_ID, be: process.env.CRM_BACKEND, f: globalThis.fetch };
    try {
      delete process.env.CRM_BACKEND;
      delete process.env.AIRTABLE_API_KEY;
      delete process.env.AIRTABLE_BASE_ID;
      assert.match((await syncSuppression([], "x"))[0], /no email address/);
      assert.match((await syncSuppression(["a@b.example"], "x"))[0], /by hand/, "unset CRM falls back to the manual reminder");
      process.env.AIRTABLE_API_KEY = "test-only";
      process.env.AIRTABLE_BASE_ID = "appTEST";
      const posted: string[] = [];
      globalThis.fetch = (async (_u: unknown, init?: { method?: string; body?: string }) => {
        if (init?.method === "POST") {
          posted.push(init.body ?? "");
          return new Response(JSON.stringify({ records: [{ id: "rec1", fields: { Email: "a@b.example" }, createdTime: "" }] }), { status: 200 });
        }
        return new Response(JSON.stringify({ records: [] }), { status: 200 });
      }) as typeof fetch;
      const lines = await syncSuppression(["A@b.example", "a@b.example"], "replied STOP");
      assert.equal(posted.length, 1, "one Suppression row per address, case-insensitive");
      assert.ok(posted[0].includes("a@b.example") && /added to the do-not-contact list/.test(lines[0]));
    } finally {
      globalThis.fetch = saved.f;
      for (const [k, v] of [["AIRTABLE_API_KEY", saved.k], ["AIRTABLE_BASE_ID", saved.b], ["CRM_BACKEND", saved.be]] as const) {
        if (v === undefined) delete process.env[k];
        else process.env[k] = v;
      }
    }
  }
  // The do-not-contact check before an email is marked ready: Airtable here, D1 in scripts/d1-test.ts; no store fails closed.
  {
    const saved = { k: process.env.AIRTABLE_API_KEY, b: process.env.AIRTABLE_BASE_ID, be: process.env.CRM_BACKEND, f: globalThis.fetch };
    try {
      delete process.env.CRM_BACKEND;
      delete process.env.AIRTABLE_API_KEY;
      delete process.env.AIRTABLE_BASE_ID;
      await assert.rejects(() => assertNotSuppressed("a@b.example"), /not configured/, "no CRM: refuse rather than skip the check");
      process.env.AIRTABLE_API_KEY = "test-only";
      process.env.AIRTABLE_BASE_ID = "appTEST";
      globalThis.fetch = (async (u: unknown) => {
        const hit = decodeURIComponent(String(u)).toLowerCase().includes("stopped@b.example");
        return new Response(JSON.stringify({ records: hit ? [{ id: "rec1", fields: { Email: "stopped@b.example" }, createdTime: "" }] : [] }), { status: 200 });
      }) as typeof fetch;
      await assert.rejects(() => assertNotSuppressed("Stopped@b.example"), /do-not-contact list \(airtable/, "an Airtable Suppression row blocks the email");
      await assertNotSuppressed("fine@b.example");
      globalThis.fetch = (async () => new Response("upstream error", { status: 503 })) as typeof fetch;
      await assert.rejects(() => assertNotSuppressed("fine@b.example"), /could not read the do-not-contact list/, "an Airtable outage refuses rather than reads as clear");
    } finally {
      globalThis.fetch = saved.f;
      for (const [k, v] of [["AIRTABLE_API_KEY", saved.k], ["AIRTABLE_BASE_ID", saved.b], ["CRM_BACKEND", saved.be]] as const) {
        if (v === undefined) delete process.env[k];
        else process.env[k] = v;
      }
    }
  }
  // The outreach workflow: kill switch, least privilege, and run steps that only call npm (nothing printed by hand).
  {
    const wf = readFileSync(".github/workflows/outreach.yml", "utf8");
    // Off still runs when an Instantly campaign is set, but only to sync opt-outs: providerTick pauses the campaigns and uploads nothing (tests/provider.ts).
    assert.match(wf, /^\s+if: vars\.LEADGEN_AUTOSEND == 'batch' \|\| vars\.LEADGEN_AUTOSEND == 'auto' \|\| vars\.INSTANTLY_CAMPAIGN_B != ''$/m, "every send is behind the kill switch");
    assert.match(wf, /^permissions:\n\s+contents: read$/m);
    assert.match(wf, /^concurrency:\n\s+group: outreach\n\s+cancel-in-progress: false$/m, "runs never overlap (the CRM store is last-writer-wins)");
    const runs = [...wf.matchAll(/^\s+(?:- )?run: (.+)$/gm)].map((m) => m[1].trim());
    assert.deepEqual(runs, ["npm ci", `npm run -s leads -- outreach "$ACTION" --by "\${BY:-outreach}"`, "npm run -s leads -- outreach cleanup"], "only npm steps; inputs reach the shell as env, never interpolated");
    assert.ok(!/echo|printenv|set -x|cat /i.test(runs.join("\n")));
  }

  // Public Actions logs: no prospect address, name, domain or URL reaches CLI output.
  {
    const { spawnSync } = await import("node:child_process");
    const store = r.store;
    const secrets = new Set<string>();
    for (const l of store.leads()) {
      if (l.site.identity.name) secrets.add(l.site.identity.name.toLowerCase());
      if (l.site.finalUrl) secrets.add(new URL(l.site.finalUrl).hostname.replace(/^www\./, "").toLowerCase());
    }
    for (const c of store.contacts()) secrets.add(c.email.toLowerCase());
    assert.ok(secrets.size > 20, "the fixture store has names, domains and addresses to leak");
    const key = store.queue()[0].key;
    const run = (...args: string[]) => {
      const p = spawnSync(process.execPath, ["--import", "tsx", "pipeline/leadgen/cli.ts", ...args], {
        encoding: "utf8",
        env: { ...process.env, GITHUB_ACTIONS: "true", LEADGEN_DIR: store.dir, GOOGLE_PLACES_API_KEY: "", AIRTABLE_API_KEY: "", AIRTABLE_BASE_ID: "", CRM_BACKEND: "" },
        timeout: 60_000,
      });
      return `${p.stdout}\n${p.stderr}`;
    };
    const out = [run("list"), run("queue", "list"), run("queue", "show", key), run("queue", "next"), run("due"), run("funnel"), run("collect", "--limit", "3"), run("outreach", "status"), run("outreach", "tick")].join("\n").toLowerCase();
    assert.ok(out.includes(key.toLowerCase()), "opaque queue keys are still logged");
    const leaked = [...secrets].filter((s) => out.includes(s));
    assert.deepEqual(leaked, [], `prospect details reached the public log: ${leaked.slice(0, 5).join(", ")}`);
    assert.ok(!/https?:\/\/|[a-z0-9._%+-]+@[a-z0-9.-]+\.[a-z]{2,}/i.test(out), "no URL or email address of any kind in the log");
  }

  // Follow-ups are new messages (no In-Reply-To), so no subject may pretend to be a reply ("Re:").
  {
    const { buildColdEmail, DRY_RUN_SENDER } = await import("./letters");
    const lead = r.store.leads().find((l) => l.site.finalUrl)!;
    const contact = { email: "info@example.test", pageUrl: `${lead.site.finalUrl}contact`, seenAt: "2026-12-10T00:00:00.000Z" };
    for (const step of [0, 1, 2] as const) {
      const { draft } = buildColdEmail(lead, { sender: DRY_RUN_SENDER, businessName: "there", contact, step, firstSentAt: "2026-12-10T00:00:00.000Z" });
      const subject = draft.match(/^subject:\s*(.*)$/m)?.[1] ?? "";
      assert.ok(subject && !/^\W*(?:re|fwd?)\s*:/i.test(subject), `step ${step} subject does not pose as a reply: ${subject}`);
      if (step === 1) assert.match(subject, /^Following up: /, "follow-up 1 says it is a follow-up");
    }
  }

  // The sender's phone (required) and postal address (optional) come only from SENDER_PHONE / SENDER_POSTAL_ADDRESS: fail closed on the phone, and masked in public logs.
  {
    const { realSender, buildColdEmail } = await import("./letters");
    const { senderProblems, SENDER } = await import("../../src/lib/sender");
    const { LEGAL_PARTY_NAME: OPERATOR_NAME } = await import("../../src/lib/legalParty");
    const { EXAMPLE_SENDER } = await import("../../src/lib/outreachLint");
    const { installRedactingConsole } = await import("./log");
    const saved = { phone: process.env.SENDER_PHONE, address: process.env.SENDER_POSTAL_ADDRESS };
    const set = (phone?: string, address?: string) => {
      if (phone === undefined) delete process.env.SENDER_PHONE;
      else process.env.SENDER_PHONE = phone;
      if (address === undefined) delete process.env.SENDER_POSTAL_ADDRESS;
      else process.env.SENDER_POSTAL_ADDRESS = address;
    };
    try {
      assert.equal(SENDER.legalName, OPERATOR_NAME);
      set(undefined, undefined);
      assert.equal(realSender(), undefined, "no phone: no real sender");
      assert.ok(senderProblems().some((p) => p.includes("SENDER_PHONE")), "the missing phone is named");
      assert.ok(!senderProblems().some((p) => p.includes("SENDER_POSTAL_ADDRESS")), "a missing postal address is not a problem");
      set(undefined, EXAMPLE_SENDER.postalAddress);
      assert.equal(realSender(), undefined, "an address without a phone is still no real sender");
      // Another number in the ACMA fiction range, so the linter's "sample value" rule doesn't fire.
      set("02 5550 9876", undefined);
      const noAddress = realSender();
      assert.ok(noAddress && noAddress.phone === "02 5550 9876" && noAddress.postalAddress === "", "phone without address: a real sender, with no postal address");
      {
        // The email built for it has no postal line, and the linter passes its sender block (real-draft path, checked against the recorded sender).
        const lead = r.store.leads().find((l) => l.site.finalUrl)!;
        const contact = { email: "info@example.test", pageUrl: `${lead.site.finalUrl}contact`, seenAt: "2026-12-10T00:00:00.000Z" };
        const { draft } = buildColdEmail(lead, { sender: noAddress!, businessName: "there", contact, step: 0, firstSentAt: "2026-12-10T00:00:00.000Z" });
        assert.ok(!/^Postal address:/m.test(draft), "no postal line when none is set");
        assert.match(draft, /^Phone: 02 5550 9876$/m, "the phone line is there");
        const report = await lintBatch([{ path: join(r.batch, "emails", "nopostal.md"), raw: draft }], { today: "2026-12-10" });
        const senderFails = report.files.flatMap((f) => f.failures).filter((f) => f.rule === "sender-block");
        assert.deepEqual(senderFails, [], `sender block without a postal line passes: ${JSON.stringify(senderFails)}`);
      }
      set(EXAMPLE_SENDER.phone, "PO Box 1234, Sydney");
      assert.equal(realSender(), undefined, "an address without state and postcode is refused");
      set("12345", EXAMPLE_SENDER.postalAddress);
      assert.equal(realSender(), undefined, "a phone that is not Australian is refused");
      set(EXAMPLE_SENDER.phone, EXAMPLE_SENDER.postalAddress);
      const s = realSender();
      assert.ok(s && s.phone === EXAMPLE_SENDER.phone && s.postalAddress === EXAMPLE_SENDER.postalAddress && s.legalName === OPERATOR_NAME, "both set: the sender reads them at run time");
      // Masked on the public log in any spacing; the rest of the line stays.
      const captured: string[] = [];
      const realLog = console.log;
      console.log = (...a: unknown[]) => captured.push(a.join(" "));
      const restore = installRedactingConsole();
      try {
        console.log(`sender block: ${EXAMPLE_SENDER.phone} / ${EXAMPLE_SENDER.postalAddress}`);
        console.log("phone 0255501234, +61 2 5550 1234; address po box 1234,  sydney nsw 2001");
        console.log(new Error(`SMTP rejected sender ${EXAMPLE_SENDER.postalAddress}`));
      } finally {
        restore();
        console.log = realLog;
      }
      const out = captured.join("\n");
      assert.equal(captured.length, 3);
      assert.ok(!/5550|1234|PO Box|po box|NSW 2001|nsw 2001/i.test(out), `sender phone and address are masked: ${out}`);
      assert.ok(out.includes("sender block:") && out.includes("SMTP rejected sender"), "the rest of each line is kept");
    } finally {
      set(saved.phone, saved.address);
    }
  }

  // redact and installRedactingConsole directly: the real syncSuppression lines, an Error, a URL, a lead name and new-gTLD hosts.
  {
    const { redact, installRedactingConsole } = await import("./log");
    const secrets = ["x@y.com", "X@Y.Com.Au", "x@gmail.com", "sunrise.solar", "bobsair.energy", "https://acme-solar.com.au/contact", "Acme Solar Pty Ltd", "acme-solar.com.au"];
    const lines = [
      "x@y.com added to the do-not-contact list (asked to stop)",
      "could NOT add X@Y.Com.Au (Airtable 503): add it to the Suppression table by hand within 2 business days",
      "CRM not configured here: add x@gmail.com to the Suppression table by hand within 2 business days",
      "checked https://acme-solar.com.au/contact for Acme Solar Pty Ltd",
      "skipped sunrise.solar and bobsair.energy (refusal statement)",
    ];
    const captured: string[] = [];
    const realLog = console.log;
    const realError = console.error;
    console.log = (...a: unknown[]) => captured.push(a.join(" "));
    console.error = (...a: unknown[]) => captured.push(a.join(" "));
    const restore = installRedactingConsole(() => ["Acme Solar Pty Ltd"]);
    try {
      for (const l of lines) console.log(l);
      console.error(new Error("fetch failed for acme-solar.com.au (x@y.com)"));
      console.log({ site: "https://sunrise.solar/", email: "x@gmail.com" });
    } finally {
      restore();
      console.log = realLog;
      console.error = realError;
    }
    const out = captured.join("\n").toLowerCase();
    assert.equal(captured.length, lines.length + 2, "every line was captured");
    const leaked = secrets.filter((x) => out.includes(x.toLowerCase()));
    assert.deepEqual(leaked, [], `redaction let through: ${leaked.join(", ")}\n${out}`);
    assert.ok(out.includes("added to the do-not-contact list") && out.includes("within 2 business days"), "the rest of each line is kept");
    assert.equal(redact("queued lg-3f9a for step email (12 today)"), "queued lg-3f9a for step email (12 today)", "ids, counts and statuses pass");
  }

  console.log("leadgen tests: ok");
}

main().catch((err) => {
  console.error(err);
  process.exitCode = 1;
});
