/**
 * SSRF-guarded GET for the own-site check (docs/growth/PLAN.md A3).
 *
 * Refuses non-http(s) URLs, URLs with credentials or unusual ports, and any
 * host that resolves to a private, loopback, link-local, metadata or
 * reserved address. Redirects are followed by hand so every hop is checked.
 */
import { lookup as dnsLookup, type LookupAddress } from "node:dns";
import { lookup } from "node:dns/promises";
import http from "node:http";
import https from "node:https";

export interface FetchDeps {
  resolve(host: string): Promise<string[]>;
  fetch: typeof fetch;
}

/**
 * fetch() resolves the host again on its own, so a hostile DNS server could
 * answer with a private address the second time (DNS rebinding). The default
 * fetcher therefore connects through node:http(s) with a lookup that checks
 * the address it actually connects to.
 */
function guardedLookup(hostname: string, options: object, cb: (err: Error | null, address: string | LookupAddress[], family?: number) => void) {
  dnsLookup(hostname, { all: true }, (err, addrs) => {
    if (err) return cb(err, "", 4);
    const bad = addrs.find((a) => !isPublicIp(a.address));
    if (bad) return cb(new Error(`refused: ${hostname} resolved to a non-public address`), "", 4);
    if ((options as { all?: boolean }).all) return cb(null, addrs);
    cb(null, addrs[0].address, addrs[0].family);
  });
}

export function guardedFetch(input: string | URL | Request, init?: RequestInit): Promise<Response> {
  const url = new URL(typeof input === "string" ? input : input instanceof URL ? input.href : input.url);
  const mod = url.protocol === "https:" ? https : http;
  return new Promise((resolve, reject) => {
    const req = mod.request(url, { method: "GET", headers: init?.headers as Record<string, string>, lookup: guardedLookup as never, signal: init?.signal ?? undefined }, (res) => {
      const chunks: Buffer[] = [];
      res.on("data", (c: Buffer) => chunks.push(c));
      res.on("end", () => {
        const headers = new Headers();
        for (const [k, v] of Object.entries(res.headers)) if (typeof v === "string") headers.set(k, v);
        const status = res.statusCode ?? 0;
        const body = status === 204 || status === 304 || (status >= 300 && status < 400) ? null : Buffer.concat(chunks);
        resolve(new Response(body, { status, headers }));
      });
      res.on("error", reject);
    });
    req.on("error", reject);
    req.end();
  });
}

export const defaultDeps: FetchDeps = {
  resolve: async (host) => (await lookup(host, { all: true })).map((a) => a.address),
  fetch: guardedFetch as typeof fetch,
};

export interface SafeGetOptions {
  maxHops: number;
  timeoutMs: number;
  maxBytes: number;
}

const DEFAULT_OPTS: SafeGetOptions = { maxHops: 5, timeoutMs: 10000, maxBytes: 2_000_000 };
const USER_AGENT = "GrowVeraSiteCheck/1.0 (+https://www.growvera.com.au/how-we-check)";
const REDIRECT_STATUSES = new Set([301, 302, 303, 307, 308]);

function parseIPv4(ip: string): number[] | null {
  const parts = ip.split(".");
  if (parts.length !== 4) return null;
  const out: number[] = [];
  for (const p of parts) {
    if (!/^\d{1,3}$/.test(p)) return null;
    const n = Number(p);
    if (n > 255) return null;
    out.push(n);
  }
  return out;
}

function isPublicV4([a, b, c]: number[]): boolean {
  if (a === 0 || a === 10 || a === 127) return false; // 0/8, 10/8, 127/8
  if (a === 100 && b >= 64 && b <= 127) return false; // 100.64/10
  if (a === 169 && b === 254) return false; // link-local, metadata
  if (a === 172 && b >= 16 && b <= 31) return false; // 172.16/12
  if (a === 192 && b === 0 && c === 0) return false; // 192.0.0/24
  if (a === 192 && b === 168) return false; // 192.168/16
  if (a === 198 && (b === 18 || b === 19)) return false; // 198.18/15
  if (a >= 224) return false; // multicast, reserved, broadcast
  return true;
}

/** Parses an IPv6 address into eight 16-bit groups, or null. */
function parseIPv6(input: string): number[] | null {
  let s = input;
  let tail: number[] | null = null;
  const lastColon = s.lastIndexOf(":");
  const lastPart = s.slice(lastColon + 1);
  if (lastPart.includes(".")) {
    const v4 = parseIPv4(lastPart);
    if (!v4) return null;
    tail = v4;
    s = s.slice(0, lastColon + 1) + "0:0";
  }
  const halves = s.split("::");
  if (halves.length > 2) return null;
  const groupsOf = (part: string) => (part === "" ? [] : part.split(":"));
  let groups: string[];
  if (halves.length === 2) {
    const head = groupsOf(halves[0]);
    const rest = groupsOf(halves[1]);
    const fill = 8 - head.length - rest.length;
    if (fill < 1) return null;
    groups = [...head, ...new Array<string>(fill).fill("0"), ...rest];
  } else {
    groups = groupsOf(halves[0]);
  }
  if (groups.length !== 8) return null;
  const nums: number[] = [];
  for (const g of groups) {
    if (!/^[0-9a-f]{1,4}$/i.test(g)) return null;
    nums.push(parseInt(g, 16));
  }
  if (tail) {
    nums[6] = (tail[0] << 8) | tail[1];
    nums[7] = (tail[2] << 8) | tail[3];
  }
  return nums;
}

