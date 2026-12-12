# GrowVera legal-risk audit (NSW/Cth)

Nov 18, 2026 · @Basem

Four things must be fixed before GrowVera takes traffic: an apparently unregistered business name, the Terms (wrong party and likely unfair terms), a Privacy Policy that describes a different business, and, before any clinic client, AHPRA/TGA/health-privacy exposure. Everything else is medium or low and cheap to fix. Not legal advice: get a lawyer for the Terms and any health-practitioner work.

## How I checked

The site was fetched on 18 Nov 2026, 19:46–19:49 AEDT. The scope is growvera.com.au as it is live today, plus the planned A$37 kit, the Instagram comment-to-DM flow, Meta ads, email delivery and the clinic vertical from BUILD\_BRIEF.md v1.0. As a sole trader, every liability below is yours personally.

- **Verified on the live site:** `/`, `/audit`, `/privacy`, `/terms`, `/admin` (login page), robots.txt, sitemap.xml, the check-form JavaScript (its `/api/lead` call and success message), the global CSS (contrast, focus states, fonts), response headers, and whether any third-party scripts load. Also the ABN on the ABR.
- **Not verified:** what `/api/lead` actually does, Airtable, Stripe, the email sender, the repo, `src/lib/claims.ts`, the Vercel plan, and ASIC's business-name register. I did not submit the form, because that writes data. Findings that rest on these are marked **\[inferred\]** or **\[user-supplied\]**.

## Critical

### C1. The free check's delivery claims may be false (ACL s18, s29(1)(b) and (g), s34)

**Update, 18 Nov:** you've confirmed the check is fully automated, so this drops from critical to medium. The "15 minutes" claim is fine if it holds. Three things remain: queries must go through the official APIs (not the consumer apps), the copy should say so accurately, and the assistants named must be the same everywhere. Also keep an eye on failure cases, because the success message says "we're asking now" even if a later step fails.

Verified copy on the live site:

- Home hero: "Free, in about 15 minutes."
- FAQ: "GrowVera is run by AI agents… which is how your check arrives in minutes."
- Step 02: the assistants "get the questions your customers ask, with live web search on."
- `/audit` lists "5 real customer questions", "Google Business Profile and website snapshot" and "Your top 3 fixes". Its meta description says "results by email in about 15 minutes".
- The message shown after submitting: "We're asking the AI assistants now. Your free report will land in your inbox, usually within 15 minutes."

Your brief (rule 8) says the founder asks the questions by hand. You said in another thread **\[user-supplied\]** that the form only stores an Airtable row. The form JS does check a `queued` flag, so some automation may exist. I could not see it.

Free is no defence, because lead generation is "in trade or commerce". Telling someone the assistants are being queried "now" when nothing is running is a false representation about a service. The ACL maximum for an individual is A$2.5m per contravention. Realistic exposure is a complaint or an ACCC letter, and the copy is easy to screenshot.

**Fix:** make the copy match what happens today, for example "A person runs your check and emails results within 2 business days". Alternatively, ship the API automation first. Also name the same assistants everywhere. The footer says ChatGPT, Grok, Perplexity and Gemini; the check says ChatGPT, Grok and Perplexity; the brief says ChatGPT, Gemini and Perplexity.

### C2. The business name is probably not registered (Business Names Registration Act 2011 s18)

Verified on the ABR, 18 Nov 2026: ABN 50 329 139 726 belongs to an individual/sole trader, active from 17 Aug 2026, not registered for GST, NSW 2170. **No business name is listed.** The site footer says "GrowVera is a trading name."

Trading under a name other than your own without registering it with ASIC is a strict-liability offence. It also leaves the name free for someone else to register.

**Fix:** search ASIC Connect for "GrowVera", because the ABR can lag. If it isn't registered, register it against this ABN (about A$45 a year; check ASIC's current fee). Separately, search IP Australia and consider a trade mark in classes 35 and 42. I did not run a trade mark search. A registered business name gives you no brand rights.

### C3. Health-practitioner clients in the planned clinic vertical (National Law s133, Therapeutic Goods Act s42DL, Privacy Act)

**\[inferred from the brief\]** Target buyers include skin and cosmetic, dental and physio clinics. The Managed offer writes service-and-suburb pages, runs review requests and maintains Google Business Profiles.

