# Deliverable check (16 Nov 2026)

> **Owner decisions 15 Dec 2026 (D1 to D5): offer restructure** (`docs/research/2026-12-growvera-differentiation-strategy.md` section 3.4). D1: Never Miss a Job keeps its 3-month minimum; Pipeline and the new Custom band are month to month from the first payment. D2: Never Miss a Job adds a monthly past-customer list and one approved message a month to customers who said yes (the next trade, or the battery discount dates). D3: Stop the Leaks adds a quote follow-up script for day 2, 7 and 14. D4: monthly prices show as "from" with a Custom band quoted after a call; prices above the start are agreed in the written scope. D5: no inferred-consent messages until the lawyer review, deferred until 7 paying clients; express consent only. Playbooks: `ops/delivery/enquiry-fix.md` item 7, `ops/delivery/local-growth.md` item 6a.

> **10 Dec 2026 (rev 5): deliverable lists brought up to the /pricing comparison.** Owner rule: GrowVera does not reduce what it has already promised, so every promise in `PLAN_MATRIX` now also appears in the plan lists (`src/lib/plans.ts`, `deliverables`) and in `docs/retainer-scope-template.md`, word for word. The lists now hold 4 items (7-Day Enquiry Fix), 9 (Local Growth & Reviews) and 10 (Multi-Crew Pipeline, including "Everything in Local Growth & Reviews", which carries the monthly enquiry-path check and written action list). The free Scorecard's "What you get" list now also names the short list of top fixes and the optional first call, as the comparison shows. This replaces "each list four deliverables" in the rev-4 note below. The rev-4 sentence on the Scorecard hand check is unchanged; a pending owner decision covers it.

> **Owner decision 10 Dec 2026: plan rename.** The "7-Day Conversion Fix" is now the **7-Day Enquiry Fix** (short name "Enquiry Fix"). The plan id `overhaul`, the A$990 one-off price and the 14-day credit are unchanged. The dated decisions below keep the old name as written.

> **Owner decision 9 Dec 2026 (rev 4): deliverables and hand check.** Per-plan deliverables are now listed inclusions: the 7-Day Conversion Fix, Local Growth & Reviews and Multi-Crew Pipeline each list four deliverables on the site (`src/lib/plans.ts`, `deliverables`). Every Scorecard is checked by Basem before it is emailed. Clients deal directly with Basem. Where this record says a monthly inclusion is "planned only" or "scope agreed in writing", the owner decision above replaces that wording for the listed deliverables.

> **Owner decision 9 Dec 2026: installer ladder.** The public ladder is the free Enquiry & Visibility Scorecard (A$0), the 7-Day Conversion Fix (A$990 one-off, credited to the first month if a monthly plan starts within 14 days), Local Growth & Reviews (A$1,350 a month) and Multi-Crew Pipeline (A$2,450 a month). Both monthly plans have a 3-month minimum, then run month to month, with no exit fee. The scope and price of every paid plan are agreed in writing before any work starts (`docs/retainer-scope-template.md`, lawyer review pending). The retainer inclusions stay (c) planned: they are described only as “scope agreed in writing”, never as a listed monthly inclusion. The A$537 audit leaves public copy and stays in code behind `PAID_AUDIT_ENABLED` (off). The salary comparison is held until quote chasing and speed-to-lead exist. Every public figure carries a source (`src/lib/publicStats.ts`), and the rendered gate in `scripts/pricing-check.ts` checks each one. The rows below that cite the earlier ladder are unchanged.

> **Owner decision 18 Nov 2026: audit A$537.** The Full AI Visibility Audit is now A$537 one-off (it was A$250, and A$149 before that), and the Managed price label is “Contact us” (it was “Custom price”), with the “Contact us” button going to the existing Cal.com booking link. Every A$250 and “Custom price” below now reads A$537 and “Contact us” on the site; the rows are otherwise unchanged. The audit credit (the audit price comes off the first Managed month within 30 days) is unchanged at the new price.

