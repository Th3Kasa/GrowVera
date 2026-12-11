/**
 * Offline tests for the own-site check (A3) and signals (A4).
 * Stub resolver and fetch only. Run with:
 *   npx tsx -e "import('./pipeline/leadgen/tests/site.ts').then(m=>m.run())"
 */
import assert from "node:assert/strict";
import { isPublicIp, safeGet, type FetchDeps } from "../fetchSafe";
import {
  TAG_PATTERNS,
  detectSignals,
  extractIdentity,
  hasEnquiryPath,
  hasTelLink,
} from "../signals";
import { SOCIAL_HOSTS, checkSite, phoneMatches, urlVariants } from "../siteCheck";

type Page = { status?: number; headers?: Record<string, string>; body?: string };

/** Stub deps: unknown hosts resolve to a public IP; unknown URLs throw. Records every fetch. */
function stubDeps(pages: Record<string, Page>, resolveMap: Record<string, string[]> = {}) {
  const calls: string[] = [];
  const deps: FetchDeps = {
    resolve: async (host) => resolveMap[host] ?? ["93.184.216.34"],
    fetch: (async (input: RequestInfo | URL) => {
      const url = String(input);
      calls.push(url);
      const page = pages[url];
      if (!page) throw new Error(`stub: no page for ${url}`);
      return new Response(page.body ?? "", { status: page.status ?? 200, headers: page.headers });
    }) as unknown as typeof fetch,
  };
  return { deps, calls };
}

const fixedNow = () => new Date("2026-12-10T00:00:00.000Z");

function testIsPublicIp() {
  for (const ip of ["10.0.0.1", "127.0.0.1", "169.254.169.254", "172.16.0.1", "192.168.1.1", "::1", "fe80::1", "::ffff:10.0.0.1"]) {
    assert.equal(isPublicIp(ip), false, `${ip} should be non-public`);
  }
  for (const ip of ["8.8.8.8", "1.1.1.1", "2606:4700::1111"]) {
    assert.equal(isPublicIp(ip), true, `${ip} should be public`);
  }
  assert.equal(isPublicIp("not-an-ip"), false);
  assert.equal(isPublicIp("224.0.0.1"), false);
  assert.equal(isPublicIp("255.255.255.255"), false);
  assert.equal(isPublicIp("fd12:3456::1"), false);
  for (const ip of ["2002:a00:1::1", "2001:0:4136:e378::1", "2001:db8::1", "::a00:1"]) assert.equal(isPublicIp(ip), false, `${ip} (6to4, Teredo, documentation, IPv4-compatible) is refused`);
}

async function testSafeGetRefusals() {
  // Redirect to a host that resolves to the cloud metadata address is refused, and never fetched.
  {
    const { deps, calls } = stubDeps(
      { "https://a.example.com/": { status: 302, headers: { location: "https://meta.example.net/latest" } } },
      { "meta.example.net": ["169.254.169.254"] },
    );
    await assert.rejects(safeGet("https://a.example.com/", deps), { message: /^refused:/ });
    assert.deepEqual(calls, ["https://a.example.com/"]);
  }
  // Redirect loop: 5 redirects are followed, the 6th is refused.
  {
    const { deps, calls } = stubDeps({
      "https://loop.example.com/": { status: 301, headers: { location: "https://loop.example.com/" } },
    });
    await assert.rejects(safeGet("https://loop.example.com/", deps), { message: /^refused:/ });
    assert.equal(calls.length, 6);
  }
  // Schemes and URL shapes.
  for (const bad of ["ftp://example.com/", "file:///etc/passwd", "https://user:pw@example.com/", "https://example.com:8080/", "http://127.0.0.1/", "http://[::1]/"]) {
    const { deps, calls } = stubDeps({});
    await assert.rejects(safeGet(bad, deps), { message: /^refused:/ }, bad);
    assert.equal(calls.length, 0, `${bad} must not be fetched`);
  }
  // A host resolving to a private address is refused before any fetch.
  {
    const { deps, calls } = stubDeps({}, { "internal.example.com": ["10.1.2.3", "93.184.216.34"] });
    await assert.rejects(safeGet("https://internal.example.com/", deps), { message: /^refused:/ });
    assert.equal(calls.length, 0);
  }
  // A public redirect target is followed and the final URL is reported.
  {
    const { deps } = stubDeps({
      "https://old.example.com/": { status: 301, headers: { location: "/new" } },
      "https://old.example.com/new": { body: "<html>ok</html>" },
    });
    const r = await safeGet("https://old.example.com/", deps);
    assert.equal(r.finalUrl, "https://old.example.com/new");
    assert.equal(r.status, 200);
    assert.equal(r.html, "<html>ok</html>");
  }
}

