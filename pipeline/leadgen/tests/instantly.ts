/**
 * Offline tests for the Instantly client (instantly.ts) and its fake
 * (fixtures/instantly.ts). No network: every request goes to an injected fetch
 * that records it, and every wait is an injected sleep that records its length.
 */
import assert from "node:assert/strict";
import { campaignBody, campaignProblems, INSTANTLY_BASE, instantlyClient, InstantlyError } from "../instantly";
import { fakeInstantly } from "../fixtures/instantly";

const KEY = "sk_live_TESTKEY_123";
const noSleep = async () => {};
const json = (v: unknown, status = 200, headers: Record<string, string> = {}) =>
  new Response(JSON.stringify(v), { status, headers: { "content-type": "application/json", ...headers } });

interface Sent {
  method: string;
  url: URL;
  headers: Record<string, string>;
  body: unknown;
}

/** A fetch that records each request and answers with `reply(n, sent)`, n counting from 1. */
function fakeFetch(reply: (n: number, sent: Sent) => Response) {
  const sent: Sent[] = [];
  const fetchImpl = (async (input: string | URL | Request, init?: RequestInit) => {
    const url = new URL(typeof input === "string" ? input : input instanceof URL ? input.href : input.url);
    const s: Sent = {
      method: init?.method ?? "GET",
      url,
      headers: (init?.headers ?? {}) as Record<string, string>,
      body: init?.body === undefined ? undefined : JSON.parse(String(init.body)),
    };
    sent.push(s);
    return reply(sent.length, s);
  }) as typeof fetch;
  return { fetchImpl, sent };
}

async function rejected(p: Promise<unknown>): Promise<Error> {
  try {
    await p;
  } catch (e) {
    return e as Error;
  }
  throw new Error("expected a rejection");
}

const many = (n: number) => Array.from({ length: n }, (_, i) => ({ email: `p${i}@acme.example`, custom_variables: { code: `C${i}` } }));