> **Prices changed by owner decision 18 Nov 2026: Free / Full Audit A$250 / Managed custom.** Monitor (A$79 a month), Build (A$249 a month) and the public Managed A$790 / founding A$590 prices are removed from the public site. The Full Audit is described by the owner's hand-run method: 10 customer-style questions (4 discovery, 2 comparison, 2 trust, 2 logistics), each asked by hand in 3 AI assistants, 3 times each (90 recorded answers), presented on a short video call. Managed lists no deliverable: by application after an audit results call, scope and price agreed in writing before any work starts. The rows below that cite the old prices are updated; the rest of this record is unchanged.

Owner rule, 16 Nov 2026, 3:03 pm: the site may claim only what GrowVera delivers today. Classification is from the read-only SOP extract (Baseline Audit SOP v0.4, Subscription tiers spec v0.4, Mini Check SOP v0.1 with the v0.2 alignment note). None of those SOPs is owner-approved as method.

- **(a)** Operational now.
- **(b)** Defined, but gated or pending. Kept only as a conditional description of what a finished report is meant to cover. No turnaround, no named engine, no “available now”, no “coming soon”.
- **(c)** Planned only. Removed from `/`, `/pricing`, `/audit`, `llms.txt` and JSON-LD.

The form stores a request (`src/app/api/lead` → Airtable). It does not query an assistant ([AUD] §20.1). No engine has passed QA ([AUD] §P4, [TIER] §2).

## Removed (c), and the delivery wording that went with them

| Claim that was on the site | Status | Source | Result |
| --- | --- | --- | --- |
| 4 pieces a month, drafted from confirmed facts, published to WordPress or ready to paste | (c) | 13 Nov plan §4. Not a procedure in [TIER] §5.4 | REMOVED |
| Monthly content plan | (c) | Same content-drafting block | REMOVED |
| Monthly Google Business Profile post and Q&A pack | (c) | [TIER] §5.4 | REMOVED |
| Schema snippets | (c) | [TIER] §5.4 | REMOVED |
| Email support as a Build inclusion | (c) | [TIER] §5.4 | REMOVED |
| “We implement the fixes where you give access” | (c) | [TIER] §5.5 | REMOVED |
| Listings clean-up | (c) | [TIER] §5.5 | REMOVED |
| 8 pieces a month | (c) | [TIER] §5.5 | REMOVED |
| Monthly call with Basem as a plan inclusion | (c) | [TIER] §5.5 | REMOVED. The separate booking label “Book a call with Basem” stays |
| AI-readiness scan, monthly or weekly, including “Scan weekly” | (c) checklist | [TIER] §5.3 and §5.4. Named, but no checklist procedure | REMOVED |
| “Owners who want the work drafted and published” | (c) implication | 13 Nov audience line for Build | REMOVED |
| “Owners who want it handled” and “while Basem delivers alone” | (c) implication | 13 Nov Managed limit | REMOVED |
| Home and `/audit` “done-for-you” work on a Google Business Profile, reviews and listings | (c) | Not an SOP procedure | REMOVED |
| `llms.txt` “paid work may include improving public business information” | (c) | Not an SOP procedure | REMOVED |
| “Access runs to the end of the paid period” | Implies an account | Not a delivered product | REMOVED |
| “Each plan lists what is delivered each month” | Says delivery happens | Not true today | REMOVED |

`src/lib/tiers.ts` no longer holds the planned-only `buildPiecesPerMonth` and `managedPiecesPerMonth` numbers (removed with the 18 Nov price change). Nothing rendered them.

## Kept

### `/` home

