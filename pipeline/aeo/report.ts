import type { AuditResult, Fix } from "./types";
import { OFFERS, formatAud } from "../../src/lib/tiers";
import { APPROVAL_LINE, MIN_TERM_LINE, SCOPE_LINE, TRIAL_LINE, TRIAL_NOT_PROMISE_LINE, getPlan, planPriceFrom } from "../../src/lib/plans";
import { scorecardLeak, formatAudWhole, formatInstalls } from "../../src/lib/stakes";
import { describeEnginesUsed } from "../../src/lib/answerEngines";
import { SCORECARD_NAME } from "../../src/lib/freeCheck";
import { competitorReviewMedian, hasAi } from "./score";

/**
 * The client-facing deliverable: one self-contained HTML page (served from
 * Airtable at /report/[id]?k=key). Design standard: ops/sops/delivery-design.md.
 * Every claim on the page links back to a recorded answer. Nothing is invented.
 */

const esc = (s: unknown) =>
  String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c] as string);

const pct = (x: number) => `${Math.round(x * 100)}%`;

function scoreColour(n: number): string {
  return n >= 70 ? "#0A8555" : n >= 40 ? "#B7791F" : "#C0392B";
}

function dial(value: number, label: string): string {
  const r = 52;
  const c = 2 * Math.PI * r;
  const off = c * (1 - Math.max(0, Math.min(100, value)) / 100);
  return `<div class="dial"><svg viewBox="0 0 120 120" width="132" height="132" role="img" aria-label="${esc(label)} ${value} out of 100">
<circle cx="60" cy="60" r="${r}" fill="none" stroke="#E7E9E4" stroke-width="10"/>
<circle cx="60" cy="60" r="${r}" fill="none" stroke="${scoreColour(value)}" stroke-width="10" stroke-linecap="round" stroke-dasharray="${c.toFixed(1)}" stroke-dashoffset="${off.toFixed(1)}" transform="rotate(-90 60 60)"/>
<text x="60" y="66" text-anchor="middle" font-size="30" font-weight="800" fill="#15181A">${value}</text></svg><p>${esc(label)}</p></div>`;
}

/** The pricing tag on a finding: who does it, and where it sits in the plans. */
export function offerTag(offer: Fix["offer"]): string {
  if (offer === "diy") return "DIY";
  if (offer === "enquiry-fix") {
    const plan = getPlan("booked");
    return `In ${plan.name} (${planPriceFrom(plan)})`;
  }
  return "In a monthly plan";
}

/** Reply time for the response test, in hours or days, never minutes. */
export function formatReplyTime(totalMinutes: number): string {
  if (totalMinutes < 60) return "under an hour";
  if (totalMinutes < 24 * 60) {
    const h = Math.floor(totalMinutes / 60);
    const m = Math.round(totalMinutes % 60);
    return m ? `${h} h ${m}` : `${h} h`;
  }
  const d = Math.round((totalMinutes / (24 * 60)) * 10) / 10;
  return `${d} ${d === 1 ? "day" : "days"}`;
}

export interface ReportLinks {
  /** Checkout URL for the full audit (only while PAID_AUDIT_ENABLED is on). */
  upgradeUrl?: string;
  /** The /book page: a free call with the founder. Every free-check report carries it. */
  bookUrl?: string;
}

/** The founder's first name, as on the site's "Talk to …" links (src/lib/site.ts). */
const FOUNDER = "Basem";