export async function run(): Promise<void> {
  // ---- the exact calls
  {
    const f = fakeFetch(() => json({ status: "success", total_sent: 2, leads_uploaded: 2, skipped_count: 0 }));
    const c = instantlyClient({ apiKey: KEY, fetchImpl: f.fetchImpl, sleep: noSleep });
    const leads = [
      { email: "a@acme.example", company_name: "Acme Solar", website: "acme.example", custom_variables: { code: "C1" } },
      { email: "b@acme.example", custom_variables: { code: "C2" } },
    ];
    assert.deepEqual(await c.addLeads("camp-1", leads, "idem-1"), { uploaded: 2, skipped: 0 });
    const s = f.sent[0];
    assert.equal(s.method, "POST");
    assert.equal(s.url.href, `${INSTANTLY_BASE}/leads/add`);
    assert.equal(s.headers.Authorization, `Bearer ${KEY}`);
    assert.equal(s.headers["Content-Type"], "application/json");
    assert.deepEqual(s.body, { campaign_id: "camp-1", leads, skip_if_in_workspace: true, idempotency_key: "idem-1" });

    await assert.rejects(c.addLeads("camp-1", many(1001), "idem-2"), /limit is 1000/);
    assert.equal(f.sent.length, 1, "1001 leads never reach the network");
  }

  {
    const f = fakeFetch((n) => (n === 1 ? json({ items: [{ id: "L1", email: "a@acme.example", status: 1 }], next_starting_after: "L1" }) : json({ items: [], next_starting_after: null })));
    const c = instantlyClient({ apiKey: KEY, fetchImpl: f.fetchImpl, sleep: noSleep });
    const p1 = await c.listLeads("camp-1");
    assert.equal(p1.next, "L1");
    assert.equal(p1.items[0].id, "L1");
    assert.equal(f.sent[0].method, "POST");
    assert.equal(f.sent[0].url.href, `${INSTANTLY_BASE}/leads/list`);
    assert.deepEqual(f.sent[0].body, { campaign: "camp-1", limit: 100 });
    assert.deepEqual(await c.listLeads("camp-1", "L1"), { items: [], next: undefined });
    assert.deepEqual(f.sent[1].body, { campaign: "camp-1", limit: 100, starting_after: "L1" });
  }

  {
    const f = fakeFetch(() => json({}));
    await instantlyClient({ apiKey: KEY, fetchImpl: f.fetchImpl, sleep: noSleep }).deleteLeads("camp-1", -2);
    assert.equal(f.sent[0].method, "DELETE");
    assert.equal(f.sent[0].url.href, `${INSTANTLY_BASE}/leads`);
    assert.deepEqual(f.sent[0].body, { campaign_id: "camp-1", status: -2, limit: 1000 });
  }

  {
    const f = fakeFetch(() => json({ items: [], next_starting_after: "E9" }));
    const c = instantlyClient({ apiKey: KEY, fetchImpl: f.fetchImpl, sleep: noSleep });
    const r = await c.listEmails({ campaignId: "camp-1", type: "received", since: "2026-12-12T00:00:00.000Z" });
    assert.equal(r.next, "E9");
    const u = f.sent[0].url;
    assert.equal(f.sent[0].method, "GET");
    assert.equal(f.sent[0].body, undefined);
    assert.equal(u.origin + u.pathname, `${INSTANTLY_BASE}/emails`);
    assert.deepEqual(Object.fromEntries(u.searchParams), {
      campaign_id: "camp-1",
      email_type: "received",
      min_timestamp_created: "2026-12-12T00:00:00.000Z",
      sort_order: "asc",
      limit: "100",
    });
    await c.listEmails({ campaignId: "camp-1", type: "sent", cursor: "E9" });
    const v = f.sent[1].url.searchParams;
    assert.equal(v.get("email_type"), "sent");
    assert.equal(v.get("starting_after"), "E9");
    assert.equal(v.has("min_timestamp_created"), false);
  }

  {
    const f = fakeFetch(() => json({}));
    await instantlyClient({ apiKey: KEY, fetchImpl: f.fetchImpl, sleep: noSleep }).block("bad@acme.example");
    assert.equal(f.sent[0].method, "POST");
    assert.equal(f.sent[0].url.href, `${INSTANTLY_BASE}/block-lists-entries`);
    assert.deepEqual(f.sent[0].body, { bl_value: "bad@acme.example" });

    const dup = fakeFetch(() => json({ statusCode: 409, error: "Conflict", message: "already exists" }, 409));
    await instantlyClient({ apiKey: KEY, fetchImpl: dup.fetchImpl, sleep: noSleep }).block("bad@acme.example"); // resolves: already listed

    const bad = fakeFetch(() => json({ message: "boom" }, 500));
    const err = await rejected(instantlyClient({ apiKey: KEY, fetchImpl: bad.fetchImpl, sleep: noSleep }).block("x@acme.example"));
    assert.ok(err instanceof InstantlyError);
    assert.equal(err.status, 500);
  }

  {
    const f = fakeFetch(() => json({ id: "camp-9", name: "x" }));
    const c = instantlyClient({ apiKey: KEY, fetchImpl: f.fetchImpl, sleep: noSleep });
    assert.deepEqual(await c.getCampaign("camp-1"), { id: "camp-9", name: "x" });
    assert.equal(f.sent[0].method, "GET");
    assert.equal(f.sent[0].url.href, `${INSTANTLY_BASE}/campaigns/camp-1`);
    await c.pauseCampaign("camp-1");
    assert.equal(f.sent[1].method, "POST");
    assert.equal(f.sent[1].url.href, `${INSTANTLY_BASE}/campaigns/camp-1/pause`);
    await c.activateCampaign("camp-1");
    assert.equal(f.sent[2].url.href, `${INSTANTLY_BASE}/campaigns/camp-1/activate`);
    assert.deepEqual(await c.createCampaign({ name: "x" }), { id: "camp-9" });
    assert.equal(f.sent[3].method, "POST");
    assert.equal(f.sent[3].url.href, `${INSTANTLY_BASE}/campaigns`);
    assert.deepEqual(f.sent[3].body, { name: "x" });
  }

  // ---- 429: wait Retry-After, resend the same request once
  {
    const slept: number[] = [];
    const f = fakeFetch((n) => (n === 1 ? new Response("slow down", { status: 429, headers: { "retry-after": "2" } }) : json({ items: [], next_starting_after: null })));
    await instantlyClient({ apiKey: KEY, fetchImpl: f.fetchImpl, sleep: async (ms) => void slept.push(ms) }).listLeads("camp-1");
    assert.deepEqual(slept, [2000]);
    assert.equal(f.sent.length, 2);
    assert.equal(f.sent[1].url.href, f.sent[0].url.href);
  }

  {
    const slept: number[] = [];
    const f = fakeFetch((n) => (n === 1 ? new Response("", { status: 429 }) : json({})));
    await instantlyClient({ apiKey: KEY, fetchImpl: f.fetchImpl, sleep: async (ms) => void slept.push(ms) }).deleteLeads("camp-1", -2);
    assert.deepEqual(slept, [5000], "no Retry-After header: wait 5 s");
  }

  {
    const slept: number[] = [];
    const f = fakeFetch(() => new Response("", { status: 429, headers: { "retry-after": "1" } }));
    const err = await rejected(instantlyClient({ apiKey: KEY, fetchImpl: f.fetchImpl, sleep: async (ms) => void slept.push(ms) }).getCampaign("camp-1"));
    assert.equal(f.sent.length, 4, "one try and three retries");
    assert.deepEqual(slept, [1000, 1000, 1000]);
    assert.ok(err instanceof InstantlyError && err.status === 429);
  }

  // ---- errors: no address, no key
  {
    const f = fakeFetch(() => new Response(`{"message":"could not add prospect@acme.example using ${KEY}"}`, { status: 500 }));
    const c = instantlyClient({ apiKey: KEY, fetchImpl: f.fetchImpl, sleep: noSleep });
    const err = await rejected(c.addLeads("camp-1", [{ email: "prospect@acme.example", custom_variables: {} }], "k"));
    assert.ok(err instanceof InstantlyError);
    assert.equal(err.status, 500);
    assert.ok(err.message.startsWith("instantly POST /api/v2/leads/add 500: "), err.message);
    assert.match(err.message, /\[address\]/);
    assert.ok(!err.message.includes("prospect@acme.example"), "no address in the error");
    assert.ok(!err.message.includes(KEY), "no key in the error");
  }

  // ---- the GrowVera campaign
  {
    const body = campaignBody({ name: "GrowVera AU trial", accounts: ["sender1@mail.example"], dailyLimit: 30, startDate: "2027-01-18" });
    assert.deepEqual(campaignProblems(body), [], "the campaign we build is safe");
    assert.equal(body.open_tracking, false);
    assert.equal(body.link_tracking, false);
    assert.equal(body.text_only, true);
    assert.equal(body.stop_on_reply, true);
    assert.equal(body.insert_unsubscribe_header, true);
    assert.equal(body.daily_limit, 30);
    assert.match(JSON.stringify(body.sequences), /"body":"\{\{s3_body\}\}"/);

    const copy = () => JSON.parse(JSON.stringify(body)) as Record<string, unknown>;
    const unsafe: [string, (c: Record<string, unknown>) => void, RegExp][] = [
      ["open tracking on", (c) => { c.open_tracking = true; }, /open_tracking is true/],
      ["not plain text", (c) => { c.text_only = false; }, /text_only is false/],
      ["stop on reply off", (c) => { c.stop_on_reply = false; }, /stop_on_reply is false/],
      ["no unsubscribe header", (c) => { c.insert_unsubscribe_header = false; }, /insert_unsubscribe_header is false/],
      ["step 2 has text", (c) => { (c.sequences as { steps: { variants: { body: string }[] }[] }[])[0].steps[1].variants[0].body = "<p>Hi there</p>"; }, /step 2 body is not/],
      ["schedule in another timezone", (c) => { (c.campaign_schedule as { schedules: { timezone: string }[] }).schedules[0].timezone = "UTC"; }, /timezone/],
    ];
    for (const [name, mutate, want] of unsafe) {
      const c = copy();
      mutate(c);
      const p = campaignProblems(c);
      assert.equal(p.length, 1, `${name}: one problem, got ${JSON.stringify(p)}`);
      assert.match(p[0], want, name);
      assert.ok(!p[0].includes("Hi there"), `${name}: the body text is not printed`);
    }
  }

  // ---- the fake
  {
    const fake = fakeInstantly();
    const rows = [
      { email: "a@acme.example", custom_variables: { code: "C1" } },
      { email: "B@Acme.example", custom_variables: { code: "C2" } },
    ];
    const first = await fake.addLeads("camp-1", rows, "same-key");
    assert.deepEqual(first, { uploaded: 2, skipped: 0 });
    assert.deepEqual(await fake.addLeads("camp-1", rows, "same-key"), first, "same key: same answer");
    assert.equal(fake.leads.size, 2, "a repeated key uploads nothing");

    assert.deepEqual(await fake.addLeads("camp-2", [{ email: "A@acme.example", custom_variables: {} }], "k2"), { uploaded: 0, skipped: 1 }, "already in the workspace");

    await fake.block("Blocked@Acme.example");
    await fake.block("blocked@acme.example"); // a second block is fine
    assert.deepEqual(
      await fake.addLeads("camp-1", [{ email: "blocked@acme.example", custom_variables: {} }, { email: "c@acme.example", custom_variables: {} }], "k3"),
      { uploaded: 1, skipped: 1 },
      "a blocked address is skipped on upload",
    );
    assert.equal([...fake.leads.values()].some((l) => l.email.toLowerCase() === "blocked@acme.example"), false);
    assert.equal([...fake.leads.values()].filter((l) => l.campaign === "camp-1").length, 3);

    const big = Array.from({ length: 250 }, (_, i) => ({ email: `p${i}@prospects.example`, custom_variables: { code: `C${i}` } }));
    assert.deepEqual(await fake.addLeads("camp-3", big, "k4"), { uploaded: 250, skipped: 0 });
    const ids: string[] = [];
    const pages: number[] = [];
    let cursor: string | undefined;
    do {
      const p = await fake.listLeads("camp-3", cursor);
      pages.push(p.items.length);
      ids.push(...p.items.map((i) => i.id));
      cursor = p.next;
    } while (cursor);
    assert.deepEqual(pages, [100, 100, 50]);
    assert.equal(new Set(ids).size, 250);

    const camp3 = [...fake.leads.values()].filter((l) => l.campaign === "camp-3");
    for (const l of camp3.slice(0, 3)) l.status = -2;
    await fake.deleteLeads("camp-3", 3); // no lead has status 3: nothing goes
    assert.equal([...fake.leads.values()].filter((l) => l.campaign === "camp-3").length, 250);
    await fake.deleteLeads("camp-3", -2);
    assert.equal([...fake.leads.values()].filter((l) => l.campaign === "camp-3").length, 247);
    assert.equal([...fake.leads.values()].filter((l) => l.campaign === "camp-1").length, 3, "other campaigns untouched");

    fake.emails.push(
      { id: "e1", lead: "lead-1", campaign_id: "camp-1", ue_type: 1, step: "1", subject: "re", timestamp_created: "2027-01-04T01:00:00.000Z", is_auto_reply: 0, eaccount: "s@mail.example", email_type: "received" },
      { id: "e0", lead: "lead-1", campaign_id: "camp-1", ue_type: 1, step: "1", subject: "old", timestamp_created: "2026-12-01T01:00:00.000Z", is_auto_reply: 0, eaccount: "s@mail.example", email_type: "received" },
      { id: "e2", lead: "lead-1", campaign_id: "camp-1", ue_type: 2, step: "1", subject: "sent", timestamp_created: "2027-01-04T02:00:00.000Z", is_auto_reply: null, eaccount: "s@mail.example", email_type: "sent" },
    );
    const got = await fake.listEmails({ campaignId: "camp-1", type: "received", since: "2026-12-12T00:00:00.000Z" });
    assert.deepEqual(got.items.map((e) => e.id), ["e1"]);

    const created = await fake.createCampaign(campaignBody({ name: "GrowVera AU trial", accounts: ["sender1@mail.example"], dailyLimit: 30, startDate: "2027-01-18" }));
    assert.deepEqual(campaignProblems(await fake.getCampaign(created.id)), [], "a fake campaign round-trips safe");
    await fake.pauseCampaign(created.id);
    assert.ok(fake.paused.has(created.id));
    await fake.activateCampaign(created.id);
    assert.ok(!fake.paused.has(created.id));
    await assert.rejects(fake.getCampaign("nope"), (e: unknown) => e instanceof InstantlyError && e.status === 404);

    assert.equal(fake.calls.some((c) => c.includes("@")), false, "the call log holds no address");
  }
}