- **Testimonials:** advertising a regulated health service may not use testimonials. Patients leaving Google reviews is fine. Quoting or embedding those reviews on the clinic's site or GBP posts is advertising, and so a breach. AHPRA's 2025 cosmetic-procedure guidelines are stricter again.
- **Prescription-only medicines:** injectables such as botulinum toxin cannot be advertised to the public. A page you write saying "anti-wrinkle injections in Bondi" is the textbook breach. Liability reaches whoever causes the ad to be published, which includes you, not only the clinic.
- **Health information:** patient lists are sensitive health information. Clinics are covered by the Privacy Act at any turnover. Taking those lists contradicts your own policy ("We do not collect sensitive information").

**Fix:** until a lawyer has reviewed a clinic addendum, exclude registered practitioners and prescription-medicine services from Managed. The alternative: the client approves every published word in writing, testimonials and injectable terms go into `banned-claims.md`, and the client sends review requests from its own system using your templates, so you never hold patient data.

**Update, 18 Nov:** you've confirmed clinics from day one, so C3 is a launch blocker, not a later risk. Minimum before the first clinic signs:

1. A clinic addendum to the Managed agreement, reviewed by a health-advertising lawyer. It should say the clinic approves all published content in writing and remains the advertiser under the National Law.
2. Add to `banned-claims.md`: testimonials and review quotes on clinic sites or GBP posts, prescription-medicine names and euphemisms ("anti-wrinkle", "Botox", "filler"), before-and-after framing, and outcome or safety claims.
3. No patient data reaches GrowVera. The clinic sends review requests from its own practice software, using your templates. If that's impossible, sign a data-processing agreement, take first name plus one contact field only, and update the Privacy Policy to stop saying you never hold sensitive information.
4. Check each clinic's practitioners on the Ahpra register, and its services against TGA rules, at onboarding.
5. Get PI insurance that doesn't exclude health-sector clients. Some policies do.

Start with non-injectable services (for example dental hygiene, physio, skin treatments without prescription medicines), where the rules are lighter.

## High

### H1. Terms of Service: unfair contract terms, wrong party, ACL drafting

Your clients are small businesses signing a standard-form contract. Since 9 Nov 2023, proposing or relying on an unfair term carries ACL penalties. Services under A$100,000 also make clients "consumers" (ACL s3), so the consumer guarantees (due care and skill, fitness for purpose, reasonable time) apply and cannot be excluded.

| Clause | Problem | Fix |
| --- | --- | --- |
| 1 Parties | "GrowVera (ABN…), a business registered in New South Wales". GrowVera is not a legal person, and ABNs are federal. | "Basem Morkos trading as GrowVera (ABN 50 329 139 726)" |
| 1 Acceptance | "By requesting a free AI Visibility Check… you agree". There is no link or checkbox at the form, so this is browsewrap and likely unenforceable. | A line under the button linking Terms and Privacy. A checkbox at paid checkout. |
| 2 "Current offerings" | Lists the paid audit and Fix Sprint, which are not on sale. | List only what is sold today, or add "when available". |
| 10 Liability cap | One-sided. 10(b) excludes consequential loss even for the consumer guarantees. | Make it mutual. Rely expressly on s64A (resupply, or the cost of resupply, where fair and reasonable). |
| 11 Indemnity | Broad and one-way, including "your own marketing claims". A grey-list example. | Limit it to client breach, client data and client-instructed content. Make it reciprocal for your IP and data breaches. |
| 14 Amendments | Unilateral variation, with "continued use = acceptance". A grey-list example. | New terms apply to new purchases only, or the client may cancel for a pro-rata refund. |
| 16(a) Entire agreement | Tries to exclude prior representations. It can't exclude s18 liability. | Add "nothing excludes liability for misleading conduct". |
| 9(b)(iii) "Reputational harm" termination | Vague. | Define it objectively, or delete it. |
| 4 Refund and guarantee | The audit refund and Fix Sprint guarantee are likely warranties against defects. Reg 90 then requires mandatory text plus your name, address and contact details. | Add the prescribed wording and your details. Have a lawyer confirm reg 90 applies. |
| Missing | Age and capacity, business-use only, client approval before publishing, data-processing terms, AHPRA/TGA allocation. | Add them. |

Prescribed services wording, to verify against reg 90 before use: *"Our services come with guarantees that cannot be excluded under the Australian Consumer Law. For major failures with the service, you are entitled: to cancel your service contract with us; and to a refund for the unused portion, or to compensation for its reduced value. You are also entitled to be compensated for any other reasonably foreseeable loss or damage. If the failure does not amount to a major failure you are entitled to have problems with the service rectified in a reasonable time and, if this is not done, to cancel your contract and obtain a refund for the unused portion of the contract."*