/**
 * True only for addresses that are plausibly public. Unparseable input is
 * treated as not public. IPv4-mapped (::ffff:a.b.c.d) and NAT64 (64:ff9b::/96)
 * IPv6 forms are judged by the embedded IPv4 address.
 */
export function isPublicIp(ip: string): boolean {
  const v4 = parseIPv4(ip);
  if (v4) return isPublicV4(v4);

  const bare = ip.replace(/^\[(.*)\]$/, "$1").split("%")[0];
  const v6 = parseIPv6(bare);
  if (!v6) return false;

  const embedded = (hi: number, lo: number) => [hi >> 8, hi & 0xff, lo >> 8, lo & 0xff];
  if (v6.slice(0, 5).every((x) => x === 0) && v6[5] === 0xffff) {
    return isPublicV4(embedded(v6[6], v6[7]));
  }
  if (v6[0] === 0x64 && v6[1] === 0xff9b && v6.slice(2, 6).every((x) => x === 0)) {
    return isPublicV4(embedded(v6[6], v6[7]));
  }
  if (v6.every((x) => x === 0)) return false; // ::
  if (v6.slice(0, 7).every((x) => x === 0) && v6[7] === 1) return false; // ::1
  if ((v6[0] & 0xfe00) === 0xfc00) return false; // fc00::/7
  if ((v6[0] & 0xffc0) === 0xfe80) return false; // fe80::/10
  if ((v6[0] & 0xff00) === 0xff00) return false; // ff00::/8
  // Only global unicast 2000::/3, minus 6to4 (2002::/16), Teredo (2001::/32) and documentation (2001:db8::/32),
  // which can tunnel to or stand for addresses we cannot judge. Also rules out deprecated ::a.b.c.d.
  if ((v6[0] & 0xe000) !== 0x2000) return false;
  if (v6[0] === 0x2002) return false;
  if (v6[0] === 0x2001 && (v6[1] === 0 || v6[1] === 0xdb8)) return false;
  return true;
}

const refused = (why: string) => new Error(`refused: ${why}`);

function parseTarget(raw: string): URL {
  let u: URL;
  try {
    u = new URL(raw);
  } catch {
    throw refused("not a valid URL");
  }
  if (u.protocol !== "http:" && u.protocol !== "https:") throw refused(`scheme ${u.protocol} is not allowed`);
  if (u.username || u.password) throw refused("URL contains credentials");
  if (u.port !== "" && u.port !== "80" && u.port !== "443") throw refused(`port ${u.port} is not allowed`);
  return u;
}

async function assertPublicHost(u: URL, deps: FetchDeps): Promise<void> {
  const host = u.hostname.replace(/^\[(.*)\]$/, "$1");
  if (host.includes(":") || parseIPv4(host)) {
    if (!isPublicIp(host)) throw refused("host is not a public IP address");
    return;
  }
  let addresses: string[];
  try {
    addresses = await deps.resolve(host);
  } catch {
    throw new Error("could not resolve host");
  }
  if (addresses.length === 0) throw new Error("could not resolve host");
  if (addresses.some((a) => !isPublicIp(a))) throw refused("host resolves to a non-public address");
}

async function discardBody(res: Response): Promise<void> {
  try {
    await res.body?.cancel();
  } catch {
    // nothing to release
  }
}

async function readCapped(res: Response, maxBytes: number): Promise<string> {
  if (!res.body) return "";
  const reader = res.body.getReader();
  const chunks: Uint8Array[] = [];
  let total = 0;
  while (total < maxBytes) {
    const r = await reader.read();
    if (r.done) break;
    const value = r.value;
    const room = maxBytes - total;
    if (value.byteLength > room) {
      chunks.push(value.subarray(0, room));
      total += room;
      break;
    }
    chunks.push(value);
    total += value.byteLength;
  }
  await reader.cancel().catch(() => undefined);
  const out = new Uint8Array(total);
  let offset = 0;
  for (const c of chunks) {
    out.set(c, offset);
    offset += c.byteLength;
  }
  return new TextDecoder("utf-8").decode(out);
}

/**
 * GET a public http(s) page. Throws `Error("refused: ...")` for any refused
 * URL or hop. Returns the final URL, status and (truncated) body text.
 */
export async function safeGet(
  url: string,
  deps: FetchDeps = defaultDeps,
  opts: SafeGetOptions = DEFAULT_OPTS,
): Promise<{ finalUrl: string; status: number; html: string }> {
  let current = parseTarget(url);
  for (let hop = 0; ; hop++) {
    await assertPublicHost(current, deps);
    const res = await deps.fetch(current.toString(), {
      redirect: "manual",
      headers: { "User-Agent": USER_AGENT },
      signal: AbortSignal.timeout(opts.timeoutMs),
    });
    if (REDIRECT_STATUSES.has(res.status)) {
      const location = res.headers.get("location");
      await discardBody(res);
      if (!location) throw refused(`redirect ${res.status} without a Location header`);
      if (hop >= opts.maxHops) throw refused(`more than ${opts.maxHops} redirects`);
      let next: URL;
      try {
        next = new URL(location, current);
      } catch {
        throw refused("redirect Location is not a valid URL");
      }
      current = parseTarget(next.toString());
      continue;
    }
    const html = await readCapped(res, opts.maxBytes);
    return { finalUrl: current.toString(), status: res.status, html };
  }
}