| Claim | Status | Source | Result |
| --- | --- | --- | --- |
| “Does AI recommend you?” as a question, not an outcome promise | n/a | Page heading | Kept |
| Request a free check. A request is not a finished report. No promised turnaround | (a) plus the no-timing rule | [AUD] §20.1; [MINI] §0; [TIER] §1 rule 3 | Kept |
| Form fields and “No logins” (the form does not ask for a login; there is no client dashboard) | (a) | [AUD] §20.1; `src/components/LeadForm.tsx` | Kept |
| “Sending the form does not run that check by itself.” | (a) | [AUD] §20.1 | Kept |
| “A finished check, if one is later prepared, is meant to record how AI assistants answer…” | (b) | [MINI] §0, §10. Engines are not named (`formatEngineList()` is “AI assistants” while `PUBLIC_ENGINES` is empty) | Kept, conditional |
| Optional “Book a call with Basem” | Sales link, not a monthly inclusion | `https://cal.com/growvera/book-audit`. Owner decision on this PR | Kept |
| “Anything beyond a report is only what is agreed in writing.” No naming guarantee | n/a | Replaces the removed (c) work | Kept |
| Price strip: Free AI Check A$0, Full AI Visibility Audit A$250 one-off, Managed “Custom price”. “The audit and Managed are not sold from this website” while the paid audit is off | Owner decision 18 Nov 2026 | `src/lib/plans.ts` `PUBLIC_PLANS`; `src/lib/tiers.ts` | Kept |
| GST line: not registered, so no GST is added. Price shown is the total | (a) fact | ABN Lookup; [TIER] price notes | Kept |
| FAQ: AEO is not a promise of being named; a request is only a request; no logins; paid work can be discussed, not promised | (a)/(b) | `src/lib/tiers.ts` `FAQS` | Kept |
| Footer: “GrowVera, ABN 50 329 139 726” and “Sole trader · Not registered for GST · Online only” | (a) identity the owner set | `src/lib/site.ts` | Kept |

### `/pricing`

| Claim | Status | Source | Result |
| --- | --- | --- | --- |
| Free AI Check A$0. The form records a request and does not query an assistant. No turnaround | (a) | [AUD] §20.1 | Kept |
| Free strip: “Send your trade and suburb. We follow up by email. No set turnaround.” “Run my free check” → `/audit#check` | (a) request | Owner decision 18 Nov 2026; [AUD] §20.1 | Kept |
| The 5-question “meant to cover” free-check lines | (b) | [MINI] §0, §8 step 7, §10 | REMOVED from `/pricing` (still on `/` and `/how-we-check`, from `src/lib/freeCheck.ts`) |
| Monitor A$79 a month, Build A$249 a month | Removed | Owner decision 18 Nov 2026 | REMOVED |
| Managed A$790 a month, founding A$590 | Removed | Owner decision 18 Nov 2026 | REMOVED. Managed shows “Custom price”, “by application” |
| Managed: by application after an audit results call; scope and price agreed in writing before any work starts; the A$250 comes off the first Managed month if a paid audit client joins within 30 days; nothing published without written approval of the exact wording | Owner decision; billing term; Terms clause 3 | Owner decision 18 Nov 2026; `PLAN_AMOUNTS.auditCreditDays`; `/terms` clause 3 | Kept. No Managed deliverable is listed |
| Full AI Visibility Audit A$250 one-off. 10 customer-style questions (4 discovery, 2 comparison, 2 trust, 2 logistics), each asked by hand in 3 AI assistants, 3 times each: 90 recorded answers. Whether named, who was named instead, what the answers get wrong, sources cited, ranked list of fixes, presented on a short video call. “Recommended first step” | Owner's hand-run method | Owner decision 18 Nov 2026; `src/lib/tiers.ts` `OFFERS` audit | Kept. No turnaround. Not on sale while `PAID_AUDIT_ENABLED` is off: the button is “Book a call with Basem”; when on it links to `/audit#check` |
| “Book a call with Basem” on the Audit (while off) and Managed | Sales link | Cal.com. Not the removed monthly-call inclusion | Kept |
| Month to month. Cancel by email. No lock-in and no exit fee | Billing term | 13 Nov plan | REMOVED from `/pricing` (no Managed term is approved yet) |
| We do not guarantee that an assistant will name the business. A free check request is not a finished report. No turnaround is promised. Australian Consumer Law rights apply | n/a | [TIER] §1; `BILLING_NOTES` | Kept, as the “What don't you promise?” FAQ |
| JSON-LD is a `WebPage` only. No paid Offer, no review, no rating, no `legalName`, no engine name | n/a | `pricingStructuredData()` | Kept |

### `/audit`