The Fix Sprint guarantee ("at least double" your share, or 20% of answers from a 0% start) is lawful if honoured, but AI answers are volatile, so price in refunds. It also conflicts with your brief's "no outcome promises" rule. Decide which wins before switching the Fix Sprint on.

### H2. Privacy Policy: inaccurate, over-promising, no collection notice

Under A$3m turnover you are probably exempt from the APPs (s6D). The exemption is still in force as of Nov 2026, with no bill to remove it. You lose it if you provide a health service or trade in personal information. Your policy, however, says "GrowVera is bound by the Australian Privacy Principles". That promise is enforceable as a representation under ACL s18 even where the APPs aren't. Either opt in properly (s6EA) or keep the promise in plain terms. In both cases the policy must be true.

Verified inaccuracies:

- **§2(a)** says you collect name and phone. The form has neither field.
- **§3(d) and §11(b)** describe website analytics. No analytics or tracking script loads, which is good, but the policy shouldn't describe one.
- **§2(b) and §4(c)** say you research businesses from Google Maps listings and contact them. This publicly announces cold outreach. Scraping Maps breaches Google's terms, and cold email carries Spam Act risk (H3). It also conflicts with your brief's rule that the 389 legacy prospects are never emailed.
- **§2(c), §5 and §9(c)** describe Fix Sprints and review campaigns that aren't offered. They also contradict "no sensitive information" once clinics are involved.
- **§8(b)** refers to "staff and contractors". You are one person.
- **§12** says "AI Audit form". The form is the Free AI Visibility Check.
- **§13** says "continued use constitutes acceptance". A privacy policy is a notice, not a contract, so delete this.
- **§6** gives overseas disclosure only as "including the United States". Name each country by provider.

Missing: a one-line collection notice under the form button, how to unsubscribe, and how deletion works across Airtable and backups. From 10 Dec 2026, APP entities must disclose automated decisions that significantly affect individuals. That is probably not triggered here, but add a sentence if you opt in. The statutory privacy tort (in force since 10 Jun 2025) applies to everyone, which is one more reason not to keep scraped prospect data.

### H3. Spam Act 2003: cold outreach, sequences and Instagram DMs

Every commercial electronic message, **including Instagram DMs**, needs consent, sender identification and an unsubscribe that is honoured within 5 business days.

- **Cold email** relies on "conspicuous publication" inferred consent. That only works if the message relates directly to the recipient's business role and no "no spam" notice appears near the address. The ACMA reads it narrowly and has been active in 2026 (SpinTel paid A$653k in Nov 2026). **Recommendation:** don't cold email, archive or delete the 389 legacy prospects, and remove the outreach text from the policy.
- **Free-check follow-ups:** the report itself is fine. Sales follow-ups need an unticked opt-in box.
- **The IG DM reminder at 23 hours** is a commercial message, so it needs sender identification and "Reply STOP to stop messages".
- **The kit buyer sequence** is covered by inferred consent from the purchase for related content. Every email still needs an unsubscribe link and sender details.

## Medium and low

### Medium

- **M1. Outcome and absolute claims (ACL s18; s4 requires reasonable grounds for future claims).**
  - The footer "then get you recommended" is an outcome promise. It contradicts Terms 5(b) and the brief's rule 2. Use "then work to improve your chances".
  - "AI gives three names… that customer never sees you" is absolute and unsourced. Soften it or cite a dated source.
  - The planned kit title "Get Recommended by AI" has the same problem.
  - The footer disclaimer "Results may vary" renders at 1.59:1 contrast, so it is effectively invisible, and no disclaimer can fix a headline anyway.
  - The 404 page says "free AI audit". Keep "check" for the free product and "audit" for the paid one.
- **M2. Platform terms.**
  - Vercel Hobby is for non-commercial use only. **\[user-supplied\]** The brief says the site runs on Hobby, so upgrade to Pro before launch, not "before first sale". The risk is suspension.
  - Automating the consumer apps of ChatGPT, Gemini, Grok or Perplexity breaches their terms. Use the APIs, and describe the method accurately.
  - Scraping Google Maps breaches the Maps Platform terms.
  - Add "Not affiliated with OpenAI, Google, xAI or Perplexity", and don't use their logos.
