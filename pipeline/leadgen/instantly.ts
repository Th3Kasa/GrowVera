/**
 * Instantly API v2 client for the outbound sender (plain fetch, no SDK). The
 * Growth plan has no webhooks, so everything here is polled. Endpoints and
 * limits: docs/research/2026-12-ws4-sending-stack.md.
 *
 * Nothing here reads the environment. The caller passes the key in, so a test
 * or a dry run never reaches the network or a real secret.
 */

export const INSTANTLY_BASE = "https://api.instantly.ai/api/v2";

/** Lead status values from the API (`status` on a lead row). */
export const LEAD_STATUS = { active: 1, paused: 2, completed: 3, bounced: -1, unsubscribed: -2, skipped: -3 } as const;

export interface InstantlyLead {
  id: string;
  email: string;
  status: number;
  lt_interest_status?: number;
  email_reply_count?: number;
  timestamp_last_reply?: string | null;
  payload?: Record<string, unknown> | null;
}

export interface InstantlyEmail {
  id: string;
  lead: string | null;
  campaign_id: string | null;
  ue_type: number | null;
  step: string | null;
  subject: string;
  timestamp_created: string;
  is_auto_reply: number | null;
  body?: { text?: string };
  content_preview?: string | null;
  eaccount: string;
}

export interface InstantlyClient {
  addLeads(campaignId: string, leads: { email: string; company_name?: string; website?: string; custom_variables: Record<string, string> }[], idempotencyKey: string): Promise<{ uploaded: number; skipped: number }>;
  listLeads(campaignId: string, cursor?: string): Promise<{ items: InstantlyLead[]; next?: string }>;
  deleteLeads(campaignId: string, status: number): Promise<void>;
  /** Removes every lead with this address from one campaign (list with `contacts`, then DELETE /leads/{id}). Throws on any failure. */
  deleteLeadByEmail(campaignId: string, email: string): Promise<void>;
  listEmails(o: { campaignId: string; type: "received" | "sent"; since?: string; cursor?: string }): Promise<{ items: InstantlyEmail[]; next?: string }>;
  block(value: string): Promise<void>;
  getCampaign(id: string): Promise<Record<string, unknown>>;
  pauseCampaign(id: string): Promise<void>;
  activateCampaign(id: string): Promise<void>;
  createCampaign(body: Record<string, unknown>): Promise<{ id: string }>;
}

/** A non-2xx answer. `status` is the HTTP status; the message is already redacted. */
export class InstantlyError extends Error {
  constructor(readonly status: number, message: string) {
    super(message);
    this.name = "InstantlyError";
  }
}