| Claim | Status | Source | Result |
| --- | --- | --- | --- |
| The form records a request. It does not query an assistant. No finished report. No turnaround | (a) | [AUD] §20.1; [MINI] §0 | Kept |
| The four “meant to” bullets: 5 questions, up to 3 engines, once each; who was named; site fetch, sitemap, structured data; fixes to look at first | (b), technical notes (a) inside the gated check | [MINI] §0, §8, §10 | Kept, conditional |
| Same price lines as `/pricing`: Full Audit A$250 one-off (not on sale while the flag is off), Managed custom-priced by application | Owner decision 18 Nov 2026 | `fullAuditSummary()`, `MANAGED_PRICE_LINE` and `src/lib/tiers.ts` | Kept |
| “ACL rights apply” and nothing else about refunds | Required until timed audits exist | [AUD] §P2 | Kept |
| JSON-LD on the page is the site graph: free-check Offer at A$0 only while the paid audit flag is off. Description does not name an engine | (a) for the free request | `src/lib/site.ts` `structuredData()` | Kept |

### `llms.txt`

The free-check paragraph matches the (a) request and the conditional (b) “5 questions on up to 3 engines”. The plans paragraph points at `/pricing` and does not list a (c) deliverable. No engine is named.

## Not a public claim

Admin sign-in, the internal summary used by `/admin`, and code comments that say “dashboard” are not on `/`, `/pricing` or `/audit`. Sitemap `changeFrequency` is a crawl hint, not a product schedule.

## Redesign pages (structure only; same cuts)

The home and pricing layout is a long page in GrowVera’s own colours, type and wordmark. Measurement sentences are the `PUBLIC_PLANS` strings above, not a second copy. No engine is named. Placeholder slots in `src/components/proof/slots.tsx` read `src/content/proof.ts` and render nothing while those arrays are empty: ClientLogos, CaseStudies, Testimonials, Reviews, Counters, Video, LeadMagnet, PartnerBlock, FounderPhoto, FounderBio, SocialLinks.