- **M3. Data security.**
  - `/admin` is a public, password-only login with `index, follow` meta, and robots.txt advertises the path. I didn't verify rate limiting, 2FA or how auth is enforced. If it relies on Next.js middleware on a version hit by CVE-2025-29927 (fixed in 15.2.3), that's a bypass. Put it behind Vercel Deployment Protection, or add rate limiting and 2FA.
  - Verified good: HSTS, X-Frame-Options DENY, nosniff, referrer and permissions policies, and a form honeypot. There is no CSP (minor).
  - Use a scoped Airtable token.
- **M4. Managed client contract.** Don't sell Managed on the website Terms alone. Have a signed agreement covering scope, approval before publishing, the client owning all logins, a data-processing schedule, AHPRA/TGA responsibility, IP on payment, term and cancellation, and fee changes on notice. Get a lawyer to review it once.
- **M5. Structure and insurance.** A sole trader carries unlimited personal liability. Get professional indemnity cover before the first Managed client. Consider a Pty Ltd once revenue justifies it (roughly A$600–1,000 to set up plus ASIC annual fees). If you do, every entity detail on the site and in Stripe changes.
- **M6. Reviews.** Ask every customer in the cohort (no review gating), offer no incentives, and never write or edit reviews. The ACCC treats selective solicitation as potentially misleading, and Google bans it.

### Low

- **L1. Accessibility (DDA 1992; WCAG 2.2 AA is the benchmark).** Verified good: `lang="en-AU"`, a skip link, labelled inputs, focus-visible outlines, `role="alert"` errors and reduced-motion support. Verified failures on the dark footer: ABN line 2.09:1, disclaimer 1.59:1, column headings 2.53:1, Privacy and Terms links 4.01:1 (all need 4.5:1). Input borders are 1.39:1 (WCAG 1.4.11 needs 3:1).
- **L2. GST.** Not registered, confirmed on the ABR. Register within 21 days of turnover reaching, or being projected to reach, A$75k, and from then show GST-inclusive prices (ACL s48). Until then, never issue a "tax invoice".
- **L3. Business details.** Add your legal name ("Basem Morkos t/a GrowVera") to the Terms and footer. The reg 90 text needs contact details.
- **L4. Fonts and icons.** Verified fine: Outfit and DM Sans are Google Fonts under SIL OFL, self-hosted. The "cabinet" and "satoshi" CSS variables map to those fonts, so no Fontshare licence is involved. Icons are Phosphor (MIT).
- **L5. Cookies.** No third-party scripts or trackers load, so no banner is needed today. Once a Meta Pixel or CAPI goes live, update the policy in the same PR and add a simple consent banner. Hashed emails sent to Meta are personal information disclosed overseas.
- **L6.** Add "18+ and acting for a business" to the Terms.
- **L7.** Write down the deletion procedure: Airtable, email, Stripe, backups.
- **L8.** Set `/admin` to noindex.

## Your 20-item checklist

Eight items pass, three fail and nine are partial or unverified.

| # | Item | Result | Note |
| --- | --- | --- | --- |
| 1 | Fake reviews | Pass | No reviews, testimonials, logos or client counts on the site |
| 2 | Hidden fees | Pass | Nothing is sold yet. The kit plan shows "A$37 one-time, no GST". |
| 3 | Unprovable claims | Fail | C1, M1 |
| 4 | Sneaky design | Pass | No timers or pre-ticks. Keep the order bump unticked. UTP law applies from 1 Jul 2027. |
| 5 | Privacy policy | Partial | Exists but inaccurate (H2) |
| 6 | Terms of service | Partial | Exists, needs rework (H1) |
| 7 | Refund policy | Partial | Only inside the Terms. The kit page needs one, plus reg 90 text. |
| 8 | Cookie policy | Partial | Describes analytics you don't run (H2, L5) |
| 9 | Cookie banner | Pass | Not needed today. Revisit with the Meta Pixel. |
| 10 | Consent boxes | Fail | No notice or link at the form, no marketing opt-in |
| 11 | Minimal data | Pass | Five fields. The policy overstates what is collected. |
| 12 | Plugin check | Unverified | No third-party scripts. Check Next.js version and CVEs (M3). |
| 13 | Alt text | Pass | No content images. The OG image has alt text. |
| 14 | Colour contrast | Fail | Footer and input borders (L1) |
| 15 | Keyboard nav | Pass | Skip link, focus-visible, accessible mobile menu. Not tested with a screen reader. |
| 16 | Business details | Partial | ABN shown. Legal name missing, business name unregistered (C2). |
| 17 | Kids' age consent | Partial | Add an 18+ line (L6) |
| 18 | Unsubscribe link | Unverified | No emails seen. Required everywhere (H3). |
| 19 | Licensed fonts | Pass | OFL fonts, MIT icons (L4) |
| 20 | Data deletion | Partial | Promised, but no procedure (L7) |