const MAX_ADD = 1000;
const MAX_RETRIES = 3;
const DEFAULT_RETRY_S = 5;
const ADDRESS = /[^\s"'<>,;:()]+@[^\s"'<>,;:()]+/g;

/** Settings every GrowVera campaign must have. `campaignProblems` checks these exactly. */
const SAFE_FLAGS = {
  text_only: true,
  first_email_text_only: true,
  open_tracking: false,
  link_tracking: false,
  stop_on_reply: true,
  stop_on_auto_reply: false,
  stop_for_company: true,
  insert_unsubscribe_header: true,
  match_lead_esp: false,
  allow_risky_contacts: false,
  disable_bounce_protect: false,
  email_gap: 6,
  random_wait_max: 9,
} as const;

const SCHEDULE_TZ = "Australia/Melbourne"; // Instantly has no Australia/Sydney; Melbourne keeps the same clock.
const SCHEDULE_DAYS: Record<string, boolean> = { "1": true, "2": true, "3": true, "4": true, "5": true, "0": false, "6": false };

/** Strip addresses and the key from an API body before it goes into an error. */
function redact(text: string, apiKey: string): string {
  let out = text.replace(ADDRESS, "[address]");
  if (apiKey) out = out.split(apiKey).join("[key]");
  return out.slice(0, 200);
}

function retryAfterSeconds(header: string | null): number {
  const n = Number(header);
  return header !== null && Number.isFinite(n) && n >= 0 ? n : DEFAULT_RETRY_S;
}

export function instantlyClient(o: { apiKey: string; baseUrl?: string; fetchImpl?: typeof fetch; sleep?: (ms: number) => Promise<void> }): InstantlyClient {
  const base = (o.baseUrl ?? INSTANTLY_BASE).replace(/\/$/, "");
  const doFetch: typeof fetch = o.fetchImpl ?? ((input, init) => fetch(input, init));
  const sleep = o.sleep ?? ((ms: number) => new Promise<void>((resolve) => setTimeout(resolve, ms)));

  async function call(method: string, path: string, opts: { query?: Record<string, string | number | undefined>; body?: unknown } = {}): Promise<unknown> {
    const url = new URL(base + path);
    for (const [k, v] of Object.entries(opts.query ?? {})) if (v !== undefined) url.searchParams.set(k, String(v));
    const headers: Record<string, string> = { Authorization: `Bearer ${o.apiKey}`, Accept: "application/json" };
    const init: RequestInit = { method, headers };
    if (opts.body !== undefined) {
      headers["Content-Type"] = "application/json";
      init.body = JSON.stringify(opts.body);
    }
    const where = `${method} ${url.pathname}`;
    for (let retry = 0; ; retry++) {
      const res = await doFetch(url.toString(), init);
      if (res.status === 429 && retry < MAX_RETRIES) {
        await sleep(retryAfterSeconds(res.headers.get("retry-after")) * 1000);
        continue;
      }
      const text = await res.text();
      if (!res.ok) throw new InstantlyError(res.status, `instantly ${where} ${res.status}: ${redact(text, o.apiKey)}`);
      if (!text) return {};
      try {
        return JSON.parse(text);
      } catch {
        throw new InstantlyError(res.status, `instantly ${where} ${res.status}: response was not JSON`);
      }
    }
  }

  return {
    async addLeads(campaignId, leads, idempotencyKey) {
      if (leads.length > MAX_ADD) throw new Error(`instantly addLeads: ${leads.length} leads in one call, the limit is ${MAX_ADD}`);
      const r = (await call("POST", "/leads/add", { body: { campaign_id: campaignId, leads, skip_if_in_workspace: true, idempotency_key: idempotencyKey } })) as { leads_uploaded?: number; skipped_count?: number };
      return { uploaded: r.leads_uploaded ?? 0, skipped: r.skipped_count ?? 0 };
    },

    async listLeads(campaignId, cursor) {
      const r = (await call("POST", "/leads/list", { body: { campaign: campaignId, limit: 100, starting_after: cursor } })) as { items?: InstantlyLead[]; next_starting_after?: string | null };
      return { items: r.items ?? [], next: r.next_starting_after ?? undefined };
    },

    async deleteLeads(campaignId, status) {
      await call("DELETE", "/leads", { body: { campaign_id: campaignId, status, limit: 1000 } });
    },

    async deleteLeadByEmail(campaignId, email) {
      const want = email.trim().toLowerCase();
      // Re-list after deleting: the list is filtered to this address, so an empty answer means none is left.
      for (let round = 0; round < 5; round++) {
        const r = (await call("POST", "/leads/list", { body: { campaign: campaignId, contacts: [want], limit: 100 } })) as { items?: InstantlyLead[] };
        const ids = (r.items ?? []).filter((l) => l.email.trim().toLowerCase() === want).map((l) => l.id);
        if (!ids.length) return;
        for (const id of ids) await call("DELETE", `/leads/${encodeURIComponent(id)}`);
      }
      throw new Error(`instantly deleteLeadByEmail ${campaignId}: lead still listed after 5 rounds`);
    },

    async listEmails({ campaignId, type, since, cursor }) {
      const r = (await call("GET", "/emails", { query: { campaign_id: campaignId, email_type: type, min_timestamp_created: since, sort_order: "asc", limit: 100, starting_after: cursor } })) as { items?: InstantlyEmail[]; next_starting_after?: string | null };
      return { items: r.items ?? [], next: r.next_starting_after ?? undefined };
    },

    async block(value) {
      try {
        await call("POST", "/block-lists-entries", { body: { bl_value: value } });
      } catch (e) {
        // Already on the blocklist: the goal is met.
        if (e instanceof InstantlyError && (e.status === 409 || /already exists/i.test(e.message))) return;
        throw e;
      }
    },

    async getCampaign(id) {
      return (await call("GET", `/campaigns/${encodeURIComponent(id)}`)) as Record<string, unknown>;
    },

    async pauseCampaign(id) {
      await call("POST", `/campaigns/${encodeURIComponent(id)}/pause`);
    },

    async activateCampaign(id) {
      await call("POST", `/campaigns/${encodeURIComponent(id)}/activate`);
    },

    async createCampaign(body) {
      const r = (await call("POST", "/campaigns", { body })) as { id: string };
      return { id: r.id };
    },
  };
}

function step(n: number, delayDays: number): Record<string, unknown> {
  return { type: "email", delay: delayDays, delay_unit: "days", variants: [{ subject: `{{s${n}_subject}}`, body: `{{s${n}_body}}` }] };
}

/** The GrowVera campaign: plain text, no tracking, stops on reply, three steps. */
export function campaignBody(o: { name: string; accounts: string[]; dailyLimit: number; startDate: string }): Record<string, unknown> {
  return {
    name: o.name,
    ...SAFE_FLAGS,
    daily_limit: o.dailyLimit,
    email_list: o.accounts,
    campaign_schedule: {
      start_date: o.startDate,
      schedules: [{ name: "AU business hours", timing: { from: "09:00", to: "17:00" }, days: { ...SCHEDULE_DAYS }, timezone: SCHEDULE_TZ }],
    },
    sequences: [{ steps: [step(1, 3), step(2, 5), step(3, 0)] }],
  };
}

/** Each unsafe difference from the GrowVera settings, one line each. Empty means safe to send. */
export function campaignProblems(c: Record<string, unknown>): string[] {
  const problems: string[] = [];
  for (const [key, want] of Object.entries(SAFE_FLAGS)) {
    if (c[key] !== want) problems.push(`${key} is ${JSON.stringify(c[key] ?? null)}, must be ${JSON.stringify(want)}`);
  }

  const schedules = ((c.campaign_schedule as { schedules?: { timing?: { from?: string; to?: string }; days?: Record<string, unknown>; timezone?: string }[] } | undefined)?.schedules) ?? [];
  if (schedules.length !== 1) {
    problems.push(`campaign_schedule has ${schedules.length} schedules, must be 1`);
  } else {
    const s = schedules[0];
    if (s.timezone !== SCHEDULE_TZ) problems.push(`schedule timezone is ${JSON.stringify(s.timezone ?? null)}, must be ${SCHEDULE_TZ}`);
    if (s.timing?.from !== "09:00" || s.timing?.to !== "17:00") problems.push(`schedule hours are ${JSON.stringify(s.timing ?? null)}, must be 09:00 to 17:00`);
    for (const [day, on] of Object.entries(SCHEDULE_DAYS)) {
      if (s.days?.[day] !== on) problems.push(`schedule day ${day} is ${JSON.stringify(s.days?.[day] ?? null)}, must be ${on}`);
    }
  }

  const steps = ((c.sequences as { steps?: { variants?: { body?: unknown }[] }[] }[] | undefined)?.[0]?.steps) ?? [];
  steps.forEach((st, i) => {
    const n = i + 1;
    const variants = st.variants ?? [];
    if (variants.length === 0) problems.push(`step ${n} has no variant`);
    for (const v of variants) {
      // The body is not printed: it may hold text that must not reach logs.
      if (v.body !== `{{s${n}_body}}`) problems.push(`step ${n} body is not {{s${n}_body}}`);
    }
  });
  return problems;
}