export function renderReport(r: AuditResult, links: ReportLinks = {}): string {
  const s = r.subject;
  const date = new Date(r.createdAt).toLocaleDateString("en-AU", { day: "numeric", month: "long", year: "numeric" });
  const okAnswers = r.answers.filter((a) => !a.error);
  const audit = OFFERS.find((o) => o.id === "audit")!;

  const engineRows = Object.entries(r.score.perEngine)
    .map(
      ([engine, v]) =>
        `<tr><td>${esc(engine)}</td><td>${v.answered}</td><td><span class="bar"><i style="width:${Math.round(v.share * 100)}%"></i></span> ${pct(v.share)}</td><td><b style="color:${scoreColour(v.visibility)}">${v.visibility}</b></td></tr>`,
    )
    .join("");

  // Heat map: question × engine → named?
  const engines = r.engines;
  const heat = r.prompts
    .map((p) => {
      const cells = engines
        .map((e) => {
          const xs = okAnswers.filter((a) => a.promptId === p.id && a.engine === e);
          if (!xs.length) return `<td class="h na" title="No answer">–</td>`;
          const hit = xs.filter((a) => a.mentioned).length;
          const cls = hit === 0 ? "h no" : hit === xs.length ? "h yes" : "h some";
          return `<td class="${cls}" title="Named in ${hit} of ${xs.length}">${hit}/${xs.length}</td>`;
        })
        .join("");
      return `<tr><th scope="row">${esc(p.text)}</th>${cells}</tr>`;
    })
    .join("");

  const competitors = r.competitors.length
    ? r.competitors
        .map(
          (c, i) =>
            `<tr><td>${i + 1}</td><td>${esc(c.name)}</td><td>${c.mentions}</td><td>${c.reviews != null ? `${c.reviews} (${c.rating ?? "–"}★)` : "–"}</td></tr>`,
        )
        .join("")
    : `<tr><td colspan="4">AI didn't name specific competitors for these questions.</td></tr>`;

  const yourReviews = r.gbp.found ? `${r.gbp.reviews ?? 0} reviews · ${r.gbp.rating ?? "–"}★` : "No Google profile found";

  const tick = (ok: boolean) => (ok ? `<span class="ok">✓</span>` : `<span class="bad">✗</span>`);
  const crawlers = Object.entries(r.site.aiCrawlers);
  // Section 1: the enquiry path, in the order a customer meets it.
  const enquiryChecks: [string, boolean, string][] = [
    ["Tap-to-call link on the home page", !!r.site.hasTapToCall, ""],
    ["Enquiry form with a phone or email field", !!r.site.hasEnquiryForm, ""],
    ["Quote, enquiry or contact link near the top of the home page", !!r.site.quotePathOnHome, ""],
    ["Website reachable", r.site.reachable, esc(r.site.url ?? s.website ?? "none")],
    ["HTTPS", r.site.https, ""],
    ["Business details in structured data", r.site.hasLocalBusinessSchema, r.site.schemaTypes.slice(0, 5).map(esc).join(", ") || "none found"],
    ["Phone number on the page", r.site.phoneOnPage, ""],
  ];

  // Section 2: the Google profile against nearby businesses in the same search.
  const nearby = r.nearby ?? [];
  const nearbyMedian = competitorReviewMedian(nearby.map((n) => ({ name: n.name, mentions: 0, rating: n.rating, reviews: n.reviews })));
  const googleBody = !r.gbp.found
    ? `<p class="lede">We did not find a Google Business Profile for ${esc(s.business)}, so there is no rating to compare yet.</p>`
    : nearby.length
      ? `<table><thead><tr><th>Business</th><th>Rating</th><th>Google reviews</th></tr></thead><tbody><tr><td><b>${esc(r.gbp.name ?? s.business)}</b> (you)</td><td>${r.gbp.rating ?? "–"}★</td><td>${r.gbp.reviews ?? 0}</td></tr>${nearby.map((n) => `<tr><td>${esc(n.name)}</td><td>${n.rating != null ? `${n.rating}★` : "–"}</td><td>${n.reviews ?? "–"}</td></tr>`).join("")}</tbody></table><p class="lede">The nearby businesses have a median of ${Math.round(nearbyMedian)} Google reviews. You have ${r.gbp.reviews ?? 0}.</p>`
      : `<p class="lede">We did not get a list of nearby installers for this check, so there is no comparison yet.</p>`;

  // Section 3 (bonus): AI-facing checks, shown after the AI answer blocks.
  const aiChecks: [string, boolean, string][] = [
    ["Answers customer questions (FAQ)", r.site.hasFaq, ""],
    ["States trade and suburb clearly", r.site.mentionsTrade && r.site.mentionsSuburb, ""],
    ["AI crawlers allowed", r.site.reachable && crawlers.length > 0 && crawlers.every(([, v]) => v), crawlers.filter(([, v]) => !v).map(([b]) => `blocked: ${esc(b)}`).join(", ")],
    ["llms.txt", r.site.llmsTxt, "optional"],
  ];

  const fixesByHorizon = ([30, 60, 90] as const)
    .map((h) => {
      const xs = r.fixes.filter((f) => f.horizon === h);
      if (!xs.length) return "";
      return `<div class="horizon"><h3>Next ${h} days</h3>${xs
        .map(
          (f) =>
            `<article class="fix p${f.priority}"><header><span class="pri">P${f.priority}</span><h4>${esc(f.title)}</h4><span class="owner">${esc(f.owner)}</span><span class="tag">${esc(offerTag(f.offer))}</span></header><p><b>Why:</b> ${esc(f.why)}</p><p><b>How:</b> ${esc(f.how)}</p></article>`,
        )
        .join("")}</div>`;
    })
    .join("");

  const mini = r.tier === "mini";
  // A no-AI run (no engines were called) carries no AI wording anywhere: no AI section, score, dial, line or promise.
  const noAi = !hasAi(r);
  const req = s.requested;
  const named = okAnswers.filter((a) => a.mentioned).length;
  const aiLine = `<section><p class="lede">AI check (bonus): named in ${named} of ${okAnswers.length} answers to homeowner-style questions.</p></section>`;

  // Requested Scorecard (v2) only: the visitor's own numbers, the rebate re-quote note, the response test.
  let numbersSection = "";
  if (req?.numbers) {
    const leak = scorecardLeak(req.numbers);
    const rows: [string, string][] = [];
    if (leak.costPerJobWon != null) rows.push(["Cost per job won", formatAudWhole(leak.costPerJobWon)]);
    if (leak.unwonLeads != null) rows.push(["Leads that did not become a job, a month", formatInstalls(leak.unwonLeads)]);
    if (leak.unwonSpend != null) rows.push(["Spend on those leads, a month", formatAudWhole(leak.unwonSpend)]);
    if (leak.jobValueAtStake != null) rows.push(["Job value at stake, a month", formatAudWhole(leak.jobValueAtStake)]);
    const rebate = (req.numbers.openBatteryQuotes ?? 0) > 0
      ? `<p class="lede">You told us ${req.numbers.openBatteryQuotes} open battery quotes are due to install after 1 March 2027. Rebate changes announced for 1 March and 1 April 2027 (subject to regulations) apply by installation date, so these may be worth a re-quote message first.</p>`
      : "";
    if (rows.length || rebate) {
      numbersSection = `<section><h2>Your numbers</h2>${rows.length ? `<table><tbody>${rows.map(([k, v]) => `<tr><td>${esc(k)}</td><td><b>${esc(v)}</b></td></tr>`).join("")}</tbody></table><p class="lede">Arithmetic on the numbers you gave us. Not a forecast.</p>` : ""}${rebate}</section>`;
    }
  }
  const test = req?.responseTest;
  const testSection = test
    ? `<section><h2>Response test</h2><p class="lede">${test.minutes != null ? `Response test: reply after ${esc(formatReplyTime(test.minutes))}` : "Response test: booked, result to follow."}</p></section>`
    : "";
  const riskSection = r.gbpRisk?.length
    ? `<section><h2>Business Profile suspension risk</h2><p class="lede">From public data only. Basem checks the rest by hand.</p><table><tbody>${r.gbpRisk.map((x) => `<tr><td><b>${esc(x.flag)}</b></td><td>${esc(x.detail)}</td></tr>`).join("")}</tbody></table></section>`
    : "";

  const answersDetail = r.prompts
    .map((p) => {
      const xs = okAnswers.filter((a) => a.promptId === p.id);
      const body = xs
        .map(
          (a) =>
            `<div class="ans"><p class="meta"><b>${esc(a.engine)}</b> · run ${a.run} · ${a.mentioned ? `<span class="ok">named${a.position ? ` at #${a.position}` : ""}</span>` : `<span class="bad">not named</span>`}${a.recommended.length ? ` · recommended: ${a.recommended.slice(0, 5).map(esc).join(", ")}` : ""}</p><blockquote>${esc(a.text).replace(/\n/g, "<br>")}</blockquote>${a.citations.length ? `<p class="cites">Sources: ${a.citations.slice(0, 6).map((c) => `<a href="${esc(c)}" rel="nofollow noopener" target="_blank">${esc(c.replace(/^https?:\/\//, "").slice(0, 48))}</a>`).join(" · ")}</p>` : ""}</div>`,
        )
        .join("");
      return `<details><summary>${esc(p.text)} <span>${xs.filter((a) => a.mentioned).length}/${xs.length} named</span></summary>${body || "<p>No answers recorded.</p>"}</details>`;
    })
    .join("");

  const cited = r.citedDomains.length
    ? r.citedDomains.map((d) => `<li><b>${esc(d.domain)}</b> <span>cited ${d.count}×</span></li>`).join("")
    : "<li>No sources were cited.</li>";

  const acl = "Our services come with guarantees that cannot be excluded under the Australian Consumer Law. If you have a problem with a service, contact us at help@growvera.com.au.";
  // Free check → the next steps: a call with the founder, the full audit, Managed. Prices from src/lib/tiers.ts.
  const auditPrice = formatAud(audit.price);
  const aiUpsell = `<h2>What this free check cannot show you</h2>
<p>This check asked ${r.prompts.length} questions, once each. AI answers change from one run to the next, so one run is a first look, not a baseline.</p>
<h3>Full AI Visibility Audit · ${auditPrice} one-off</h3>
<p>${esc(audit.desc)} You see who is named instead of you, what the answers get wrong about your business, which sources they cite, and a ranked list of fixes. No GST is added.</p>`;
  const upsell =
    r.tier === "mini"
      ? `<div class="next">${noAi ? `<h2>Next steps</h2>` : aiUpsell}
<h3>Free 10-visit trial</h3>
<p>${TRIAL_LINE} ${TRIAL_NOT_PROMISE_LINE} ${SCOPE_LINE}. ${APPROVAL_LINE}.</p>
<p>${MIN_TERM_LINE}</p>
<p>The easiest next step is a free call with ${FOUNDER}, GrowVera's founder, to go through this report.</p>
<p class="ctas">${links.bookUrl ? `<a class="btn" href="${esc(links.bookUrl)}">Book a free call with ${FOUNDER}</a>` : ""}${links.upgradeUrl && !noAi ? `<a class="btn btn-ghost" href="${esc(links.upgradeUrl)}">Get the full audit · ${auditPrice}</a>` : ""}</p>
<p class="small">${acl}</p></div>`
      : "";

  const aiFull = mini ? "" : `<section id="ai-answers"><h2>AI assistant answers (a bonus)</h2><p class="lede">Whether AI assistants name you when customers ask. This is a bonus: it does not measure your enquiry path or your reviews.</p>
<section class="sub"><h3>By AI assistant</h3><p class="lede">We asked ${r.prompts.length} questions real customers ask${r.answers.some((a) => a.run > 1) ? ", more than once each, " : " "}and recorded every answer. Share is how often you were named; visibility also credits how high you were listed.</p>
<table><thead><tr><th>Assistant</th><th>Answers</th><th>Share of answers</th><th>Visibility</th></tr></thead><tbody>${engineRows || `<tr><td colspan="4">No answers recorded.</td></tr>`}</tbody></table></section>
<section class="sub"><h3>Question by question</h3><p class="lede">Green: you were named every time. Amber: some of the time. Red: never.</p>
<table class="heat"><thead><tr><th>Customer question</th>${engines.map((e) => `<th>${esc(e)}</th>`).join("")}</tr></thead><tbody>${heat}</tbody></table></section>
<section class="sub"><h3>Who AI recommends instead</h3><p class="lede">Every business the assistants named, by how often. Your Google profile: <b>${esc(yourReviews)}</b>.</p>
<table><thead><tr><th>#</th><th>Business</th><th>Times named</th><th>Google reviews</th></tr></thead><tbody>${competitors}</tbody></table></section>
<section class="sub"><h3>Where AI gets its answers</h3><p class="lede">The websites the assistants cited. Being listed (and reviewed) on these sites may help assistants find you. It does not make them name you.</p><ul class="cited">${cited}</ul></section>
<section class="sub"><h3>Website checks for AI</h3><table><tbody>${aiChecks.map(([k, ok, note]) => `<tr><td>${tick(ok)}</td><td>${esc(k)}</td><td>${note}</td></tr>`).join("")}</tbody></table></section></section>`;
  const answersFull = `<section><h2>Every answer we recorded</h2><p class="lede">The raw answers, so you can check our work.</p>${answersDetail}</section>`;

  return `<!DOCTYPE html><html lang="en-AU"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex,nofollow">
<title>${noAi ? SCORECARD_NAME : `AI Visibility ${r.tier === "mini" ? "Check" : "Audit"}`}: ${esc(s.business)} | GrowVera</title>
<style>
:root{--bg:#FAFAF7;--sec:#F1F2EE;--card:#fff;--text:#15181A;--muted:#5A5F5C;--faint:#6C716D;--accent:#0A8555;--soft:rgba(15,169,104,.09);--border:rgba(21,24,26,.1);--deep:#0D2A1B}
*{box-sizing:border-box}body{margin:0;background:var(--bg);color:var(--text);font:16px/1.6 "DM Sans",system-ui,-apple-system,Segoe UI,sans-serif}
.wrap{max-width:1040px;margin:0 auto;padding:0 20px}h1,h2,h3,h4{font-family:Outfit,system-ui,sans-serif;letter-spacing:-.02em;line-height:1.15;margin:0}
.top{background:var(--deep);color:#fff;padding:56px 0 48px}.top .eyebrow{color:#7FD8AE;font-size:12px;letter-spacing:.18em;text-transform:uppercase;font-weight:700}
.top h1{font-size:clamp(30px,5vw,48px);font-weight:900;margin:10px 0 8px}.top p{color:rgba(255,255,255,.78);max-width:46rem;margin:0}
.sim{background:#FFF4D6;color:#7A5200;padding:10px 14px;border-radius:10px;margin-top:16px;font-weight:600}
section{padding:40px 0;border-bottom:1px solid var(--border)}section h2{font-size:28px;font-weight:800;margin-bottom:6px}.lede{color:var(--muted);margin:0 0 22px;max-width:44rem}
.dials{display:flex;flex-wrap:wrap;gap:28px;margin-top:28px}.dial{text-align:center}.dial p{margin:4px 0 0;font-size:13px;color:rgba(255,255,255,.75);font-weight:600}
.dial text{fill:#fff}.top .dial circle:first-child{stroke:rgba(255,255,255,.15)}
.big{display:grid;grid-template-columns:repeat(auto-fit,minmax(200px,1fr));gap:14px}.stat{background:var(--card);border:1px solid var(--border);border-radius:16px;padding:18px}.stat b{display:block;font:900 32px Outfit,sans-serif}.stat span{color:var(--muted);font-size:14px}
.summary{font-size:19px;background:var(--card);border:1px solid var(--border);border-left:4px solid var(--accent);border-radius:12px;padding:18px 20px;margin:0}
table{width:100%;border-collapse:collapse;background:var(--card);border:1px solid var(--border);border-radius:14px;overflow:hidden;font-size:14px}th,td{padding:10px 12px;border-bottom:1px solid var(--border);text-align:left;vertical-align:top}thead th{background:var(--sec);font-size:12px;text-transform:uppercase;letter-spacing:.08em;color:var(--faint)}
.bar{display:inline-block;width:90px;height:8px;background:#E7E9E4;border-radius:9px;vertical-align:middle;margin-right:6px}.bar i{display:block;height:100%;background:var(--accent);border-radius:9px}
.heat th[scope=row]{font-weight:500;max-width:420px}.h{text-align:center;font-weight:700;width:90px}.yes{background:#DDF3E8;color:#0A6B45}.some{background:#FCF1D8;color:#8A5A00}.no{background:#FBE3E0;color:#9B2C20}.na{color:var(--faint)}
.ok{color:var(--accent);font-weight:800}.bad{color:#C0392B;font-weight:800}
section.sub{padding:24px 0 8px;border-bottom:0}section.sub h3{font-size:20px;margin:0 0 8px}
.horizon h3{font-size:18px;margin:22px 0 10px}.fix{background:var(--card);border:1px solid var(--border);border-radius:14px;padding:16px 18px;margin-bottom:10px}.fix header{display:flex;gap:10px;align-items:center;margin-bottom:6px}.fix h4{font-size:17px;flex:1}.fix p{margin:4px 0;color:var(--muted);font-size:15px}
.pri{font:800 12px Outfit,sans-serif;padding:3px 8px;border-radius:99px;background:var(--soft);color:var(--accent)}.p1 .pri{background:#FBE3E0;color:#9B2C20}.tag{font-size:12px;font-weight:700;color:var(--accent);border:1px solid var(--accent);border-radius:99px;padding:2px 8px}.owner{font-size:12px;color:var(--faint);border:1px solid var(--border);border-radius:99px;padding:2px 8px}
details{background:var(--card);border:1px solid var(--border);border-radius:12px;margin-bottom:8px}summary{cursor:pointer;padding:12px 16px;font-weight:600;display:flex;justify-content:space-between;gap:12px}summary span{color:var(--faint);font-weight:500;white-space:nowrap}
.ans{padding:0 16px 14px}.ans .meta{font-size:13px;margin:8px 0 4px;color:var(--muted)}blockquote{margin:0;padding:10px 14px;background:var(--sec);border-radius:10px;font-size:14px;color:#2A2E2C;max-height:260px;overflow:auto}.cites{font-size:12px;color:var(--faint)}.cites a{color:var(--accent)}
ul.cited{list-style:none;padding:0;display:grid;grid-template-columns:repeat(auto-fit,minmax(220px,1fr));gap:8px}ul.cited li{background:var(--card);border:1px solid var(--border);border-radius:10px;padding:10px 12px}ul.cited span{color:var(--faint);font-size:13px}
.next{background:var(--deep);color:#fff;border-radius:22px;padding:32px;margin:40px 0}.next h2{color:#fff}.next p{color:rgba(255,255,255,.8)}.next h3{color:#fff;margin:22px 0 6px}.next .small{font-size:13px}.ctas{display:flex;flex-wrap:wrap;gap:12px}.btn{display:inline-block;background:#fff;color:var(--deep);padding:14px 26px;border-radius:99px;font-weight:800;text-decoration:none;margin-top:10px}.btn:hover{background:#DDF8E8}.btn-ghost{background:transparent;color:#fff;border:1.5px solid #fff}.btn-ghost:hover{background:rgba(255,255,255,.12)}.btn:focus-visible{outline:2px solid #98E3B9;outline-offset:3px}
.foot{color:var(--faint);font-size:13px;padding:28px 0 60px}
@media print{details{break-inside:avoid}details>*{display:block}.btn{display:none}}
</style></head><body>
<div class="top"><div class="wrap">
<div class="eyebrow">${noAi ? SCORECARD_NAME : `AI Visibility ${r.tier === "mini" ? "Check" : "Audit"}`} · ${esc(date)}</div>
<h1>${esc(s.business)}</h1>
<p>${esc(s.trade)} · ${esc(s.suburb)}${s.website ? ` · ${esc(s.website)}` : ""}</p>
${r.simulated ? `<div class="sim">Simulated data: this is a test report generated without live AI engines.</div>` : ""}
<div class="dials">${noAi ? dial(r.score.overall, "Scorecard score") : `${dial(r.score.overall, "AEO score")}${dial(Math.round(r.score.shareOfAnswer * 100), "Share of AI answers %")}${dial(r.score.visibility, "Visibility")}${dial(r.score.technical, "Technical")}`}</div>
</div></div>
<main class="wrap">
<section><h2>The short version</h2><p class="summary">${esc(r.summary)}</p>${test ? "" : `<p class="lede">The Scorecard does not time how fast you reply to enquiries. We ask you about that on the call.</p>`}</section>
<section><h2>Your website's enquiry path</h2><p class="lede">What a customer can do on your site when they are ready to get in touch.</p><table><tbody>${enquiryChecks.map(([k, ok, note]) => `<tr><td>${tick(ok)}</td><td>${esc(k)}</td><td>${note}</td></tr>`).join("")}</tbody></table></section>
<section><h2>Your Google profile against nearby installers</h2><p class="lede">Your rating and review count, next to up to 3 nearby businesses in the same search.</p>${googleBody}</section>
${riskSection}${numbersSection}${testSection}
${aiFull}
<section><h2>Your fix plan</h2><p class="lede">Ranked by impact. P1 first. Each item comes from a gap measured above.</p>${fixesByHorizon || "<p>No material gaps found.</p>"}</section>
${mini ? (noAi ? "" : aiLine) : answersFull}
${upsell}
<p class="foot">${upsell ? "" : `${acl} `}${noAi ? `Method: checked ${esc(date)} from your public website and Google listing data. This report is a dated snapshot of what customers would have seen.` : `Method: answers collected ${esc(date)} with live web search on ${esc(describeEnginesUsed(r.engines))}. AI answers vary between runs and over time; this report is a dated snapshot of what customers would have seen.`} GrowVera · Sydney · ABN 50 329 139 726.</p>
</main></body></html>`;
}