## Planned additions

| Addition | Main risks | Do this |
| --- | --- | --- |
| A$37 kit + A$17 bump | Consumer guarantees apply, so no "no refunds". The title is an outcome claim. Statistics need source and date. The bump must be opt-in. Copyright in quoted studies. Licence scope. | Show the 30-day refund on the page. Bump unticked. A licence line ("for your own business; no resale"). Cite the Insites study with its date and "correlation, not cause". |
| Free self-test + email capture | Spam Act consent for later marketing. A collection notice. | An unticked marketing box, a privacy link, a stored consent timestamp. |
| IG comment-to-DM (ManyChat) | Meta rules: one private reply per comment, the 24-hour window, no Human Agent tag for bots. The Spam Act covers DMs. AI voice needs Meta's "AI info" label, and must never pose as a customer. | An opt-out line on the 23-hour reminder. Blur other businesses' names (planned), which also lowers defamation risk. |
| Meta ads | The ACL applies to ad copy. Meta's personal-attributes policy. Pixel/CAPI personal-information disclosure to the US. | Run ads through the claims gate. Update the privacy policy before the pixel goes live. Add a simple consent banner. |
| Email delivery | Sender identification and unsubscribe. Download links must not expose other buyers' files. | Keep transactional and marketing emails separate. One-click unsubscribe in sequences. |
| Paid A$149 audit / Fix Sprint | Reg 90 warranty text. Guarantee mechanics. Terms 2(b) promises "competitor benchmarking, cited-source analysis, technical and reputation checks". | Reconcile the Terms with the Phase 2 report sections before switching on. |
| Clinic vertical | See C3. | A lawyer-reviewed addendum, or exclude practitioners for now. |

## Checks for Claude Code

These are the items I couldn't verify from the live site. Hand this list to Claude Code in the `th3kasa/growvera` repo with read access to Vercel, Airtable and Stripe (test mode). Each check is read-only and ends with a pass/fail report; nothing gets changed without your approval.

- [ ] **Free-check pipeline (C1).** Trace `/api/lead` end to end. Report which assistants are queried, whether through official APIs or consumer apps, the real median and worst-case delivery time, and what the user sees when a step fails after the "We're asking now" message. Pass = the copy matches what the code does.
- [ ] **Assistant names (C1, M1).** Grep all public copy, metadata and OG images for ChatGPT, Grok, Perplexity and Gemini. Pass = one list, and it matches the pipeline.
- [ ] **Claims gate (M1).** Run `src/lib/claims.ts` and `docs/deliverable-check.md` against "get you recommended", "never sees you" and "three names". Pass = the gate flags them. If it doesn't, propose rules to add.
- [ ] **Audit scope (H1).** Compare `src/lib/tiers.ts` and the Terms clause 2(b) list with what the audit report actually contains. Pass = no promised item is missing.
- [ ] **Admin security (M3).** Report the Next.js version and whether it is patched for CVE-2025-29927 (15.2.3 or later). Report how `/admin` auth is enforced (middleware or server), plus rate limiting, 2FA and session expiry. Run `npm audit`. Pass = no high or critical issues and auth enforced server-side.
- [ ] **Data collected vs the Privacy Policy (H2).** List every field written to Airtable, Supabase or logs per form submission, including IP and user-agent. Check `package.json` for analytics packages (`@vercel/analytics`, `@vercel/speed-insights` or others). Pass = the policy describes exactly this.
- [ ] **Airtable access (M3).** Confirm the token is a scoped personal access token limited to one base with minimum scopes, and is stored only in Vercel env vars. Pass = no personal API key, and no secret in git (run gitleaks or similar).
- [ ] **Email (H3, item 18).** Identify the sender (Zoho or Resend) and every email the system sends. For each, report sender identification, unsubscribe link, and SPF/DKIM/DMARC status. Pass = every commercial email has a working unsubscribe.
- [ ] **Legacy prospects (H3).** Find where the 389 trade prospects are stored and confirm no code path or automation can email them. Pass = isolated, or deleted on your approval.
- [ ] **Stripe and paid flags.** Confirm `PAID_AUDIT_ENABLED` and `KIT_ENABLED` are off in production, that `/buy/*` refuses purchases, which Stripe products are live, the statement descriptor, and whether checkout shows Terms. Pass = nothing purchasable today.
- [ ] **Vercel plan (M2).** Report whether the project runs on Hobby or Pro. Pass = Pro before launch.
- [ ] **Deletion (L7).** Walk through deleting one test lead from Airtable, email, Stripe and Vercel logs. Write the procedure into `docs/`. Pass = completable within 30 days.
- [ ] **Accessibility (L1, item 15).** Run axe-core via Playwright on `/`, `/audit`, `/privacy` and `/terms` at desktop and phone widths, after the contrast fixes. Pass = zero serious or critical violations.
- [ ] **Dependency licences (item 12).** Run a licence checker on production dependencies. Pass = no GPL/AGPL or unknown licences.

