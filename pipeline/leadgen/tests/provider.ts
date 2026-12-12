/**
 * Offline tests for sending through Instantly (provider.ts): the approval gate
 * (Basem approves the first 3), the upload gates, suppression everywhere, the
 * numbered breakup "3", reply alerts, no-send days, incidents, caps and the
 * kill switch. No network: the fake Instantly, a fake web and stub CRM.
 */
import assert from "node:assert/strict";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import type { OutreachState } from "../autosend";
import { collectAddresses } from "../cli";
import type { FetchDeps } from "../fetchSafe";
import { fakeInstantly } from "../fixtures/instantly";
import { openIncidents } from "../gates";
import { campaignBody, instantlyClient } from "../instantly";
import { gatedTransition } from "../queue";
import { customVariables, providerConfig, providerSuppressTarget, providerTick, queueSequences, weeklyCleanup, type ProviderDeps } from "../provider";
import { realSender } from "../letters";
import { LeadStore } from "../store";
import type { Lead } from "../types";

const HOME = `<html><body><nav><a href="/contact-us">Contact</a></nav><h1>Acme Solar</h1><p>Solar panels and home batteries installed across Penrith. Call 02 4721 0000</p><footer>ABN 12 345 678 901</footer></body></html>`;

function web(sites: Record<string, Record<string, string>>): FetchDeps {
  return {
    resolve: async (h) => {
      if (!sites[h.replace(/^www\./, "")]) throw new Error("no such host");
      return ["203.0.113.20"];
    },
    fetch: (async (input: string | URL | Request) => {
      const u = new URL(typeof input === "string" ? input : input instanceof URL ? input.href : input.url);
      const page = sites[u.hostname.replace(/^www\./, "")]?.[u.pathname];
      return page === undefined ? new Response("not found", { status: 404 }) : new Response(page, { status: 200, headers: { "content-type": "text/html" } });
    }) as typeof fetch,
  };
}

function lead(i: number, at: string, tier: "A" | "B" = "B"): Lead {
  const host = `acme${i}.example`;
  return {
    id: `P${i}`,
    placeId: `place-${i}`,
    trade: "solar",
    corridor: "penrith",
    code: `CODE${i}`,
    site: { fetchedAt: at, finalUrl: `https://${host}/`, status: "own", reason: "test", identity: { phones: ["0247210000"], name: `Acme Solar ${i}` }, signals: [{ id: "no_tel_link", kind: "quotable", fetchedAt: at, detail: "No tap-to-call (tel:) link on the home page" }], limits: [] },
    score: { total: 80, grade: "B", lines: [], reason: "test" },
    tier,
    createdAt: at,
    updatedAt: at,
  };
}

function memoryState() {
  let s: OutreachState = { lastUid: 0, sendingDays: [], batchApproved: [] };
  return { load: () => JSON.parse(JSON.stringify(s)) as OutreachState, save: (x: OutreachState) => void (s = JSON.parse(JSON.stringify(x))), peek: () => s };
}

