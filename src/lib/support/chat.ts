/**
 * Support chat store (D1): one channel per client, one level of threads, text only.
 * The channel IS the client: SupportMessages.ClientId, the Clients row id.
 *
 * ISOLATION. A client-side caller never names a channel. It passes a ClientScope, built with scopeFor() from the client id
 * held by the signed-in portal session, and every read and write below pins ClientId to that scope. A message id from the
 * request is only ever used together with the scope (a parent id from another channel is rejected, a read mark can only
 * touch the scope's own rows). The admin functions take a client id on purpose and live under /admin, which is behind the
 * admin cookie.
 *
 * LOGGING. Message bodies are never logged: supportLog has no field for them (src/lib/support/log.ts).
 */
import { TABLES, createRecords, eq, isEmpty, listRecords, updateRecords, type StoreRecord } from "../store";
import { supportLog } from "./log";

export const AUTHORS = ["client", "basem", "assistant"] as const;
export type Author = (typeof AUTHORS)[number];
export const KINDS = ["message", "handoff"] as const;
export type Kind = (typeof KINDS)[number];

export const BODY_MAX = 2000;
/** A client can post this many messages in a rolling hour. Stops a loop or a script from filling the channel. */
export const CLIENT_MAX_PER_HOUR = 30;
/** The label every assistant message is shown under. Never drop it. */
export const ASSISTANT_LABEL = "GrowVera support assistant (AI)";

export interface MessageRow {
  ClientId: string;
  ParentId?: string;
  Author: Author;
  Kind: Kind;
  Body: string;
  At: string;
  ClientReadAt?: string;
  AdminReadAt?: string;
}
export type MessageRec = StoreRecord<MessageRow>;
export type Err = { ok: false; error: string; status?: number };
export type Made<T> = ({ ok: true } & T) | Err;

/** The one channel a client-side caller may touch. Build it only from the portal session's client id. */
export interface ClientScope {
  readonly clientId: string;
}
export function scopeFor(sessionClientId: string): ClientScope {
  if (!sessionClientId || typeof sessionClientId !== "string") throw new Error("[support] a channel scope needs the signed-in client id");
  return Object.freeze({ clientId: sessionClientId });
}

const T = () => TABLES.supportMessages();
const byAt = (a: MessageRec, b: MessageRec): number => a.fields.At.localeCompare(b.fields.At) || a.id.localeCompare(b.id);

/** Plain text only: control characters out, line breaks kept, trimmed, 1 to BODY_MAX characters. */
export function cleanBody(raw: unknown): Made<{ body: string }> {
  if (typeof raw !== "string") return { ok: false, error: "Write a message first.", status: 400 };
  // eslint-disable-next-line no-control-regex
  const body = raw.replace(/\r\n?/g, "\n").replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g, "").trim();
  if (!body) return { ok: false, error: "Write a message first.", status: 400 };
  if (body.length > BODY_MAX) return { ok: false, error: `Keep it under ${BODY_MAX} characters.`, status: 400 };
  return { ok: true, body };
}

/** How many messages of one channel are loaded and shown: the newest ones. */
export const CHANNEL_SHOW = 500;

/** The newest CHANNEL_SHOW messages in one channel, returned oldest first for display. */
async function channelMessages(clientId: string, max = CHANNEL_SHOW): Promise<MessageRec[]> {
  const rows = await listRecords<MessageRow>(T(), { where: [eq("ClientId", clientId)], sort: [{ field: "At", direction: "desc" }], maxRecords: max });
  // Belt and braces: even if a store ever returned a stray row, it is dropped here.
  return rows.filter((r) => r.fields.ClientId === clientId).sort(byAt);
}

async function insert(row: MessageRow): Promise<MessageRec | null> {
  const made = await createRecords<MessageRow>(T(), [row]);
  return made[0] ?? null;
}

/** A parent must be a top-level message in the SAME channel. Looked up by its id and the channel together, however old it is. */
async function checkParent(clientId: string, parentId: unknown): Promise<Made<{ parentId?: string }>> {
  if (parentId === undefined || parentId === null || parentId === "") return { ok: true };
  if (typeof parentId !== "string") return { ok: false, error: "That thread does not exist.", status: 404 };
  const found = await listRecords<MessageRow>(T(), { where: [eq("id", parentId), eq("ClientId", clientId)], maxRecords: 1 });
  const parent = found.find((m) => m.id === parentId && m.fields.ClientId === clientId);
  if (!parent) return { ok: false, error: "That thread does not exist.", status: 404 };
  if (parent.fields.ParentId) return { ok: false, error: "Reply to the first message of a thread.", status: 400 };
  return { ok: true, parentId };
}

