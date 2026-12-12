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
import { campaignBody } from "../instantly";
import { gatedTransition } from "../queue";
import { customVariables, providerConfig, providerTick, queueSequences, weeklyCleanup, type ProviderDeps } from "../provider";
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
    const deps: ProviderDeps = {
      client: ins,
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
    console.log("provider tests: ok");
  } finally {
    for (const k of Object.keys(process.env)) if (!(k in saved)) delete process.env[k];
    Object.assign(process.env, saved);
  }
}
