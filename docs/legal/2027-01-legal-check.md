# Legal-check pack (lawyer review deferred until 7 monthly clients)

> **Status (owner decision, Basem, 13 Dec 2026): deferred.** The lawyer review, including sign-off on the privacy page's host lines, is deferred until GrowVera has **7 monthly clients**. At that point Basem books a lawyer for a full review and brings this pack. Until then, nothing in this pack has been reviewed by a lawyer, and GrowVera proceeds at the owner's risk. Keep the questions below up to date as the system changes, so the pack is ready when the trigger is met.

> **Not legal advice.** This pack was prepared by GrowVera's software and its owner from the published law and regulator material listed in `docs/growth/law-check.md` and `docs/research/2026-12-ws3-*.md`. It sets out what GrowVera does and the exact wording it uses, so a lawyer can say whether it is right. Nothing in it should be relied on as advice.

**Business:** GrowVera, a trading name of a sole trader (ABN 50 329 139 726), Sydney NSW. Sells website enquiry fixes and monthly marketing support to solar, battery and HVAC installers (business customers only). Turnover well under A$3m.

**What launches on 12 Jan 2027:** cold B2B email to installers (about 50 a week at first, up to about 310 a week from March), addresses collected automatically from each installer's own website; monthly plans with a 3-month minimum; a free "Scorecard" with an optional, consented reply-speed test. No phone calls of any kind.

**How to use this pack:** one page per question. Each has the current wording (quoted from the live code, with file and line), the question, and what we would change if the answer is no. Questions are in priority order; if time is short, cover Q1 to Q5 first.

**Wording checked on:** 12 Dec 2026. Line numbers move; re-check every quote against `main` before the review. The privacy page has changed since (e.g. the Vercel host line removed and Cloudflare Web Analytics disclosed, 13 Dec 2026), so Q6's quotes need refreshing then.

---

## Q1. Inferred consent: do the collector's rules meet Spam Act Sch 2 cl 4?

**What we do.** Software reads only the installer's own website (home page plus up to 3 contact, enquiry, quote or about pages on the same host, `pipeline/leadgen/collect.ts:26` `MAX_PAGES = 4`). It accepts:

1. a role address on the site's own domain (`collect.ts:29`): `info, enquiries, inquiries, enquiry, sales, hello, contact, quotes, office, admin, service, bookings`; or
2. if there is no role address, the **only** address the site publishes, on its own domain **or a free-mail domain** (`collect.ts:126-127`, "only address published on the site (free-mail)").

It skips the business if any page read has a "no unsolicited messages"-type statement (`pipeline/leadgen/signals.ts`), and keeps an evidence record per address (URL, time, ~200-character extract, sha256 of each page, rule met, refusal-scan result) before the address can be used (`docs/growth/law-check.md` rows 3-7).

The email is only about the installer's own website enquiry path, and says where and when the address was found: *"I found this address on your website's contact page on <date>."* (`ops/drafts/README.md:134`).

**Privacy Policy wording** (`src/app/privacy/page.tsx:59`):

> Either a person copies it from your website, or our software finds it on your own website: the software reads only your site (your home page and up to three of your contact, enquiry, quote or about pages on the same site), takes only an address published there for contacting the business, and skips your business if any page it reads says you don't want unsolicited messages, or if anything about the address is unclear.