export interface PostInput {
  body: unknown;
  parentId?: unknown;
}

/** The client posts in their own channel. */
export async function postAsClient(scope: ClientScope, input: PostInput, now = new Date()): Promise<Made<{ message: MessageRec }>> {
  const b = cleanBody(input.body);
  if (!b.ok) return b;
  const recent = await listRecords<MessageRow>(T(), { where: [eq("ClientId", scope.clientId), eq("Author", "client")], sort: [{ field: "At", direction: "desc" }], maxRecords: CLIENT_MAX_PER_HOUR });
  const hourAgo = new Date(now.getTime() - 3_600_000).toISOString();
  if (recent.filter((r) => r.fields.ClientId === scope.clientId && r.fields.At > hourAgo).length >= CLIENT_MAX_PER_HOUR) {
    return { ok: false, error: "That is a lot of messages in an hour. Give us a little time to reply, or call us.", status: 429 };
  }
  const p = await checkParent(scope.clientId, input.parentId);
  if (!p.ok) return p;
  const message = await insert({ ClientId: scope.clientId, ...(p.parentId ? { ParentId: p.parentId } : {}), Author: "client", Kind: "message", Body: b.body, At: now.toISOString(), ClientReadAt: now.toISOString() });
  if (!message) return { ok: false, error: "We could not save that. Please try again.", status: 503 };
  supportLog({ event: "message_posted", clientId: scope.clientId, author: "client", chars: b.body.length });
  return { ok: true, message };
}

/** The assistant posts in a client's channel (called by the agent, never from a request). */
export async function postAssistant(scope: ClientScope, body: string, kind: Kind, parentId: string | undefined, now = new Date()): Promise<Made<{ message: MessageRec }>> {
  const b = cleanBody(body);
  if (!b.ok) return b;
  const p = await checkParent(scope.clientId, parentId);
  if (!p.ok) return p;
  const message = await insert({ ClientId: scope.clientId, ...(p.parentId ? { ParentId: p.parentId } : {}), Author: "assistant", Kind: kind, Body: b.body, At: now.toISOString() });
  if (!message) return { ok: false, error: "Could not save the assistant reply.", status: 503 };
  supportLog({ event: "message_posted", clientId: scope.clientId, author: "assistant", chars: b.body.length });
  return { ok: true, message };
}

/** Basem posts in a client's channel. Admin only: the caller has already passed isAdminRequest. */
export async function postAsBasem(clientId: string, input: PostInput, now = new Date()): Promise<Made<{ message: MessageRec }>> {
  if (!clientId) return { ok: false, error: "Pick a client first.", status: 400 };
  const b = cleanBody(input.body);
  if (!b.ok) return b;
  const p = await checkParent(clientId, input.parentId);
  if (!p.ok) return p;
  const message = await insert({ ClientId: clientId, ...(p.parentId ? { ParentId: p.parentId } : {}), Author: "basem", Kind: "message", Body: b.body, At: now.toISOString(), AdminReadAt: now.toISOString() });
  if (!message) return { ok: false, error: "We could not save that.", status: 503 };
  supportLog({ event: "message_posted", clientId, author: "basem", chars: b.body.length });
  return { ok: true, message };
}

// ---------------------------------------------------------------- reads, unread, read marks

/** The client's own channel, oldest first. */
export async function clientThread(scope: ClientScope): Promise<MessageRec[]> {
  const msgs = await channelMessages(scope.clientId);
  supportLog({ event: "messages_read", clientId: scope.clientId, count: msgs.length });
  return msgs;
}

/** Messages the client has not seen: anything from Basem or the assistant with no ClientReadAt. */
export const isUnreadForClient = (m: MessageRec): boolean => m.fields.Author !== "client" && !m.fields.ClientReadAt;
/** Messages Basem has not seen: anything from the client, and any assistant handoff, with no AdminReadAt. */
export const isUnreadForAdmin = (m: MessageRec): boolean => (m.fields.Author === "client" || m.fields.Kind === "handoff") && !m.fields.AdminReadAt;