async function testCheckSite() {
  // No website, and social profiles, never fetch.
  {
    const { deps, calls } = stubDeps({});
    const none = await checkSite({ trade: "solar" }, deps, fixedNow);
    assert.equal(none.status, "none");
    const social = await checkSite({ website: "https://www.facebook.com/acme", trade: "solar" }, deps, fixedNow);
    assert.equal(social.status, "social");
    assert.equal(calls.length, 0);
    assert.ok(SOCIAL_HOSTS.includes("g.page"));
  }
  // http fails, https with the same host succeeds.
  {
    const { deps, calls } = stubDeps({
      "https://acme.example.com/": { body: "<html><body><p>Solar panels and batteries</p></body></html>" },
    });
    const r = await checkSite({ website: "http://acme.example.com/", phone: "0400 000 000", trade: "solar" }, deps, fixedNow);
    assert.equal(r.status, "own");
    assert.equal(r.finalUrl, "https://acme.example.com/");
    assert.equal(calls[0], "http://acme.example.com/");
  }
  // Phone last-7 match.
  {
    const html = '<html><head><title>Acme Plumbing | Penrith</title></head><body><a href="tel:+61247210000">Call</a><p>Plumbing</p></body></html>';
    const { deps } = stubDeps({ "https://acme.example.com/": { body: html } });
    const r = await checkSite({ website: "https://acme.example.com/", phone: "(02) 4721 0000", trade: "solar" }, deps, fixedNow);
    assert.equal(r.status, "own");
    assert.match(r.reason, /phone/);
  }
  // Trade word only.
  {
    const { deps } = stubDeps({
      "https://sun.example.com/": { body: "<html><body>Solar panels and batteries</body></html>" },
    });
    const r = await checkSite({ website: "https://sun.example.com/", phone: "0400 000 000", trade: "solar" }, deps, fixedNow);
    assert.equal(r.status, "own");
    assert.match(r.reason, /trade word 'solar' found/);
  }
  // Neither: mismatch with the quotable signal, and the input phone is not in the result.
  {
    const { deps } = stubDeps({
      "https://plumb.example.com/": { body: "<html><body>Plumbing services</body></html>" },
    });
    const r = await checkSite({ website: "https://plumb.example.com/", phone: "0299998888", trade: "solar" }, deps, fixedNow);
    assert.equal(r.status, "mismatch");
    assert.equal(r.signals.length, 1);
    assert.equal(r.signals[0].id, "site_mismatch");
    assert.equal(r.signals[0].kind, "scoring");
    assert.equal(JSON.stringify(r).includes("99998888"), false);
  }
  // Nothing loads: unreachable with the quotable signal.
  {
    const { deps } = stubDeps({ "https://gone.example.com/": { status: 404, body: "not found" } });
    const r = await checkSite({ website: "https://gone.example.com/", phone: "0299998888", trade: "solar" }, deps, fixedNow);
    assert.equal(r.status, "unreachable");
    assert.equal(r.signals[0].id, "site_unreachable");
    assert.equal(r.limits.length, 1);
  }
}

function testVariantsAndPhones() {
  const v = urlVariants("http://www.acme.example.com/about");
  assert.equal(v[0], "http://www.acme.example.com/about");
  assert.equal(v[1], "https://www.acme.example.com/about");
  assert.equal(v[2], "https://acme.example.com/about");
  assert.equal(new Set(v).size, v.length);
  assert.equal(phoneMatches("0412 345 678", ["+61412345678"]), true);
  assert.equal(phoneMatches(undefined, ["0412345678"]), false);
  assert.equal(phoneMatches("0412345678", ["0298765432"]), false);
}

function testSignals() {
  const noTel = "<html><body><p>Call 0247210000</p></body></html>";
  assert.ok(detectSignals(noTel, "t").some((s) => s.id === "no_tel_link"));
  const withTel = '<html><body><a href="tel:0247210000">Call</a></body></html>';
  assert.equal(hasTelLink(withTel), true);
  assert.equal(detectSignals(withTel, "t").some((s) => s.id === "no_tel_link"), false);

  const form = '<form action="/contact"><input type="text" name="name"><textarea name="message"></textarea></form>';
  assert.equal(hasEnquiryPath(form), true);
  assert.equal(detectSignals(form, "t").some((s) => s.id === "no_enquiry_form"), false);

  assert.equal(hasEnquiryPath('<a href="https://calendly.com/acme/quote">Book</a>'), true);
  assert.equal(hasEnquiryPath('<form role="search"><input type="text" name="q"></form>'), false);
  assert.equal(hasEnquiryPath('<form action="/"><input type="text" name="s"><button>Go</button></form>'), false);

  const samples: [keyof typeof TAG_PATTERNS, string][] = [
    ["ads", '<script src="https://www.googleadservices.com/pagead/conversion.js"></script>'],
    ["ads", "gtag('config', 'AW-123456789');"],
    ["meta", '<script src="https://connect.facebook.net/en_US/fbevents.js"></script>'],
    ["meta", "fbq('init', '123');"],
    ["gtm", '<script src="https://www.googletagmanager.com/gtm.js?id=GTM-ABC123"></script>'],
    ["gtm", "<!-- GTM-K9X2QF -->"],
  ];
  for (const [key, snippet] of samples) {
    assert.ok(TAG_PATTERNS[key].test(snippet), `${key} should match ${snippet}`);
  }
  const adsSignal = detectSignals(samples[0][1], "t").find((s) => s.id === "ads_tag");
  assert.ok(adsSignal);
  assert.equal(adsSignal.kind, "scoring");
}

function testIdentity() {
  const html = `<html><head><title>Acme Solar | Penrith</title>
<meta content="Acme &amp; Sons Solar" property="og:site_name"></head>
<body><a href="tel:+61 2 4721 0000">Call us</a>
<p>Phone (02) 4721 0000 or 1300 123 456</p>
<footer>ABN: 12 345 678 901 &middot; 12 Smith Street, Penrith NSW 2750</footer></body></html>`;
  const id = extractIdentity(html);
  assert.equal(id.name, "Acme & Sons Solar");
  assert.deepEqual([...id.phones].sort(), ["0247210000", "1300123456"]);
  assert.equal(id.abn, "12345678901");
  assert.equal(id.postalAddress, "12 Smith Street, Penrith NSW 2750");

  const titleOnly = extractIdentity("<html><head><title>Bolt Electrical - Blacktown</title></head></html>");
  assert.equal(titleOnly.name, "Bolt Electrical");
}

export async function run(): Promise<void> {
  testIsPublicIp();
  await testSafeGetRefusals();
  await testCheckSite();
  testVariantsAndPhones();
  testSignals();
  testIdentity();
  console.log("site tests: ok");
}