export async function run(): Promise<void> {
  const saved = { ...process.env };
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), "leadgen-provider-"));
  process.env.LEADGEN_DIR = dir;
  process.env.SENDER_PHONE = "0491 570 156"; // ACMA range reserved for fiction
  try {
    const sender = realSender();
    assert.ok(sender, "a sender with a phone");

    // 12 Jan 2027, 10:00 Sydney: launch day.
    const NOW = new Date("2027-01-12T10:00:00+11:00");
    const found = "2027-01-11T01:00:00.000Z";
    const store = new LeadStore(dir);
    const sites: Record<string, Record<string, string>> = {};
    for (let i = 1; i <= 6; i++) {
      store.upsertLead(lead(i, found, i === 6 ? "A" : "B"));
      sites[`acme${i}.example`] = { "/": HOME, "/contact-us": `<p>Email info@acme${i}.example</p>` };
    }
    store.save();
    const site = web(sites);
    await collectAddresses(store, NOW, 10, site, async () => true, async () => {});
    assert.equal(store.contacts().length, 6, "an evidenced address for each lead");

    // Queue: one v2 sequence per lead, drafted from stored data, passing the code gate.
    const q = await queueSequences(store, sender!, "outreach", NOW);
    assert.equal(q.length, 6, q.join("\n"));
    for (const item of store.queue()) {
      assert.equal(item.drafting?.verdict, "pass", `${item.key}: ${item.drafting?.reasons.join("; ")}`);
      assert.equal(item.sequence?.length, 2, "emails 2 and 3 ride on the item");
      assert.ok(!item.hold, `${item.key} not held: ${item.hold}`);
    }
    assert.equal(store.events().filter((e) => e.type === "model").length, 6, "model, prompt version and verdict logged per item");

    // The fake Instantly with the safe campaign.
    const ins = fakeInstantly();
    const B = (await ins.createCampaign(campaignBody({ name: "B", accounts: ["a@outreach.example"], dailyLimit: 20, startDate: "2027-01-12" }))).id;
    const A = (await ins.createCampaign(campaignBody({ name: "A", accounts: ["a@outreach.example"], dailyLimit: 5, startDate: "2027-01-12" }))).id;

    const notes: { subject: string; text: string }[] = [];
    const crm: string[] = [];
    let onList = new Set<string>();
    let policyLive = true;
    let webList: string[] = [];
    const deps: ProviderDeps = {
      client: ins,
      listSuppressed: async () => webList,
      assertNotSuppressed: async (e) => {
        if (onList.has(e)) throw new Error(`${e} is on the do-not-contact list`);
      },
      assertPolicyLive: async () => {
        if (!policyLive) throw new Error("the live Privacy Policy does not yet describe first-contact emails");
      },
      unsubscribeUrl: () => "https://www.growvera.com.au/unsubscribe?t=signed-token",
      crmSuppress: async (emails) => (crm.push(...emails), emails.map(() => "[address] added to the do-not-contact list")),
      dnsOk: async () => ({ ok: true, detail: "ok" }),
      notify: async (subject, text) => void notes.push({ subject, text }),
      fetch: site,
    };
    const env = { LEADGEN_AUTOSEND: "auto", INSTANTLY_CAMPAIGN_B: B, INSTANTLY_CAMPAIGN_A: A, LEADGEN_WEEKLY_CAP: "4", LEADGEN_WEEKLY_CAP_A: "1", OUTREACH_DOMAINS: "outreach1.example,outreach2.example", OUTREACH_DKIM_SELECTOR: "google" };
    const io = memoryState();
    const none = async () => [] as string[];

    // ---- kill switch: off pauses the campaigns and uploads nothing.
    {
      const r = await providerTick(store, providerConfig({ ...env, LEADGEN_AUTOSEND: "off" }), deps, io, NOW, none);
      assert.match(r.status, /paused: LEADGEN_AUTOSEND is off/);
      assert.ok(ins.paused.has(B) && ins.paused.has(A), "both campaigns paused");
      assert.equal(ins.leads.size, 0);
    }

    // ---- auto mode before Basem's 3 approvals: nothing is approved by the system.
    {
      const r = await providerTick(store, providerConfig(env), deps, io, NOW, none);
      assert.equal(r.uploaded.length, 0);
      assert.ok(store.queue().every((x) => x.status === "pending_review"), "nothing approved automatically before 3 owner approvals");
      assert.ok(!ins.paused.has(B), "campaign active on a business day with no incident");
    }

    // ---- Basem approves 3; those upload with their own unsubscribe link, plain text, no tracking.
    const keys = store.queue().map((x) => x.key).sort();
    for (const k of keys.slice(0, 3)) await gatedTransition(store, k, "approved", "Basem", NOW, { confirmed: true });
    {
      const r = await providerTick(store, providerConfig(env), deps, io, NOW, none);
      // After 3 owner approvals auto mode approves the rest; the weekly cap (4) stops the 5th; Tier A (P6) uses campaign A, cap 1.
      assert.equal(r.uploaded.length, 4, r.status + "\n" + r.log.join("\n"));
      assert.match(r.status, /weekly cap reached \(4/);
      const up = [...ins.leads.values()];
      assert.ok(up.every((l) => l.custom_variables.s1_body.includes("https://www.growvera.com.au/unsubscribe?t=signed-token")), "each email carries the unsubscribe link");
      assert.ok(up.every((l) => /^s[123]_(subject|body)$/.test(Object.keys(l.custom_variables).join(",").split(",")[0])));
      assert.ok(up.every((l) => !/\{\{/.test(Object.values(l.custom_variables).join(" "))), "no unfilled placeholder");
      assert.ok(up.every((l) => /3 - stop emailing me/.test(l.custom_variables.s3_body)), "email 3 is the numbered breakup");
      assert.ok(up.every((l) => /ABN: 50 329 139 726/.test(l.custom_variables.s1_body)), "sender block with ABN");
      assert.equal(store.events().filter((e) => e.type === "send_attempt").length, 4, "one recorded attempt per upload");
      const again = await providerTick(store, providerConfig(env), deps, io, NOW, none);
      assert.equal(again.uploaded.length, 0, "never uploaded twice");
    }

    // ---- sync: "3" opts out (suppressed in the CRM and Instantly's blocklist), a yes alerts Basem, an auto-reply does nothing,
    //      an unclear reply is treated as an opt-out, Instantly's bounce and unsubscribe suppress, follow-up sends are counted.
    {
      const at = (m: number) => new Date(NOW.getTime() + m * 60_000).toISOString();
      const mail = (id: string, lead: string, text: string, m: number, auto = 0) =>
        ins.emails.push({ id, lead, campaign_id: B, ue_type: 2, step: null, subject: "Re: x", timestamp_created: at(m), is_auto_reply: auto, body: { text: `${text}\n\nOn Tue, Basem wrote:\n> 1 - send me the free Scorecard` }, content_preview: text, eaccount: "a@outreach.example", email_type: "received" });
      mail("r1", "info@acme1.example", "3", 5);
      mail("r2", "info@acme2.example", "Yes, send it through", 6);
      mail("r3", "info@acme3.example", "I am out of the office until 20 January", 7, 1);
      ins.emails.push({ id: "s1", lead: "info@acme2.example", campaign_id: B, ue_type: 1, step: "1", subject: "x", timestamp_created: at(1), is_auto_reply: 0, eaccount: "a", email_type: "sent" });
      ins.emails.push({ id: "s2", lead: "info@acme3.example", campaign_id: B, ue_type: 1, step: "1", subject: "x", timestamp_created: at(2), is_auto_reply: 0, eaccount: "a", email_type: "sent" });
      ins.emails.push({ id: "s3", lead: "info@acme3.example", campaign_id: B, ue_type: 1, step: "2", subject: "x", timestamp_created: at(3), is_auto_reply: 0, eaccount: "a", email_type: "sent" });
      for (const l of ins.leads.values()) if (l.email === "info@acme4.example") l.status = -1; // bounced
      const r = await providerTick(store, providerConfig(env), deps, io, NOW, none);
      const ev = (id: string) => store.events(id);
      assert.ok(ev("P1").some((e) => e.type === "suppress"), "'3' suppresses");
      assert.ok(ins.blocked.has("info@acme1.example") && crm.includes("info@acme1.example"), "'3' reaches the CRM and Instantly's blocklist");
      assert.ok(!ev("P2").some((e) => e.type === "suppress"), "a yes is not suppressed");
      assert.ok(ev("P2").some((e) => e.type === "reply" && e.kind === "yes" && e.needsCheck), "a yes needs Basem's check");
      assert.ok(notes.some((n) => /installer replied/.test(n.subject) && n.text.includes("CODE2") && !n.text.includes("@")), "reply alert names the lead code, never the address");
      assert.ok(!ev("P3").some((e) => e.type === "suppress"), "an auto-reply does not suppress");
      assert.ok(ev("P4").some((e) => e.type === "suppress") && ev("P4").some((e) => e.type === "reply" && e.bounce), "a bounce suppresses");
      assert.ok(ev("P3").some((e) => e.type === "email_sent" && e.step === "followup1"), "the second send to a lead is follow-up 1");
      assert.ok(!r.log.join("\n").includes("@"), "logs carry no address");
      mail("r4", "info@acme3.example", "who is this?", 9);
      await providerTick(store, providerConfig(env), deps, io, NOW, none);
      assert.ok(ev("P3").some((e) => e.type === "suppress"), "an unclear reply counts as an opt-out");
      const before = store.events().length;
      await providerTick(store, providerConfig(env), deps, io, NOW, none);
      assert.equal(store.events().filter((e) => e.type === "reply").length, store.events().slice(0, before).filter((e) => e.type === "reply").length, "a reply is handled once");
    }

    // ---- no-send days, incidents, unsafe campaign settings and a failed sync all pause.
    {
      const r = await providerTick(store, providerConfig(env), deps, io, new Date("2027-01-26T10:00:00+11:00"), none);
      assert.match(r.status, /not a sending day/, "Australia Day is a no-send day");
      assert.ok(ins.paused.has(B));
      store.appendEvent({ type: "incident", leadId: "-", at: NOW.toISOString(), scope: "all", open: true, detail: "test", by: "test" });
      assert.match((await providerTick(store, providerConfig(env), deps, io, NOW, none)).status, /open incident/);
      store.appendEvent({ type: "incident", leadId: "-", at: NOW.toISOString(), scope: "all", open: false, detail: "closed", by: "Basem" });
      ins.campaigns.set(B, { ...ins.campaigns.get(B)!, open_tracking: true });
      assert.match((await providerTick(store, providerConfig(env), deps, io, NOW, none)).status, /settings are not the safe ones/);
      ins.campaigns.set(B, { ...ins.campaigns.get(B)!, open_tracking: false });
      const realList = ins.listEmails;
      ins.listEmails = async () => {
        throw new Error("503 from Instantly");
      };
      assert.match((await providerTick(store, providerConfig(env), deps, io, NOW, none)).status, /open incident \(sync\)/, "a failed sync pauses sending");
      ins.listEmails = realList;
      const ok = await providerTick(store, providerConfig(env), deps, io, NOW, none);
      assert.ok(!openIncidents(store).some((i) => i.scope === "sync"), "a clean sync closes the sync incident");
      assert.doesNotMatch(ok.status, /open incident/);
    }

    // ---- upload gates: on the do-not-contact list, the finding gone from their live site, or a tampered draft: held for Basem.
    {
      const next = new Date("2027-01-20T10:00:00+11:00"); // a new week: caps reset
      const pending = store.queue().filter((x) => x.status === "approved" || x.status === "pending_review");
      assert.ok(pending.length >= 1, "something left to upload");
      onList = new Set(["info@acme5.example"]);
      const r = await providerTick(store, providerConfig(env), deps, io, next, none);
      const p5 = store.queue().find((x) => x.leadId === "P5")!;
      assert.equal(p5.status, "pending_review");
      assert.match(p5.hold ?? "", /do-not-contact list/, "an address on the list is held, not sent");
      assert.ok(!p5.hold?.includes("@"), "the hold note carries no address");
      assert.ok(![...ins.leads.values()].some((l) => l.email === "info@acme5.example"));
      void r;
    }

    // ---- an Instantly upload error stops the tick, opens an incident and keeps the state.
    {
      const s2dir = fs.mkdtempSync(path.join(os.tmpdir(), "leadgen-provider2-"));
      process.env.LEADGEN_DIR = s2dir;
      const s2 = new LeadStore(s2dir);
      s2.upsertLead(lead(7, found));
      s2.save();
      const w2 = web({ "acme7.example": { "/": HOME, "/contact-us": "<p>Email info@acme7.example</p>" } });
      await collectAddresses(s2, NOW, 1, w2, async () => true, async () => {});
      await queueSequences(s2, sender!, "outreach", NOW);
      for (const it of s2.queue()) await gatedTransition(s2, it.key, "approved", "Basem", NOW, { confirmed: true });
      const ins2 = fakeInstantly();
      const B2 = (await ins2.createCampaign(campaignBody({ name: "B", accounts: ["a@o.example"], dailyLimit: 20, startDate: "2027-01-12" }))).id;
      ins2.addLeads = async () => {
        throw new Error("instantly POST /leads/add 500: down");
      };
      const io2 = memoryState();
      const r = await providerTick(s2, providerConfig({ ...env, INSTANTLY_CAMPAIGN_B: B2, INSTANTLY_CAMPAIGN_A: "" }), { ...deps, client: ins2, fetch: w2 }, io2, NOW, none);
      assert.match(r.status, /upload stopped/);
      assert.ok(openIncidents(s2).some((i) => i.scope === "upload"), "upload incident opened");
      assert.ok(io2.peek().provider?.dns, "state saved despite the error");
      process.env.LEADGEN_DIR = dir;
    }

    // ---- the Privacy Policy gate, customVariables shape and the weekly cleanup.
    {
      const item = store.queue().find((x) => x.sequence?.length === 2)!;
      assert.throws(() => customVariables({ ...item, sequence: [] }, "u"), /3 emails/);
      policyLive = false;
      onList = new Set();
      const p5 = store.queue().find((x) => x.leadId === "P5")!;
      store.putQueueItem({ ...p5, hold: undefined });
      await gatedTransition(store, p5.key, "approved", "Basem", NOW, { confirmed: true });
      await providerTick(store, providerConfig(env), deps, io, new Date("2027-01-21T10:00:00+11:00"), none);
      assert.match(store.queue().find((x) => x.leadId === "P5")!.hold ?? "", /Privacy Policy/, "no upload while the policy is not live");
      const lines = await weeklyCleanup(providerConfig(env), ins);
      assert.equal(lines.length, 6, "completed, bounced and unsubscribed removed from both campaigns");
      assert.ok(![...ins.leads.values()].some((l) => l.status === -1), "bounced leads removed to free the contact cap");
    }
    // ---- review fixes (12 Dec 2026): web unsubscribe, delete from campaigns, replies never lost, redaction, campaign A, upload incidents.
    {
      policyLive = true;
      onList = new Set();
      const d3 = fs.mkdtempSync(path.join(os.tmpdir(), "leadgen-provider3-"));
      process.env.LEADGEN_DIR = d3;
      const s3 = new LeadStore(d3);
      const sites3: Record<string, Record<string, string>> = {};
      for (const i of [1, 2]) {
        s3.upsertLead(lead(i, found));
        sites3[`acme${i}.example`] = { "/": HOME, "/contact-us": `<p>Email info@acme${i}.example</p>` };
      }
      s3.save();
      const w3 = web(sites3);
      await collectAddresses(s3, NOW, 5, w3, async () => true, async () => {});
      await queueSequences(s3, sender!, "outreach", NOW);
      for (const it of s3.queue()) await gatedTransition(s3, it.key, "approved", "Basem", NOW, { confirmed: true });
      const ins3 = fakeInstantly();
      const B3 = (await ins3.createCampaign(campaignBody({ name: "B", accounts: ["a@o.example"], dailyLimit: 20, startDate: "2027-01-12" }))).id;
      const crm3: string[] = [];
      let web3: string[] = [];
      let listFails: string | null = null;
      const deps3: ProviderDeps = {
        ...deps,
        client: ins3,
        fetch: w3,
        listSuppressed: async () => {
          if (listFails) throw new Error(listFails);
          return web3;
        },
        crmSuppress: async (emails) => (crm3.push(...emails), emails.map(() => "added")),
      };
      const cfg3 = providerConfig({ ...env, INSTANTLY_CAMPAIGN_B: B3, INSTANTLY_CAMPAIGN_A: "" });
      const io3 = memoryState();
      const up = await providerTick(s3, cfg3, deps3, io3, NOW, none);
      assert.equal(up.uploaded.length, 2, up.status + up.log.join("\n"));

      // 7: a failed Suppression read opens the sync incident, pauses, and the incident text carries no address.
      listFails = "Airtable said no for info@acme1.example";
      const failed = await providerTick(s3, cfg3, deps3, io3, NOW, none);
      assert.match(failed.status, /open incident \(sync\)/);
      assert.ok(ins3.paused.has(B3), "a Suppression read failure pauses sending");
      assert.ok(!openIncidents(s3).map((i) => i.detail).join(" ").includes("@"), "incident text carries no address");
      assert.ok(!failed.log.join(" ").includes("@") && !failed.status.includes("@"), "log and status carry no address");
      listFails = null;

      // 1 + 2: the web unsubscribe reaches Instantly's blocklist, the CRM and the campaign (the lead is deleted there).
      web3 = ["INFO@acme1.example"];
      await providerTick(s3, cfg3, deps3, io3, NOW, none);
      assert.ok(s3.events("P1").some((e) => e.type === "suppress" && /unsubscribed \(link or Suppression list\)/.test(e.reason)), "a Suppression row suppresses the lead");
      assert.ok(ins3.blocked.has("info@acme1.example") && crm3.includes("info@acme1.example"));
      assert.ok(![...ins3.leads.values()].some((l) => l.email === "info@acme1.example"), "deleted from the Instantly campaign");
      assert.ok([...ins3.leads.values()].some((l) => l.email === "info@acme2.example"), "other leads stay");
      assert.ok(!s3.events("P2").some((e) => e.type === "suppress"));
      // A lead never uploaded is not touched by the list.
      web3 = ["info@acme1.example", "nobody@elsewhere.example"];
      await providerTick(s3, cfg3, deps3, io3, NOW, none);
      assert.equal(s3.events("P1").filter((e) => e.type === "suppress").length, 1, "suppressed once");

      // 6: a reply is not lost when recording it fails; it is handled on the next tick.
      ins3.emails.push({ id: "m1", lead: "info@acme2.example", campaign_id: B3, ue_type: 2, step: null, subject: "Re: x", timestamp_created: new Date(NOW.getTime() + 60_000).toISOString(), is_auto_reply: 0, body: { text: "3" }, content_preview: "3", eaccount: "a", email_type: "received" });
      const realAppend = s3.appendEvent.bind(s3);
      s3.appendEvent = ((e: Parameters<LeadStore["appendEvent"]>[0]) => {
        if (e.type === "reply") throw new Error("disk full");
        return realAppend(e);
      }) as LeadStore["appendEvent"];
      const lost = await providerTick(s3, cfg3, deps3, io3, NOW, none);
      assert.match(lost.status, /open incident \(sync\)/);
      assert.ok(!io3.peek().provider?.seen.includes("m1") && !io3.peek().provider?.receivedSince[B3], "the id and cursor do not move past an unrecorded reply");
      s3.appendEvent = realAppend as LeadStore["appendEvent"];
      await providerTick(s3, cfg3, deps3, io3, NOW, none);
      assert.ok(s3.events("P2").some((e) => e.type === "reply") && s3.events("P2").some((e) => e.type === "suppress"), "the reply is handled after the failure");
      assert.ok(io3.peek().provider?.seen.includes("m1"), "remembered once recorded");

      // 2: the real client lists with `contacts` and deletes by id; the target blocks and deletes from every configured campaign.
      {
        const reqs: string[] = [];
        let listed = 0;
        const client = instantlyClient({
          apiKey: "k",
          fetchImpl: (async (url: string, init: RequestInit) => {
            reqs.push(`${init.method} ${new URL(url).pathname} ${typeof init.body === "string" ? init.body : ""}`);
            if (init.method === "POST") return new Response(JSON.stringify({ items: listed++ === 0 ? [{ id: "L1", email: "Info@Acme.example", status: 1 }] : [] }), { status: 200 });
            return new Response("{}", { status: 200 });
          }) as unknown as typeof fetch,
        });
        await client.deleteLeadByEmail("C1", "Info@Acme.example");
        assert.match(reqs[0], /^POST \/api\/v2\/leads\/list .*"contacts":\["info@acme\.example"\]/);
        assert.equal(reqs[1], "DELETE /api/v2/leads/L1 ");
        const f = fakeInstantly();
        await f.addLeads("CA", [{ email: "x@a.example", custom_variables: {} }], "k1");
        const f2 = fakeInstantly();
        await f2.addLeads("CB", [{ email: "x@a.example", custom_variables: {} }], "k2");
        await providerSuppressTarget({ campaignA: "CA", campaignB: "CB" }, f).blocklist("X@a.example");
        assert.ok(f.blocked.has("x@a.example") && f.leads.size === 0);
        assert.deepEqual(f.calls.filter((c) => c.startsWith("deleteLeadByEmail")), ["deleteLeadByEmail CB", "deleteLeadByEmail CA"], "every configured campaign");
        f.deleteLeadByEmail = async () => {
          throw new Error("500");
        };
        await assert.rejects(() => providerSuppressTarget({ campaignA: "CA", campaignB: "CB" }, f).blocklist("x@a.example"), /500/, "a failed delete is not hidden");
      }

      // 9: an upload incident closes itself after the next tick in which an upload succeeds.
      {
        const d4 = fs.mkdtempSync(path.join(os.tmpdir(), "leadgen-provider4-"));
        process.env.LEADGEN_DIR = d4;
        const s4 = new LeadStore(d4);
        const sites4: Record<string, Record<string, string>> = {};
        for (const i of [1, 2]) {
          s4.upsertLead(lead(i, found));
          sites4[`acme${i}.example`] = { "/": HOME, "/contact-us": `<p>Email info@acme${i}.example</p>` };
        }
        s4.save();
        const w4 = web(sites4);
        await collectAddresses(s4, NOW, 5, w4, async () => true, async () => {});
        await queueSequences(s4, sender!, "outreach", NOW);
        const k4 = s4.queue().map((x) => x.key).sort();
        await gatedTransition(s4, k4[0], "approved", "Basem", NOW, { confirmed: true });
        const ins4 = fakeInstantly();
        const B4 = (await ins4.createCampaign(campaignBody({ name: "B", accounts: ["a@o.example"], dailyLimit: 20, startDate: "2027-01-12" }))).id;
        const realAdd = ins4.addLeads;
        ins4.addLeads = async () => {
          throw new Error("instantly POST /leads/add 500: down for info@acme1.example");
        };
        const cfg4 = providerConfig({ ...env, INSTANTLY_CAMPAIGN_B: B4, INSTANTLY_CAMPAIGN_A: "", LEADGEN_AUTOSEND: "batch" });
        const io4 = memoryState();
        const d4deps: ProviderDeps = { ...deps, client: ins4, fetch: w4 };
        const bad = await providerTick(s4, cfg4, d4deps, io4, NOW, none);
        assert.match(bad.status, /upload stopped/);
        assert.ok(!bad.status.includes("@") && !openIncidents(s4).some((i) => i.detail.includes("@")), "upload incident carries no address");
        assert.ok(openIncidents(s4).some((i) => i.scope === "upload"));
        ins4.addLeads = realAdd;
        await gatedTransition(s4, k4[1], "approved", "Basem", NOW, { confirmed: true });
        const good = await providerTick(s4, cfg4, d4deps, io4, NOW, none);
        assert.equal(good.uploaded.length, 1, good.status);
        assert.ok(!openIncidents(s4).some((i) => i.scope === "upload"), "the upload incident closed itself");
      }

      // Provider-side suppression is retried every tick until Instantly really has it (block + delete from every campaign).
      {
        const d6 = fs.mkdtempSync(path.join(os.tmpdir(), "leadgen-provider6-"));
        process.env.LEADGEN_DIR = d6;
        const s6 = new LeadStore(d6);
        const sites6: Record<string, Record<string, string>> = {};
        for (const i of [1, 2]) {
          s6.upsertLead(lead(i, found));
          sites6[`acme${i}.example`] = { "/": HOME, "/contact-us": `<p>Email info@acme${i}.example</p>` };
        }
        s6.save();
        const w6 = web(sites6);
        await collectAddresses(s6, NOW, 5, w6, async () => true, async () => {});
        await queueSequences(s6, sender!, "outreach", NOW);
        for (const it of s6.queue()) await gatedTransition(s6, it.key, "approved", "Basem", NOW, { confirmed: true });
        const ins6 = fakeInstantly();
        const B6 = (await ins6.createCampaign(campaignBody({ name: "B", accounts: ["a@o.example"], dailyLimit: 20, startDate: "2027-01-12" }))).id;
        const A6 = (await ins6.createCampaign(campaignBody({ name: "A", accounts: ["a@o.example"], dailyLimit: 5, startDate: "2027-01-12" }))).id;
        let web6: string[] = [];
        const deps6: ProviderDeps = { ...deps, client: ins6, fetch: w6, listSuppressed: async () => web6 };
        const cfg6 = providerConfig({ ...env, INSTANTLY_CAMPAIGN_B: B6, INSTANTLY_CAMPAIGN_A: A6 });
        const io6 = memoryState();
        const up6 = await providerTick(s6, cfg6, deps6, io6, NOW, none);
        assert.equal(up6.uploaded.length, 2, up6.status);
        const noAt = (r: { status: string; log: string[] }, what: string) => assert.ok(!r.status.includes("@") && !r.log.join(" ").includes("@") && !openIncidents(s6).some((i) => i.detail.includes("@")), what);
        const kinds = (id: string, type: string) => s6.events(id).filter((e) => e.type === type).length;
        const realBlock = ins6.block;

        // (a) block throws: the deletes are still attempted for every campaign, the error is aggregated, the incident is open.
        ins6.block = async (v) => {
          throw new Error(`instantly block 500 for ${v}`);
        };
        ins6.calls.length = 0;
        web6 = ["info@acme1.example"];
        const a = await providerTick(s6, cfg6, deps6, io6, NOW, none);
        assert.ok(s6.events("P1").some((e) => e.type === "suppress"), "suppressed locally");
        assert.deepEqual(ins6.calls.filter((c) => c.startsWith("deleteLeadByEmail")), [`deleteLeadByEmail ${B6}`, `deleteLeadByEmail ${A6}`], "deletes attempted although block threw");
        assert.ok(![...ins6.leads.values()].some((l) => l.email === "info@acme1.example"), "removed from the campaign");
        assert.equal(kinds("P1", "provider_suppressed"), 0, "not recorded while the block failed");
        assert.ok(openIncidents(s6).some((i) => i.scope === "all" && /block/.test(i.detail)), "incident open");
        assert.match(a.status, /open incident \(all\)/, "sending paused");
        noAt(a, "(a) no address in log, status or incident");

        // (c) closing the incident by hand while the provider still fails does not resume sending.
        s6.appendEvent({ type: "incident", leadId: "-", at: NOW.toISOString(), scope: "all", open: false, detail: "closed", by: "Basem" });
        const c = await providerTick(s6, cfg6, deps6, io6, NOW, none);
        assert.match(c.status, /open incident \(all\)/, "the retry re-opens it");
        assert.ok(ins6.paused.has(B6), "campaign stays paused");
        noAt(c, "(c) no address");

        // (b) a healthy provider on the next tick: retried, recorded, blocked.
        ins6.block = realBlock;
        const b = await providerTick(s6, cfg6, deps6, io6, NOW, none);
        assert.equal(kinds("P1", "provider_suppressed"), 1, "provider_suppressed appended");
        assert.ok(ins6.blocked.has("info@acme1.example"), "blocked in Instantly");
        assert.ok(![...ins6.leads.values()].some((l) => l.email === "info@acme1.example"), "gone from Instantly");
        noAt(b, "(b) no address");
        await providerTick(s6, cfg6, deps6, io6, NOW, none);
        assert.equal(kinds("P1", "provider_suppressed"), 1, "recorded once");
        s6.appendEvent({ type: "incident", leadId: "-", at: NOW.toISOString(), scope: "all", open: false, detail: "closed", by: "Basem" });

        // (d) a failing suppress append leaves the reply unhandled; the next tick reprocesses it.
        ins6.emails.push({ id: "d1", lead: "info@acme2.example", campaign_id: B6, ue_type: 2, step: null, subject: "Re: x", timestamp_created: new Date(NOW.getTime() + 60_000).toISOString(), is_auto_reply: 0, body: { text: "3" }, content_preview: "3", eaccount: "a", email_type: "received" });
        // A later reply in the same tick must not move the cursor past the unhandled opt-out (review of 12 Dec 2026).
        ins6.emails.push({ id: "d2", lead: "someone@else.example", campaign_id: B6, ue_type: 2, step: null, subject: "Re: x", timestamp_created: new Date(NOW.getTime() + 120_000).toISOString(), is_auto_reply: 0, body: { text: "yes" }, content_preview: "yes", eaccount: "a", email_type: "received" });
        const realAppend6 = s6.appendEvent.bind(s6);
        s6.appendEvent = ((e: Parameters<LeadStore["appendEvent"]>[0]) => {
          if (e.type === "suppress") throw new Error("disk full for info@acme2.example");
          return realAppend6(e);
        }) as LeadStore["appendEvent"];
        const d1 = await providerTick(s6, cfg6, deps6, io6, NOW, none);
        assert.ok(!s6.events("P2").some((e) => e.type === "suppress"), "suppress append failed");
        assert.ok(!io6.peek().provider?.seen.includes("d1") && !io6.peek().provider?.receivedSince[B6], "the reply is not marked handled");
        assert.ok(!io6.peek().provider?.seen.includes("d2"), "a later reply is not handled past it either (the cursor holds)");
        noAt(d1, "(d) no address");
        s6.appendEvent = realAppend6 as LeadStore["appendEvent"];
        await providerTick(s6, cfg6, deps6, io6, NOW, none);
        assert.ok(s6.events("P2").some((e) => e.type === "suppress"), "reprocessed and suppressed");
        assert.ok(io6.peek().provider?.seen.includes("d1") && io6.peek().provider?.seen.includes("d2"), "both handled once suppressed");
        assert.equal(kinds("P2", "provider_suppressed"), 1, "and carried to Instantly");
        assert.ok(ins6.blocked.has("info@acme2.example"));
      }

      // 8: campaign A is paused, and nothing synced, when campaign B is not set.
      {
        const ins5 = fakeInstantly();
        const A5 = (await ins5.createCampaign(campaignBody({ name: "A", accounts: ["a@o.example"], dailyLimit: 5, startDate: "2027-01-12" }))).id;
        await ins5.activateCampaign(A5);
        const r5 = await providerTick(s3, providerConfig({ ...env, INSTANTLY_CAMPAIGN_B: "", INSTANTLY_CAMPAIGN_A: A5 }), { ...deps3, client: ins5 }, memoryState(), NOW, none);
        assert.match(r5.status, /not configured/);
        assert.ok(ins5.paused.has(A5), "campaign A paused");
        assert.ok(!ins5.calls.some((c) => c.startsWith("listEmails")), "nothing synced");
      }
      process.env.LEADGEN_DIR = dir;
    }
    console.log("provider tests: ok");
  } finally {
    for (const k of Object.keys(process.env)) if (!(k in saved)) delete process.env[k];
    Object.assign(process.env, saved);
  }
}