export async function clientUnreadCount(scope: ClientScope): Promise<number> {
  const rows = await listRecords<MessageRow>(T(), { where: [eq("ClientId", scope.clientId), isEmpty("ClientReadAt")] });
  return rows.filter((r) => r.fields.ClientId === scope.clientId && isUnreadForClient(r)).length;
}

/**
 * Only messages that were actually shown are marked read: `shown` is the list the page displayed. Without it, the same
 * newest-CHANNEL_SHOW window the page loads. A message that arrived after the page loaded, or one older than the window,
 * stays unread.
 */
const onlyShown = (rows: MessageRec[], shown: readonly MessageRec[] | undefined, windowIds: Set<string>): MessageRec[] => {
  const ids = shown ? new Set(shown.map((m) => m.id)) : windowIds;
  return rows.filter((r) => ids.has(r.id));
};

/** Marks the scope's own unread messages as read. It cannot reach another channel: it only updates rows it just listed from this one. */
export async function markReadByClient(scope: ClientScope, now = new Date(), shown?: readonly MessageRec[]): Promise<number> {
  const rows = await listRecords<MessageRow>(T(), { where: [eq("ClientId", scope.clientId), isEmpty("ClientReadAt")] });
  const window = shown ? new Set<string>() : new Set((await channelMessages(scope.clientId)).map((m) => m.id));
  const mine = onlyShown(rows, shown, window).filter((r) => r.fields.ClientId === scope.clientId && isUnreadForClient(r));
  if (!mine.length) return 0;
  const ok = await updateRecords<MessageRow>(T(), mine.map((r) => ({ id: r.id, fields: { ClientReadAt: now.toISOString() } })));
  return ok ? mine.length : 0;
}

// ---------------------------------------------------------------- admin

export interface ChannelSummary {
  clientId: string;
  unread: number;
  total: number;
  lastAt: string;
  lastAuthor: Author;
  handoffOpen: boolean;
}

/** One row per client who has any messages, newest activity first. Admin only. */
export async function adminChannels(): Promise<ChannelSummary[]> {
  const rows = await listRecords<MessageRow>(T(), { sort: [{ field: "At", direction: "desc" }], maxRecords: 2000 });
  const by = new Map<string, MessageRec[]>();
  for (const r of rows) {
    if (!r.fields.ClientId) continue;
    const list = by.get(r.fields.ClientId) ?? [];
    list.push(r);
    by.set(r.fields.ClientId, list);
  }
  const out: ChannelSummary[] = [];
  for (const [clientId, list] of by) {
    const sorted = list.sort((a, b) => byAt(b, a));
    const unread = sorted.filter(isUnreadForAdmin).length;
    out.push({ clientId, unread, total: sorted.length, lastAt: sorted[0].fields.At, lastAuthor: sorted[0].fields.Author, handoffOpen: sorted.some((m) => m.fields.Kind === "handoff" && !m.fields.AdminReadAt) });
  }
  return out.sort((a, b) => b.lastAt.localeCompare(a.lastAt));
}

export const adminThread = (clientId: string): Promise<MessageRec[]> => channelMessages(clientId);

export async function markReadByAdmin(clientId: string, now = new Date(), shown?: readonly MessageRec[]): Promise<number> {
  const rows = await listRecords<MessageRow>(T(), { where: [eq("ClientId", clientId), isEmpty("AdminReadAt")] });
  const window = shown ? new Set<string>() : new Set((await channelMessages(clientId)).map((m) => m.id));
  const mine = onlyShown(rows, shown, window).filter((r) => r.fields.ClientId === clientId && isUnreadForAdmin(r));
  if (!mine.length) return 0;
  const ok = await updateRecords<MessageRow>(T(), mine.map((r) => ({ id: r.id, fields: { AdminReadAt: now.toISOString() } })));
  return ok ? mine.length : 0;
}

/** Group a channel into threads for display: top-level messages in order, each with its replies in order. */
export function toThreads(msgs: MessageRec[]): { root: MessageRec; replies: MessageRec[] }[] {
  const roots = msgs.filter((m) => !m.fields.ParentId);
  const ids = new Set(roots.map((r) => r.id));
  // A reply whose parent is somehow missing is shown as its own top-level message rather than hidden.
  const orphans = msgs.filter((m) => m.fields.ParentId && !ids.has(m.fields.ParentId));
  return [...roots, ...orphans].sort(byAt).map((root) => ({ root, replies: msgs.filter((m) => m.fields.ParentId === root.id).sort(byAt) }));
}
