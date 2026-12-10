/**
 * Offline fixtures for the dry run and the tests. Every business here is
 * FICTIONAL: names are invented, phones are in 02 5550 xxxx (an ACMA range
 * reserved for fiction), domains end in .example (reserved, RFC 2606) and
 * resolve to 203.0.113.x (TEST-NET-3). No real installer is in this file.
 *
 * `candidates` stands in for a Places Text Search result (held in memory only
 * in a live run). `fixtureDeps` serves each fixture site's HTML instead of the
 * network.
 */
import type { FetchDeps } from "../fetchSafe";
import type { Candidate, Corridor, Trade } from "../types";

interface SiteSpec {
  tel: boolean;
  form: boolean;
  ads?: boolean;
  pixel?: boolean;
  gtm?: boolean;
  address?: string;
  /** Show the listing phone on the site (own-site match). */
  showPhone?: boolean;
  /** Site loads but is about something else (wrong site on the listing). */
  unrelated?: boolean;
  /** Site does not load. */
  down?: boolean;
  /** The contact page says it does not want unsolicited marketing (Sch 2 cl 4(2)(d)). */
  refusal?: boolean;
  /** The contact page shows no email address at all (only a form). */
  noEmail?: boolean;
}

interface Row {
  name: string;
  slug: string;
  trade: Trade;
  corridor: Corridor;
  reviews: number;
  phoneTail: string;
  website?: string;
  site?: SiteSpec;
}

const SUBURB: Record<Corridor, { suburb: string; pc: string }> = {
  penrith: { suburb: "Penrith", pc: "2750" },
  blacktown: { suburb: "Blacktown", pc: "2148" },
  campbelltown: { suburb: "Campbelltown", pc: "2560" },
  hills: { suburb: "Castle Hill", pc: "2154" },
  liverpool: { suburb: "Liverpool", pc: "2170" },
  fairfield: { suburb: "Fairfield", pc: "2165" },
  centralcoast: { suburb: "Gosford", pc: "2250" },
  illawarra: { suburb: "Wollongong", pc: "2500" },
};

const addr = (n: number, street: string, c: Corridor) => `${n} ${street} Street, ${SUBURB[c].suburb} NSW ${SUBURB[c].pc}`;