| Exact claim on the redesign | Page | Status | Source |
| --- | --- | --- | --- |
| “See a worked example of the check format” | `/` | (a) | Link to `/how-we-check`. The example is fictional (`src/lib/sampleCheck.ts`) |
| “Does AI recommend you?” | `/`, `/audit` | n/a | Question heading. Not an outcome promise |
| “This form stores a request … It does not query an assistant by itself.” | `/` | (a) | [AUD] §20.1; `src/app/api/lead/route.ts` |
| “Free. No logins. A request is not a finished report, and there is no promised turnaround.” | `/` | (a) | [AUD] §20.1; [MINI] §0; [TIER] §1 rule 3. `src/components/LeadForm.tsx` asks for no password |
| “Book a call with Basem” | `/`, `/pricing`, footer | (a) | `https://cal.com/growvera/book-audit`. Not a monthly-call inclusion |
| “Australian sole trader · ABN 50 329 139 726”, “Online only”, “Not registered for GST” | `/`, `/pricing` | (a) | `src/lib/site.ts` `LEGAL_IDENTITY` |
| Cronulla question card, “Example only — not a result”, stamp “illustration · not a recorded answer” | `/` | n/a | Illustration. Not a stored answer |
| “Read the method” and “See a worked example” | `/` | (a) | `/how-we-check` |
| Free-plan “meant to” lines (5 questions, up to 3 engines, once each; who was named; site fetch, sitemap, structured data; fixes to look at first) | `/`, `/how-we-check`, `/audit` | (b); fetches are (a) only inside a gated check | [MINI] §0, §8 step 7, §10; [TIER] §5.1. Same strings as `src/lib/freeCheck.ts` `FREE_CHECK_METHOD` |
| “Fictional Plumbing Co, Sampleton” and “Example — fictional business”. Electrician and air-conditioning: no separate example | `/` | n/a | `src/lib/sampleCheck.ts`. Not a client |
| “What we will not do”: no link swaps or paid links; no fake or incentivised reviews; no photos of jobs that were not done; no promise an assistant will name you; no lock-in on a written plan; the form produces no check, audit or monthly report | `/` | n/a | Restraints. Not a deliverable |
| “What could more work be worth?” and “Illustrative estimate … Not a prediction” | `/` | (a) tool | `src/lib/stakes.ts`. The visitor’s arithmetic, not a GrowVera result |
| Plan cards: A$0, A$250 one-off, Custom price | `/`, `/pricing` | Owner decision 18 Nov 2026 | `src/lib/tiers.ts`; `src/lib/plans.ts` |
| GST line | `/`, `/pricing`, `/audit` | (a) | Not registered. Price shown is the total |
| Founder heading “Basem”. “GrowVera is supervised by its founder.” Photo and bio slots render nothing | `/` | (a) for the name and the booking link | Bio and photo are not supplied. Not “run by AI agents” on the page |
| FAQ, five open, the rest behind “Show more” but in the HTML. FAQPage JSON-LD is only the five open questions | `/` | (a)/(b) | `src/lib/tiers.ts` `FAQS`, `VISIBLE_FAQ_COUNT` |
| “Do you build links?” No swaps or paid links | `/` | n/a | Restraint |
| “Can I cancel?” Nothing is sold here. A written plan has no lock-in. End it by email | `/` | Billing term | 13 Nov plan. No portal |
| “Do you charge GST?” Same GST line | `/`, `/pricing` | (a) | `GST_LINE` |
| “Do you write articles or posts for me?” No | `/` | (c) cut, stated as a refusal | [TIER] §5.4 content drafting is not offered |
| `/pricing` FAQ: Which should I start with? · Why is Managed custom-priced? · Is the audit cost credited if I join Managed? · Do you charge GST? · What don't you promise? | `/pricing` | Owner decision 18 Nov 2026 | `src/lib/plans.ts` `PRICING_FAQS` |
| Closing band: “Send a request. It is not a finished report.” | `/` | (a) | [AUD] §20.1 |
| Nav button “Free check” to `/#check`. No log-in | all public pages | (a) | `src/components/Navbar.tsx`. No client account |
| Footer blurb: the form stores a request and does not produce a result. Identity lines unchanged. No street address, no phone, no legal name | all public pages | (a) | `src/components/Footer.tsx`, `src/components/LegalIdentity.tsx` |
| `/how-we-check` “The defined method refers to AI assistants. None is named on this page.” Made-up example ribbon. “We do not guarantee that an assistant will name your business.” “we don't promise a turnaround time.” | `/how-we-check` | (b) method; (a) that the form does not run it | [MINI] §0; `pipeline/aeo/prompts.ts` question count; `pipeline/aeo/engines.ts` cap of three. Example is not a result |
| Pricing comparison table “Everything included, in detail”: Free · Full Audit (A$250) · Managed (Custom price). Measurement (10 questions, 3 assistants, 3 runs, 90 answers), What you learn, What happens next. Free column “Request” or “—”; Managed “Agreed in writing” or “—” | `/pricing` | Owner decision 18 Nov 2026 | `src/app/pricing/page.tsx`, `src/lib/plans.ts` |
| “ACL rights apply” once on `/audit`; also in the Audit card footnote on `/pricing` | `/pricing`, `/audit` | ACL is the only refund line | [AUD] §P2 |
| Partner block | `/pricing` | (c) not shown | `PROOF.partnerApproved` is false |

### Left off the redesign on purpose

| Claim | Status | Why it is not rendered |
| --- | --- | --- |
| “Every answer is saved with its date” | REMOVED | Owner instruction. A completed audit can store `AuditAt` (`pipeline/aeo/store.ts`), but no client check can be produced today ([AUD] §P4, §20) |
| “Checks use engines that passed our own QA” | REMOVED | [AUD] §P4 and [TIER] §2: no engine has passed. The site says “AI assistants” and does not name one |
| “Run by AI agents” on the home founder block | REMOVED from `/` | The page says the founder supervises GrowVera. `llms.txt` still has the older agents sentence from the pricing branch |
| Founder bio and photo | Hidden | `PROOF.founderBio` and `PROOF.founderPhoto` are empty |
| Content drafting, WordPress, profile pack, schema snippets, email support, implementing fixes, listings clean-up, monthly call, readiness-scan checklist | (c) | Same removed table as above. Not restated as features |
| Yearly prices, strikethrough, “best value”, volume discount, checkout, dashboard, login, real-time tracking | REMOVED | Not sold and not built for clients |