**Questions for the lawyer.**
- (a) Is a role address on an installer's own site "conspicuously published" with the business's agreement, and is a short email about that business's own website "relevant to" the role (cl 4(2)(b)-(g))?
- (b) Is rule 2 safe for a **free-mail address** (e.g. a Gmail address on a sole trader's site)? Is that address the business's, or the individual's?
- (c) Does a refusal statement anywhere on the pages read (not only "near the address") need to be honoured? (We already honour it anywhere.)
- (d) Is the evidence record enough to carry the s16(5) evidential burden?

**If no:** drop rule 2 (role addresses only), or drop free-mail from rule 2. Collector change in WS4; the privacy wording stays.

---

## Q2. Address-harvesting software: what is our s22(2) exposure?

**What we do.** The collector is "address-harvesting software" under s4 ("searching the internet for electronic addresses; and ... collecting ... those electronic addresses"). We rely on s22(2): the ban does not apply "if the use was not in connection with sending commercial electronic messages in contravention of section 16". The collector fails closed (any doubt skips the business) and sending is behind a kill switch (`LEADGEN_AUTOSEND`, default off). See `docs/growth/law-check.md` row 12.

**Questions.**
- (a) Is our reading of s22(2) right: lawful as long as every message it feeds complies with s16?
- (b) If one message is later found not to comply (e.g. a misjudged free-mail address), is the **whole** use of the software then "in connection with" a contravention, exposing every past use?
- (c) Does a human approving the first three emails, then weekly sampling, change the analysis?

**If no / too risky:** switch to hand collection for anything not a role address on the own domain, and keep the software only as a finder that a person confirms.

---

## Q3. Sender identification: no postal address; lookalike sending domains

**What we do.** Every commercial email ends with labelled lines (`ops/drafts/README.md:58-65`):

```
Name: <who is writing>
Legal name: <the legal name on the ABN record>
ABN: 50 329 139 726
Phone: <an Australian number>
Postal address: <PO Box or street, suburb, STATE postcode>   (optional)
```

The phone comes from a secret (`src/lib/sender.ts:33`); a postal address is printed only if set (`sender.ts:36`, owner decision 11 Dec 2026). Replies go to the sending address. From 12 Jan, cold emails are sent through **Instantly** from Google Workspace mailboxes on **separate lookalike domains** (not growvera.com.au), to protect the main domain's reputation. Privacy Policy, `src/app/privacy/page.tsx:119`:

> These emails come from separate addresses on domains we use only for this, never from growvera.com.au, and each one names GrowVera and our ABN.

**Questions.**
- (a) Does name + legal name + ABN + phone + a reply address meet s17(1) ("clearly and accurately identifies ... accurate information about how the recipient can readily contact"), without a postal address?
- (b) Does sending from a lookalike domain (e.g. a variant of "growvera") risk being misleading (ACL s18) or failing s17, given the body names GrowVera and the ABN?
- (c) Must the sender's contact details stay valid for 30 days after each send (s17(1)(c) intent), and does that apply to each lookalike mailbox too?

**If no:** add a PO Box to every email; put "GrowVera" in the From name of every lookalike mailbox (already planned) and a growvera.com.au address in the sender block.

---

## Q4. The consented reply-speed test (Scorecard v2)

**What we do.** A person asking for a free Scorecard can tick a box asking us to test how fast their business replies. We then send one enquiry through their own website's form at a random time within 7 days, labelled as a GrowVera test, and record the reply time. Never a call. Privacy Policy, `src/app/privacy/page.tsx:50`:

> If you ask us to test how fast your business replies: that you agreed, and when. We then send one enquiry through your own website's enquiry form, at a random time in the following 7 days, clearly labelled as a GrowVera test. ... We never phone you for this test. We don't send a test unless you ask for one.

**Questions.**
- (a) With the owner's prior consent, is a labelled test enquiry free of misleading-conduct risk (ACL s18) toward the installer's **staff**, who don't know about the consent?
- (b) Is the test enquiry a "commercial electronic message" at all? If so, does the box tick count as express consent for it?
- (c) The tick box (WS2, `RESPONSE_TEST_LABEL` in `src/lib/qualify.ts`) now says "By ticking, you confirm you are authorised to agree to this for the business." Is that enough?

**If no:** add an authority line to the tick box (WS2 owns the form), or move the test to paid plans with written consent in the scope.

---

## Q5. Terms: minimum term, renewal and changes (ACCC 2026-27 priorities; unfair contract terms)

Small-business contracts are covered by the unfair contract terms regime (penalties since Nov 2023). The ACCC's 2026-27 priorities name automatic renewals, early termination fees and non-cancellation clauses. Separately, an unfair trading practices law passed in July 2026 and starts 1 Jul 2027 (`docs/research/2026-12-ws3-accc-and-privacy.md`).

**Current wording** (`src/app/terms/page.tsx`):

- Line 50, clause 3(b): *"The monthly plans renew automatically each month, and Stripe charges your card each month until the plan is cancelled. Each monthly plan has a 3-month minimum term."*
- Line 105, 6(d): *"Renewal reminder. We email you at least 7 days before each monthly charge ... The email gives the plan, the amount in AUD, the charge date and how to cancel."* (Built: `src/lib/renewalReminder.ts`, Stripe `invoice.upcoming`.)
- Line 107: *"Cancellation takes effect at the end of the month you have paid for. We do not charge you after that, and there is no cancellation or exit fee."*
- Line 108: *"Cancelling inside the minimum term. If you cancel before the minimum term ends, the monthly fees for the rest of the minimum term remain payable, except in the three cases below."*
- Lines 109-111: month-1 exit if we miss the first month's scope; rest of the minimum not payable on our material breach; and exit on a detrimental change.
- Line 114, 6(e): *"If an item is late and the delay is not caused by you, we refund the late part: the part of the fee the written scope gives for that item."*
- Line 222, clause 17: *"A change that is to your detriment does not apply to a plan you already have during its minimum term unless you agree in writing. After the minimum term, it applies from your first monthly renewal at least 30 days after our email, and you can end the plan before then with no exit fee."*

**Questions.**
- (a) Is "the rest of the minimum term remains payable" (line 108) an early termination fee the ACCC would see as unfair, at 3 months and A$1,350 or A$2,450 a month? Would a cap (e.g. one month) be safer?
- (b) Is clause 17 now balanced enough, or is any unilateral variation right still a risk?
- (c) Does the renewal reminder (7 days, by email) meet best practice and the new 2027 law's subscription rules, as far as they are known?
- (d) Anything in clauses 13 (limitation of liability) or 14 (third-party claims) that an ACCC review would flag?

**If no:** cap the early-exit amount; drop the remaining-minimum rule; or limit variations to price only, with exit.

---

## Q6. Privacy Policy: APP entity status, automated decisions, overseas disclosure, retention

**Current wording** (`src/app/privacy/page.tsx`): section 3 "Decisions our software makes" (line 95); section 5 providers incl. Google and Anthropic as model providers (line 171; product names are kept off public pages by `src/lib/claims.ts`); section 7 retention (line 209: outreach evidence kept 6 years after the last email; other outreach records 2 years); section 8 rights incl. *"This includes businesses we contacted first"* (line 234).

**Questions.**
- (a) Is GrowVera an APP entity? It is a small business (turnover under A$3m), but does automated collection of sole traders' addresses count as "trading in personal information" (s6D(4)(c)-(d))? The policy follows the APPs either way.
- (b) Does section 3 meet APP 1.7-1.9 (automated decisions, in force since 10 Dec 2026)? Are "which businesses to contact", "whether an address may be used" and "when emails are sent" decisions that "significantly affect" anyone?
- (c) APP 8: is it enough to say Google "may process or cache data in any country where it has facilities", and that we "do not say each country has equivalent laws"?
- (d) Is 6 years the right period for the outreach evidence (to answer a Spam Act complaint), and 2 years for the rest?
- (e) APP 5: is the line in each email ("I found this address on your website's contact page on <date>") plus the privacy link enough notice for a sole trader whose address we collected?

**If no:** adjust sections 3, 5 or 7; add a collection notice line to the first email.

---

## Q7. SMS sender IDs and texts sent for clients

**What we do.** Our plans include missed-call text-back and review/follow-up messages, run on a tool the **client** owns, sent in the client's name (`src/app/terms/page.tsx` clause 10: *"Follow-up and review-request messages we set up are sent from your systems, to your customers, in your name. You confirm you have a lawful basis to contact those customers..."*). From 1 Jul 2026 alphanumeric sender IDs must be registered (ACMA SMS Sender ID Register); registration needs an ABN and is done through each SMS provider.

**Questions.**
- (a) When we configure the client's tool, are we the "sender" or "authoriser" of those texts under the Spam Act, or only the client?
- (b) Is a missed-call text-back (reply to the caller's own call) a commercial electronic message needing consent and sender identification (s17), or a reply to an enquiry?
- (c) Is clause 10's warranty from the client enough, or do we need our own check?

**If no:** add a per-client consent checklist to onboarding (WS6) and a clause making the client the sender and authoriser.

---

## Q8. Reactivation campaigns to a client's past customers

**What we do (planned, Pipeline plan only).** Past-customer reactivation emails or texts, sent from the client's systems, **after a consent check**. ACMA's SpinTel penalty (A$653,400, Nov 2026) was for emailing **former customers** without consent: a past relationship is not consent by itself.

**Questions.**
- (a) What must the consent check confirm (express opt-in at sale; inferred consent from an existing relationship and its limits; when the relationship "ends")?
- (b) Are review requests to recent customers commercial electronic messages?
- (c) Who carries the risk between GrowVera and the client?
- (d) **Rebate re-quote messages** (Pipeline, or a one-off sprint): a message to each open battery quote before the 1 Mar and 1 Apr 2027 rebate step-downs. Is a message to someone who asked for a quote in the last few months covered by inferred consent from that enquiry, and for how long after the enquiry?

**If no:** drop reactivation from the Pipeline plan, or limit it to customers with a recorded marketing opt-in.

---

## Q9. Provider terms (contract risk, not law): quick sense-check

Not legal questions as such, but the lawyer may want to know:

- **Google Workspace Acceptable Use Policy** (last modified 12 Oct 2026) bars using the service "to generate, distribute, publish or facilitate unsolicited mass email". Our cold email runs on Google Workspace inboxes from InboxKit. Low-volume, evidenced, relevant B2B email is arguably not "mass" email, but Google can suspend the accounts.
- **Gemini API terms** (effective 23 Mar 2026): free-tier inputs may be used by Google and read by human reviewers, and say "Do not submit ... personal information to the Unpaid Services". Our design sends Google's models only the trade, the kind of finding and a template sentence, never personal or business details; drafts and checks go to Anthropic. The Privacy Policy says so.
- **Instantly terms** (26 Nov 2026): the customer is "solely responsible" for compliance and is the sole "sender".

**Question:** anything here that changes the Spam Act or Privacy analysis (e.g. who is the "sender" when Instantly sends)?

---

## What the lawyer reviews when the trigger is met

- Q1-Q9 above, refreshed against `main`.
- **Privacy page host and processor lines** (section 5 of `src/app/privacy/page.tsx`): every provider named, its country, what it receives, and the overseas-disclosure wording (APP 8). This was owner-gated as "lawyer sign-off on the privacy host lines"; it is now part of this deferred review.
- Terms of Service (clauses 3, 6, 16 and 17) and the Disclaimer, as live then.
- Any change made after 13 Dec 2026 to the cold-email rules, the collector, or the providers.

## After the meeting

Write the lawyer's answers under each question (a short "Answer, <date>" line), then raise a PR with the changes. Owner: Basem.