const ROWS: Row[] = [
  // fit, letterable
  { name: "Nepean Sun Solar", slug: "nepean-sun-solar", trade: "solar", corridor: "penrith", reviews: 42, phoneTail: "0101", site: { tel: false, form: true, ads: true, address: addr(14, "Sample", "penrith"), showPhone: true } },
  { name: "Lapstone Battery Co", slug: "lapstone-battery", trade: "solar", corridor: "penrith", reviews: 67, phoneTail: "0102", site: { tel: true, form: false, gtm: true, address: addr(3, "Example", "penrith"), showPhone: true } },
  { name: "Emu Plains Solar Works", slug: "emu-plains-solar", trade: "solar", corridor: "penrith", reviews: 23, phoneTail: "0103", site: { tel: false, form: false, pixel: true, address: addr(88, "Fictional", "penrith"), showPhone: true } },
  { name: "Western Air Ducted", slug: "western-air-ducted", trade: "hvac", corridor: "penrith", reviews: 31, phoneTail: "0104", site: { tel: false, form: true, address: addr(5, "Testing", "penrith"), showPhone: true } },
  { name: "Glenmore Climate", slug: "glenmore-climate", trade: "hvac", corridor: "penrith", reviews: 18, phoneTail: "0105", site: { tel: true, form: false, ads: true, gtm: true, address: addr(21, "Sample", "penrith"), showPhone: true } },
  { name: "Seven Hills Solar", slug: "seven-hills-solar", trade: "solar", corridor: "blacktown", reviews: 55, phoneTail: "0201", site: { tel: false, form: true, gtm: true, address: addr(7, "Demo", "blacktown"), showPhone: true, refusal: true } },
  { name: "Prospect Power & Battery", slug: "prospect-power", trade: "solar", corridor: "blacktown", reviews: 96, phoneTail: "0202", site: { tel: false, form: false, ads: true, pixel: true, address: addr(42, "Example", "blacktown"), showPhone: true } },
  { name: "Doonside Ducted Air", slug: "doonside-ducted", trade: "hvac", corridor: "blacktown", reviews: 27, phoneTail: "0203", site: { tel: true, form: false, address: addr(9, "Fictional", "blacktown"), showPhone: true, noEmail: true } },
  { name: "Marayong Cooling", slug: "marayong-cooling", trade: "hvac", corridor: "blacktown", reviews: 39, phoneTail: "0204", site: { tel: false, form: true, ads: true, address: addr(16, "Sample", "blacktown"), showPhone: true } },
  { name: "Quakers Solar", slug: "quakers-solar", trade: "solar", corridor: "blacktown", reviews: 15, phoneTail: "0205", site: { tel: false, form: false, address: addr(2, "Testing", "blacktown") } },
  { name: "Macarthur Solar Co", slug: "macarthur-solar", trade: "solar", corridor: "campbelltown", reviews: 74, phoneTail: "0301", site: { tel: false, form: true, ads: true, gtm: true, address: addr(30, "Demo", "campbelltown"), showPhone: true } },
  { name: "Leumeah Battery Shop", slug: "leumeah-battery", trade: "solar", corridor: "campbelltown", reviews: 20, phoneTail: "0302", site: { tel: true, form: false, address: addr(11, "Example", "campbelltown"), showPhone: true } },
  { name: "Ingleburn Air", slug: "ingleburn-air", trade: "hvac", corridor: "campbelltown", reviews: 48, phoneTail: "0303", site: { tel: false, form: false, pixel: true, address: addr(6, "Sample", "campbelltown"), showPhone: true } },
  { name: "Ambarvale Climate Control", slug: "ambarvale-climate", trade: "hvac", corridor: "campbelltown", reviews: 112, phoneTail: "0304", site: { tel: false, form: true, address: addr(19, "Fictional", "campbelltown"), showPhone: true } },
  { name: "Hills District Solar", slug: "hills-district-solar", trade: "solar", corridor: "hills", reviews: 61, phoneTail: "0401", site: { tel: false, form: true, ads: true, address: addr(25, "Example", "hills"), showPhone: true } },
  { name: "Baulkham Battery", slug: "baulkham-battery", trade: "solar", corridor: "hills", reviews: 33, phoneTail: "0402", site: { tel: true, form: false, gtm: true, address: addr(4, "Testing", "hills"), showPhone: true } },
  { name: "Kellyville Ducted", slug: "kellyville-ducted", trade: "hvac", corridor: "hills", reviews: 29, phoneTail: "0403", site: { tel: false, form: false, address: addr(12, "Demo", "hills"), showPhone: true } },
  { name: "Rouse Hill Cooling", slug: "rouse-hill-cooling", trade: "hvac", corridor: "hills", reviews: 58, phoneTail: "0404", site: { tel: false, form: true, ads: true, pixel: true, address: addr(8, "Sample", "hills"), showPhone: true } },
  { name: "Cherrybrook Air", slug: "cherrybrook-air", trade: "hvac", corridor: "hills", reviews: 16, phoneTail: "0405", site: { tel: true, form: false, address: addr(17, "Example", "hills"), showPhone: true } },
  { name: "St Clair Solar", slug: "st-clair-solar", trade: "solar", corridor: "penrith", reviews: 37, phoneTail: "0106", site: { tel: false, form: true, address: addr(10, "Demo", "penrith"), showPhone: true } },
  { name: "Minto Air Systems", slug: "minto-air", trade: "hvac", corridor: "campbelltown", reviews: 26, phoneTail: "0305", site: { tel: false, form: true, address: addr(23, "Testing", "campbelltown"), showPhone: true } },
  // fit, no postal address on their site: held for the owner
  { name: "Riverstone Solar", slug: "riverstone-solar", trade: "solar", corridor: "blacktown", reviews: 44, phoneTail: "0206", site: { tel: false, form: true, showPhone: true } },
  { name: "Castle Hill Climate", slug: "castle-hill-climate", trade: "hvac", corridor: "hills", reviews: 35, phoneTail: "0406", site: { tel: false, form: false, gtm: true, showPhone: true } },
  // wrong or broken site on the listing
  { name: "Werrington Solar", slug: "werrington-solar", trade: "solar", corridor: "penrith", reviews: 21, phoneTail: "0107", site: { tel: true, form: true, unrelated: true } },
  { name: "Narellan Cooling", slug: "narellan-cooling", trade: "hvac", corridor: "campbelltown", reviews: 30, phoneTail: "0306", site: { tel: false, form: false, down: true } },
  // complete site: little to say (anti-signal)
  { name: "Penrith Complete Solar", slug: "penrith-complete", trade: "solar", corridor: "penrith", reviews: 50, phoneTail: "0108", site: { tel: true, form: true, ads: true, address: addr(1, "Sample", "penrith"), showPhone: true } },
  // disqualified
  { name: "Jim's Air Conditioning (Blacktown)", slug: "jims-air-blacktown", trade: "hvac", corridor: "blacktown", reviews: 80, phoneTail: "0207", site: { tel: false, form: true, showPhone: true } },
  { name: "Tiny Start Solar", slug: "tiny-start-solar", trade: "solar", corridor: "hills", reviews: 6, phoneTail: "0407", site: { tel: false, form: false, showPhone: true } },
  { name: "Facebook Only Air", slug: "fb-only-air", trade: "hvac", corridor: "penrith", reviews: 40, phoneTail: "0109", website: "https://www.facebook.com/fbonlyair.example" },
  { name: "No Site Solar", slug: "no-site-solar", trade: "solar", corridor: "campbelltown", reviews: 33, phoneTail: "0307" },
];