**Partial items: draft the fix as one draft PR, with no merge or deploy.** These need changes, not just checks, so Claude Code should draft them for you to review.

- [ ] **Privacy Policy (item 5, H2).** Rewrite it to match the field inventory from the data check. Remove the analytics, phone, name, Google Maps outreach, "staff and contractors" and "continued use" lines. Name the overseas countries per provider, add unsubscribe and deletion steps, and add a clinic-data section that matches C3. Pass = every statement traces to code or config.
- [ ] **Collection notice and consent (items 5 and 10).** Add a line under the check-form button linking Terms and Privacy, plus an unticked marketing opt-in that is stored with a timestamp.
- [ ] **Terms (item 6, H1).** Redraft per the H1 table: the party "Basem Morkos t/a GrowVera", acceptance, current offerings only, mutual liability cap with s64A, a narrowed reciprocal indemnity, variation for new purchases only, the misleading-conduct carve-out, the reg 90 text with contact details, 18+ and business use, and client approval before publishing. Mark it "draft for lawyer review".
- [ ] **Refund policy (item 7).** A short standalone refund section or page linked from the footer and the planned kit page: 30-day kit refund, audit refund, how to claim, and the reg 90 wording. Pass = no "no refunds" anywhere.
- [ ] **Cookie section (item 8, L5).** State that no tracking cookies or analytics run today. Add a feature-flagged consent banner and policy text that switch on with the Meta Pixel env var.
- [ ] **Business details (item 16, L3).** Add "Basem Morkos t/a GrowVera" to the footer and Terms. Keep the "trading name" wording only once ASIC registration is confirmed. Contrast fixes per L1 go in the same PR.
- [ ] **Age line (item 17, L6).** "You must be 18+ and acting for a business" in the Terms and under the check form.
- [ ] **Data deletion (item 20, L7).** Add `docs/data-deletion.md` from the deletion walkthrough, and link the steps from the Privacy Policy.

**Failed items: fix in the same draft PR.**

- [ ] **Unprovable claims (item 3, C1, M1).**
  - Replace the footer "then get you recommended" with "then work to improve your chances".
  - Soften or source "AI gives three names… that customer never sees you".
  - Change the 404 page's "Get a free AI audit" to "Get your free AI check".
  - Use one assistant list everywhere, matching the pipeline check.
  - Make the "15 minutes" wording match the measured delivery time.
  - Add "Not affiliated with OpenAI, Google, xAI or Perplexity" to the footer.
  - Pass = the claims gate passes untouched, and every claim traces to code or a dated source.
