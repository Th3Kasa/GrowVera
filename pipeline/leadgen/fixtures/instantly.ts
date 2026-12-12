/**
 * In-memory stand-in for the Instantly client, for tests and the dry run. It
 * keeps the behaviour the sender relies on: idempotency keys, the workspace
 * blocklist, skip-if-in-workspace, delete by status, and cursor paging of 100.
 * Addresses are fictional (.example) and nothing is sent anywhere.
 */
import { InstantlyError, type InstantlyClient, type InstantlyEmail, type InstantlyLead } from "../instantly";

export type FakeLead = InstantlyLead & { campaign: string; custom_variables: Record<string, string> };

export type FakeInstantly = InstantlyClient & {
  leads: Map<string, FakeLead>;
  emails: (InstantlyEmail & { email_type: "received" | "sent" })[];
  blocked: Set<string>;
  paused: Set<string>;
  campaigns: Map<string, Record<string, unknown>>;
  /** One entry per call: the method and campaign id only, never an address. */
  calls: string[];
};

const PAGE = 100;
const MAX_ADD = 1000;
const MAX_DELETE = 1000;

export function fakeInstantly(): FakeInstantly {
  const leads = new Map<string, FakeLead>();
  const emails: FakeInstantly["emails"] = [];
  const blocked = new Set<string>();
  const paused = new Set<string>();
  const campaigns = new Map<string, Record<string, unknown>>();
  const calls: string[] = [];
  const results = new Map<string, { uploaded: number; skipped: number }>();
  let seq = 0;
  const norm = (email: string) => email.trim().toLowerCase();

  function pageOf<T extends { id: string }>(rows: T[], cursor?: string): { items: T[]; next?: string } {
    const idx = cursor === undefined ? -1 : rows.findIndex((r) => r.id === cursor);
    if (cursor !== undefined && idx < 0) return { items: [] };
    const start = idx + 1;
    const items = rows.slice(start, start + PAGE);
    const more = start + PAGE < rows.length;
    return { items, next: more ? items[items.length - 1].id : undefined };
  }

  function needCampaign(id: string, where: string): void {
    if (!campaigns.has(id)) throw new InstantlyError(404, `instantly ${where} 404: Resource not found`);
  }

  return {
    leads,
    emails,
    blocked,
    paused,
    campaigns,
    calls,

    async addLeads(campaignId, rows, idempotencyKey) {
      calls.push(`addLeads ${campaignId}`);
      if (rows.length > MAX_ADD) throw new Error(`instantly addLeads: ${rows.length} leads in one call, the limit is ${MAX_ADD}`);
      const again = results.get(idempotencyKey);
      if (again) return { ...again }; // same key: nothing is uploaded twice

      // skip_if_in_workspace: any lead already here, in any campaign, is skipped.
      const known = new Set([...leads.values()].map((l) => norm(l.email)));
      let uploaded = 0;
      let skipped = 0;
      for (const r of rows) {
        const key = norm(r.email);
        if (blocked.has(key) || known.has(key)) {
          skipped++;
          continue;
        }
        known.add(key);
        seq++;
        const id = `lead-${seq}`;
        leads.set(id, { id, email: r.email, status: 1, campaign: campaignId, custom_variables: { ...r.custom_variables } });
        uploaded++;
      }
      const result = { uploaded, skipped };
      results.set(idempotencyKey, result);
      return { ...result };
    },

    async listLeads(campaignId, cursor) {
      calls.push(`listLeads ${campaignId}`);
      return pageOf([...leads.values()].filter((l) => l.campaign === campaignId), cursor);
    },

    async deleteLeads(campaignId, status) {
      calls.push(`deleteLeads ${campaignId} ${status}`);
      let gone = 0;
      for (const [id, l] of [...leads]) {
        if (gone >= MAX_DELETE) break;
        if (l.campaign === campaignId && l.status === status) {
          leads.delete(id);
          gone++;
        }
      }
    },

    async deleteLeadByEmail(campaignId, email) {
      calls.push(`deleteLeadByEmail ${campaignId}`);
      for (const [id, l] of [...leads]) if (l.campaign === campaignId && norm(l.email) === norm(email)) leads.delete(id);
    },

    async listEmails({ campaignId, type, since, cursor }) {
      calls.push(`listEmails ${campaignId} ${type}`);
      const rows = emails
        .filter((e) => e.campaign_id === campaignId && e.email_type === type && (since === undefined || e.timestamp_created >= since))
        .sort((a, b) => (a.timestamp_created < b.timestamp_created ? -1 : a.timestamp_created > b.timestamp_created ? 1 : 0));
      return pageOf(rows, cursor);
    },

    async block(value) {
      calls.push("block");
      blocked.add(norm(value)); // already listed: still fine, as the real client treats 409 as done
    },

    async getCampaign(id) {
      calls.push(`getCampaign ${id}`);
      needCampaign(id, `GET /campaigns/${id}`);
      return { ...campaigns.get(id)! };
    },

    async pauseCampaign(id) {
      calls.push(`pauseCampaign ${id}`);
      needCampaign(id, `POST /campaigns/${id}/pause`);
      paused.add(id);
    },

    async activateCampaign(id) {
      calls.push(`activateCampaign ${id}`);
      needCampaign(id, `POST /campaigns/${id}/activate`);
      paused.delete(id);
    },

    async createCampaign(body) {
      calls.push("createCampaign");
      seq++;
      const id = `campaign-${seq}`;
      campaigns.set(id, { ...body, id });
      return { id };
    },
  };
}
