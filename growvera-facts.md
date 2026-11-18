# GrowVera facts

Compiled 18 Nov 2026 from the repo (`main` at 38f7b12), the Airtable bases "GrowVera" and "Growvera Clients", Vercel (read-only), and Google Drive. Anything I could not find is marked **UNKNOWN**. I found no separate notes file in Drive or the repo; if you have one, it was not in any of these places.

Rule in force (owner, 16 Nov 2026, `docs/deliverable-check.md`): public copy may claim only what GrowVera delivers today.

---

## 1. Services and prices today

| Offer | Price (AUD) | Status today |
|---|---|---|
| Free AI Visibility Check | A$0 | **Request form only.** Sending it stores a request in Airtable. It does not query an assistant, and no turnaround is promised. A finished check, if one is prepared, is meant to cover 5 customer-style questions, up to 3 engines, each asked once. No engine has passed QA, so none is named publicly. (`lib/tiers.ts`, `lib/plans.ts`, `docs/deliverable-check.md`) |
| Full AI Visibility Audit | A$149 one-off | **Coded but off.** Sold only if `PAID_AUDIT_ENABLED` is exactly `1` or `true`. The default is off: `/buy/audit` redirects to `/audit` and `/api/checkout` returns 503. Whether it is set on Vercel production is **UNKNOWN** (I did not read env values). The pricing page says "not on sale from this website". |
| Founding offer | First 10 full audits free | Stripe code `FIRST10`, which works only while the paid audit is on. Capped at 10 in code. How many have been used: **UNKNOWN**, but the Leads CRM has no records (see 2). |
| Monitor | A$79 / month | **Display only, not sold.** "If a report is prepared": 10 questions, up to 2 engines. |
| Build | A$249 / month | **Display only, not sold.** 25 questions, up to 3 engines, up to 2 locations. |
| Managed | A$790 / month; founding A$590 for the first 3 clients' first 3 months | **Display only, not sold.** By application after a call. |

- None of the monthly plans has a checkout, a Stripe price or a yearly price. Their wording is conditional ("meant to cover"). The content-drafting, GBP posts, listings clean-up and "we implement the fixes" claims were removed on 16 Nov as not delivered today.
- Retired: the 24/7 AI receptionist (A$650/month flat, 3-month minimum), run Jul–Aug 2026. It is archived in Airtable and is not on the site.
- **Cheapest entry offer: the Free AI Visibility Check (A$0).** The cheapest priced item is Monitor at A$79/month, but it is not sold. The only priced item with working checkout code is the A$149 Full Audit, and it is off by default. So I cannot confirm any paid offer a customer can buy today.
- Stated in the code but unmeasured: report turnaround of 2–6 hours (`AUDIT_SLA_HOURS`, marked "TO CONFIRM with owner", deliberately not published).
- Small inconsistency: `lib/tiers.ts` says paid work other than the audit is "by written proposal only and never sold through checkout", while `lib/plans.ts` and `/pricing` list Monitor, Build and Managed prices. Both agree that none is purchasable on the site.

## 2. Client industries and counts

**Confirmed paying or signed clients, current or past: 0.** Nothing in the CRM contradicts this.