- [ ] **Consent boxes (item 10, H3).** Covered by the form task above. Also add sender identification and "Reply STOP" to every automated follow-up email and to the planned DM reminder templates (`docs/manychat-flow.md`).
- [ ] **Colour contrast (item 14, L1).**
  - Footer text needs at least 4.5:1 on `#050506`: the ABN/copyright line, the disclaimer, the Navigate/Legal headings and the footer links. For example, use `--color-on-dark-text-muted` (#a2a2a0, 7.97:1).
  - Input borders need at least 3:1 against the field background.
  - Placeholders need at least 4.5:1.
  - Pass = axe-core shows zero contrast violations.
- [ ] **Admin indexing (L8).** Set `/admin` to `noindex, nofollow`.

Not for Claude Code: the ASIC business-name registration (C2) and anything that changes live settings.

The Terms, Privacy Policy and refund wording remain drafts until a lawyer has reviewed them.

These stay with you, not Claude Code: the ASIC business-name check and registration, the IP Australia trade mark search, PI insurance, and the lawyer review of the Terms and the clinic addendum.

## Fix order

About one focused day of work, plus a lawyer for two items.

1. **Today, under an hour:** fix the C1 copy (hero, FAQ, `/audit`, the success message, meta descriptions) and use one assistant list everywhere. Change the footer "get you recommended". Add a Terms and Privacy line under the form button.
2. **Today:** check ASIC Connect and register "GrowVera" if needed. Run an IP Australia trade mark search.
3. **This week:** rewrite the Privacy Policy to match reality (H2). Remove the outreach text and archive or delete the legacy prospect list.
4. **This week:** redraft the Terms (party, acceptance, offerings, indemnity, variation, entire agreement, reg 90 text). Then have a lawyer review them once. A fixed-fee review typically runs a few hundred to about A$1.5k; that's my estimate, not a quote.
5. **Before the kit or DM flow goes live:** opt-outs in every commercial message, an unticked marketing box, and the pixel disclosure.
6. **Before any Managed client:** a signed service agreement, PI insurance, and a decision on the clinic vertical.
7. **Housekeeping:** contrast fixes, `/admin` hardening and noindex, the Vercel Pro upgrade, an 18+ line, a written deletion procedure.

## Sources

**Live site**, fetched 18 Nov 2026 between 19:46 and 19:49 AEDT: [home](https://www.growvera.com.au/), [/audit](https://www.growvera.com.au/audit), [/privacy](https://www.growvera.com.au/privacy) (dated June 2026), [/terms](https://www.growvera.com.au/terms) (dated June 2026), /admin, robots.txt, sitemap.xml, the form JS chunk and the global CSS. Contrast ratios were computed from the CSS colour tokens.

**Opened and read, 18 Nov 2026:**

- [ABN Lookup, ABN 50 329 139 726](https://abr.business.gov.au/ABN/View/50329139726)
- [McCullough Robertson, unfair trading practices from 1 July 2027](https://mccullough.com.au/2026/07/03/unfair-trading-practices-laws-australia-2027/) (3 Jul 2026, updated 24 Sep 2026)
- [Allens, Australia's new unfair trading practices regime](https://www.allens.com.au/insights-news/insights/2026/07/australias-new-unfair-trading-practices-regime-what-businesses-need-to-know/) (13 Jul 2026)
- [CoterieLabs, small-business privacy exemption not removed](https://coterielabs.com.au/field-notes/privacy-act-small-business-exemption-not-removed-2026) (29 Sep 2026, updated 11 Nov 2026; secondary source)
- GrowVera BUILD\_BRIEF.md v1.0 (18 Nov 2026), from the project files

**Seen in search results only, not opened:**

- [ACMA, SpinTel pays $653K penalty](https://www.acma.gov.au/articles/2026-11/spintel-pays-653k-penalty-spamming-former-customers) (Nov 2026)
- [Ahpra, Summary of advertising obligations](https://www.ahpra.gov.au/Publications/Advertising-resources/Legislation-guidelines/Summary-of-advertising-obligations.aspx)
- [Clayton Utz, 2025 Ahpra cosmetic procedure guidelines](https://www.claytonutz.com/insights/2025/june/navigating-the-2025-ahpra-guidelines-on-cosmetic-procedures-heres-what-you-need-to-know) (Jun 2025)
- [TGA, Advertising cosmetic injection services](https://tga.gov.au/sites/default/files/2024-04/advertising-cosmetic-injection-services-webinar-presentation-slides.pdf) (Apr 2024)
- [ASIC, Register a business name](https://asic.gov.au/for-business-and-companies/business-names/register-a-business-name)

**From my own knowledge, not re-fetched today, so check section numbers before relying on them:** ACL (CCA 2010 Sch 2) ss 3, 4, 18, 29, 34, 48, 60–64A and Part 2-3; CC Regulations reg 90; Privacy Act 1988 ss 6D and 6EA, APPs 5, 8 and 11, the Sch 2 tort, ADM transparency from 10 Dec 2026; Spam Act 2003 ss 16–18 and Sch 2; Business Names Registration Act 2011 s18; National Law s133; Therapeutic Goods Act s42DL; DDA 1992; WCAG 2.2; Vercel fair-use terms; CVE-2025-29927.