const phoneOf = (tail: string) => `02 5550 ${tail}`;

export function candidates(): (Candidate & { slug: string })[] {
  return ROWS.map((r, i) => ({
    placeId: `FIXTURE_place_${String(i + 1).padStart(2, "0")}_${r.slug}`,
    name: r.name,
    phone: phoneOf(r.phoneTail),
    website: r.website ?? (r.site ? `https://${r.slug}.example/` : undefined),
    address: r.site?.address,
    reviewCount: r.reviews,
    rating: 4.6,
    trade: r.trade,
    corridor: r.corridor,
    slug: r.slug,
  }));
}

/** The address a person would copy by hand from the fixture's contact page (fictional, .example). */
export function fixtureEmail(slug: string): string {
  return `hello@${slug}.example`;
}

function contactHtml(r: Row): string {
  const s = r.site!;
  const email = s.noEmail ? "" : `<p>Email: <a href="mailto:${fixtureEmail(r.slug)}">${fixtureEmail(r.slug)}</a>${s.refusal ? " (No unsolicited marketing or sales emails, please.)" : ""}</p>`;
  return `<!doctype html><html><head><title>Contact | ${r.name.replace(/&/g, "&amp;")}</title></head><body><h1>Contact us</h1><p>Call ${phoneOf(r.phoneTail)}</p>${email}</body></html>`;
}

function siteHtml(r: Row): string {
  const s = r.site!;
  const phone = phoneOf(r.phoneTail);
  if (s.unrelated) return `<!doctype html><html><head><title>Domain for sale</title></head><body><h1>This domain may be for sale</h1><p>Enquire with the registrar.</p></body></html>`;
  const trade = r.trade === "solar" ? "Solar panels and home batteries" : "Ducted air conditioning, heating and cooling";
  const head = [
    `<meta property="og:site_name" content="${r.name.replace(/&/g, "&amp;")}">`,
    `<title>${r.name.replace(/&/g, "&amp;")} | ${trade} in ${SUBURB[r.corridor].suburb}</title>`,
    s.gtm ? `<script async src="https://www.googletagmanager.com/gtm.js?id=GTM-ABC1234"></script>` : "",
    s.ads ? `<script async src="https://www.googletagmanager.com/gtag/js?id=AW-123456789"></script>` : "",
    s.pixel ? `<script>!function(f){f.fbq=function(){};}(window);fbq('init','1');</script>` : "",
  ].join("\n");
  const phoneHtml = s.showPhone === false ? "" : s.tel ? `<a href="tel:0255501${r.phoneTail.slice(1)}">${phone}</a>` : `<span class="phone">Call ${phone}</span>`;
  const form = s.form ? `<form action="/enquire" method="post"><input name="name"><input name="phone"><textarea name="message"></textarea><button>Get a quote</button></form>` : "";
  const foot = s.address ? `<footer><p>${s.address}</p><p>ABN 12 345 678 901</p></footer>` : `<footer><p>Servicing ${SUBURB[r.corridor].suburb} and surrounds</p></footer>`;
  return `<!doctype html><html><head>${head}</head><body><header>${phoneHtml}<nav><a href="/contact">Contact</a></nav></header><main><h1>${trade}</h1><p>Local ${trade.toLowerCase()} installer.</p>${form}</main>${foot}</body></html>`;
}

/** FetchDeps that serve fixture sites and refuse everything else. */
export function fixtureDeps(): FetchDeps {
  const bySlug = new Map(ROWS.filter((r) => r.site).map((r) => [`${r.slug}.example`, r]));
  return {
    resolve: async (host: string) => {
      const h = host.replace(/^www\./, "");
      if (!bySlug.has(h)) throw new Error(`fixture: no such host ${host}`);
      return ["203.0.113.10"];
    },
    fetch: (async (input: string | URL | Request) => {
      const url = new URL(typeof input === "string" ? input : input instanceof URL ? input.href : input.url);
      const r = bySlug.get(url.hostname.replace(/^www\./, ""));
      if (!r || r.site?.down) throw new Error("fixture: connection refused");
      const html = /^\/contact\/?$/.test(url.pathname) ? contactHtml(r) : siteHtml(r);
      return new Response(html, { status: 200, headers: { "content-type": "text/html" } });
    }) as typeof fetch,
  };
}