| Source | What it holds |
|---|---|
| Airtable "Growvera Clients" › Clients | 2 rows. **Advanced Strata Inspections & Consultancy** (strata / property inspections): status **Lead**, noted "FIRST CLIENT (warm lead)", 24/7 receptionist at A$650/month. Not signed: Signed Date and Go-Live Date are empty. **Growvera (demo, client #0)**: our own demo agents, status Onboarding. It is not a client. |
| Airtable "Growvera Clients" › Pipeline | 0 rows |
| Airtable "GrowVera" › Leads (the AEO CRM the site writes to) | 0 rows, so no free-check requests, audits or payments are recorded |
| Airtable "GrowVera" › Legacy – Pipeline (2026) | 389 prospects from the retired receptionist campaign. None has a Signed Date, Signed Package or Linked Client. Prospects only, not clients. The trades I saw were plumber, electrician, roofer, mobile mechanic, air conditioning and builder; I read only the first 100 of 389, so a full tally is **UNKNOWN**. |

So: 0 clients in any industry. At most one warm lead (strata inspector) from the old offer.

Not checked:
- **Stripe** (its connector needs authorisation). Payments outside the CRM would not show here.
- Other projects in the Vercel team (`fitwithange`, `swy-services`, `pathwaysofhope`, `awadini`, `nobilix` and others). Whether any is GrowVera client work is **UNKNOWN**. I did not count them.

## 3. Client results we can show

**None.**

- `content/proof.ts`: `caseStudies`, `testimonials`, `reviews`, `clientLogos` are all empty, and `counters` is null. The file says not to add sample names, invented counts, ratings or logos. A case study renders only with a consent date, dated before and after answers, and no causal claim.
- No before/after AI answers with dates exist for any client, and no written consent is recorded anywhere (no `consentDate` or `permissionDate`). **Client agreement in writing: none found.**
- Not client results, so do not present them as such:
  - `/how-we-check` worked example: a hand-written made-up business, labelled "Made-up example".
  - `ops/drafts/examples/letter.md`: a template with placeholder plumber names and a placeholder sender.
  - A 30 Jul 2026 findings PDF for Advanced Strata in Drive. It is prospect research on their Google listings, not before/after AI answers, and there is no recorded permission to publish it.

## 4. Platform, host and adding a page or subdomain

- **Platform:** custom Next.js (App Router) site in the GitHub repo `th3kasa/growvera`. It is not WordPress, Wix or Squarespace.
- **Host:** Vercel, project `growvera-site` (framework nextjs, Node 24) in the team "th3kasa's projects". The latest production deployment was READY when I checked.
- **Domains on the project:** `www.growvera.com.au` (canonical), `growvera.com.au` (307 redirect to www), `growvera-site.vercel.app`. Both custom domains are verified.
- **DNS:** the domain's nameservers are `ns1/ns2/ns3.nameserver.net.au`, external to Vercel. Vercel does not host the DNS zone. **Registrar: UNKNOWN.** Vercel shows the domain as added, not bought there. Login for the DNS host: **UNKNOWN** to me.
- **Add a page: yes.** Add `app/<name>/page.tsx`, add the path to `INDEXABLE_ROUTES` in `lib/site.ts` so it is in the sitemap, and open a PR. CI must pass before auto-merge. Page copy is checked by `lib/claims.ts` (banned claims) and the SEO and pricing checks. Anything that implies delivered results will fail those gates.
- **Add a subdomain: yes, in principle.**
  1. Add the subdomain to the Vercel project (or to a separate Vercel project).
  2. Create a CNAME at the `nameserver.net.au` DNS host pointing to the value Vercel gives (currently `cname.vercel-dns.com`).
  3. Vercel issues the certificate.
  Step 2 needs DNS access that I do not have. `lib/site.ts` warns against changing domains or DNS to fix the apex redirect, which is a Vercel setting and is not a reason to avoid a new subdomain.

## 5. Instagram

**No Instagram handle, follower count or account type is recorded anywhere I looked** (repo, Airtable, Drive). `content/proof.ts` `socialLinks` is empty, and no site page links to a social profile. I cannot tell whether an account exists, so I am marking this **UNKNOWN**, not NONE. Confirm with the founder.

Related:
- The acquisition playbook uses the **founder's X account** for posts. The handle is **UNKNOWN**.
- `pipeline/research/channel-strategy.md` lists Instagram/Facebook DM as a hoped-for founder-sent channel. It is not evidence that an account exists.
- Drive files mentioning Instagram concern a third party's site (`@fitwith_ange`). They are not GrowVera's.

## 6. GST

**Not registered for GST.** `lib/site.ts` (`gstRegistered: false`), `public/llms.txt`, `/pricing`, `/terms` and `/disclaimer` all say so. Prices are the total price with no GST added. GrowVera is a sole trader, ABN 50 329 139 726, online only. `docs/deliverable-check.md` (16 Nov 2026) cites ABN Lookup as the source. I did not re-check ABN Lookup live, so re-check before relying on this for an invoice or a legal statement.

---

## Open items for the founder

1. Is `PAID_AUDIT_ENABLED` set on Vercel production?
2. Have any payments or signed clients occurred outside the CRM, for example in Stripe or by email?
3. Is any other project in the Vercel team GrowVera client work, and is there written consent to mention it?
4. Does an Instagram account exist, and if so what are its handle, followers and type (personal, business or creator)? What is the X handle?
5. Who is the domain registrar, and who has the `nameserver.net.au` login?
