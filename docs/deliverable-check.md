# Deliverable check (16 Nov 2026)

Owner rule, 16 Nov 2026, 3:03 pm: the site may claim only what GrowVera delivers today. Classification is from the read-only SOP extract (Baseline Audit SOP v0.4, Subscription tiers spec v0.4, Mini Check SOP v0.1 with the v0.2 alignment note). None of those SOPs is owner-approved as method.

- **(a)** Operational now.
- **(b)** Defined, but gated or pending. Kept only as a conditional description of what a finished report is meant to cover. No turnaround, no named engine, no “available now”, no “coming soon”.
- **(c)** Planned only. Removed from `/`, `/pricing`, `/audit`, `llms.txt` and JSON-LD.

The form stores a request (`app/api/lead` → Airtable). It does not query an assistant ([AUD] §20.1). No engine has passed QA ([AUD] §P4, [TIER] §2).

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

`lib/tiers.ts` still holds `buildPiecesPerMonth` and `managedPiecesPerMonth` so the numbers are not invented later. Nothing renders them.

## Kept

### `/` home

| Claim | Status | Source | Result |
| --- | --- | --- | --- |
| “Does AI recommend you?” as a question, not an outcome promise | n/a | Page heading | Kept |
| Request a free check. A request is not a finished report. No promised turnaround | (a) plus the no-timing rule | [AUD] §20.1; [MINI] §0; [TIER] §1 rule 3 | Kept |
| Form fields and “No logins” (the form does not ask for a login; there is no client dashboard) | (a) | [AUD] §20.1; `components/LeadForm.tsx` | Kept |
| “Sending the form does not run that check by itself.” | (a) | [AUD] §20.1 | Kept |
| “A finished check, if one is later prepared, is meant to record how AI assistants answer…” | (b) | [MINI] §0, §10. Engines are not named (`formatEngineList()` is “AI assistants” while `PUBLIC_ENGINES` is empty) | Kept, conditional |
| Optional “Book a call with Basem” | Sales link, not a monthly inclusion | `https://cal.com/growvera/book-audit`. Owner decision on this PR | Kept |
| “Anything beyond a report is only what is agreed in writing.” No naming guarantee | n/a | Replaces the removed (c) work | Kept |
| Price strip: A$79, A$249, A$790, founding A$590. Summaries are question counts and “up to” engines, “if a report is prepared” | (b) prices and measurement | [TIER] §5.3–§5.5. Prices from `lib/tiers.ts` | Kept, conditional |
| GST line: not registered, so no GST is added. Price shown is the total | (a) fact | ABN Lookup; [TIER] price notes | Kept |
| FAQ: AEO is not a promise of being named; a request is only a request; no logins; paid work can be discussed, not promised | (a)/(b) | `lib/tiers.ts` `FAQS` | Kept |
| Footer: “GrowVera, ABN 50 329 139 726” and “Sole trader · Not registered for GST · Online only” | (a) identity the owner set | `lib/site.ts` | Kept |

### `/pricing`

| Claim | Status | Source | Result |
| --- | --- | --- | --- |
| Free AI Check A$0. The form records a request and does not query an assistant. No turnaround | (a) | [AUD] §20.1 | Kept |
| A finished check is meant to cover 5 questions, on up to 3 engines, once each; who was named; site fetch, sitemap and structured data observed; fixes to look at first | (b), and the plain-fetch checks are (a) only inside that gated check | [MINI] §0, §8 step 7, §10; [TIER] §5.1 | Kept, conditional |
| One request per business. Another run is at our discretion | (b) | [TIER] §5.1 | Kept, conditional |
| Monitor A$79 a month. If a report is prepared: 10 questions on up to 2 engines. A monthly report records who was named and who was named instead, and does not treat a difference as a proven change. Ranked list of fixes to look at. An audit already prepared is the opening baseline | (b) | [TIER] §3, §4, §5.3 | Kept, conditional |
| Build A$249 a month. If a report is prepared: 25 questions on up to 3 engines, with the same kind of naming notes. 1 business, up to 2 locations | (b) for the measurement. The location cap is the 13 Nov limit, not a content deliverable | [TIER] §5.4 | Kept, conditional |
| Managed A$790 a month. Founding A$590 for the first 3 clients, first 3 months. If a report is prepared: 25 questions on up to 3 engines, plus a second pass of the 20 audit questions, 2 runs of each. By application after a call | (b) | [TIER] §5.5 and the founding-price note | Kept, conditional |
| Full Audit A$149, not on sale. If prepared: 20 questions on up to 3 engines, 2 runs each. First 10 free. If a plan is later agreed, that audit is the opening baseline. If an audit is later bought and a subscription starts within 30 days, A$149 comes off the first month | (b) | [AUD] §P1, §14A; [TIER] §5.2 | Kept, conditional. No turnaround |
| “Book a call with Basem” on Build and Managed | Sales link | Cal.com. Not the removed monthly-call inclusion | Kept |
| Month to month. Cancel by email. No lock-in and no exit fee | Billing term | 13 Nov plan. No portal link and no account | Kept |
| We do not guarantee that an assistant will name the business. Australian Consumer Law rights apply | n/a | [TIER] §1; `/audit` refund line | Kept |
| JSON-LD is a `WebPage` only. No paid Offer, no review, no rating, no `legalName`, no engine name | n/a | `pricingStructuredData()` | Kept |

### `/audit`

| Claim | Status | Source | Result |
| --- | --- | --- | --- |
| The form records a request. It does not query an assistant. No finished report. No turnaround | (a) | [AUD] §20.1; [MINI] §0 | Kept |
| The four “meant to” bullets: 5 questions, up to 3 engines, once each; who was named; site fetch, sitemap, structured data; fixes to look at first | (b), technical notes (a) inside the gated check | [MINI] §0, §8, §10 | Kept, conditional |
| Same price lines as `/pricing`, including founding A$590 | (b) | `fullAuditSummary()` and `lib/tiers.ts` | Kept, conditional |
| “ACL rights apply” and nothing else about refunds | Required until timed audits exist | [AUD] §P2 | Kept |
| JSON-LD on the page is the site graph: free-check Offer at A$0 only while the paid audit flag is off. Description does not name an engine | (a) for the free request | `lib/site.ts` `structuredData()` | Kept |

### `llms.txt`

The free-check paragraph matches the (a) request and the conditional (b) “5 questions on up to 3 engines”. The plans paragraph points at `/pricing` and does not list a (c) deliverable. No engine is named.

## Not a public claim

Admin sign-in, the internal summary used by `/admin`, and code comments that say “dashboard” are not on `/`, `/pricing` or `/audit`. Sitemap `changeFrequency` is a crawl hint, not a product schedule.

## Redesign pages (structure only; same cuts)

The home and pricing layout is a long page in GrowVera’s own colours, type and wordmark. Measurement sentences are the `PUBLIC_PLANS` strings above, not a second copy. No engine is named. Placeholder slots in `components/proof/slots.tsx` read `content/proof.ts` and render nothing while those arrays are empty: ClientLogos, CaseStudies, Testimonials, Reviews, Counters, Video, LeadMagnet, PartnerBlock, FounderPhoto, FounderBio, SocialLinks.

| Exact claim on the redesign | Page | Status | Source |
| --- | --- | --- | --- |
| “See a worked example of the check format” | `/` | (a) | Link to `/how-we-check`. The example is fictional (`lib/sampleCheck.ts`) |
| “Does AI recommend you?” | `/`, `/audit` | n/a | Question heading. Not an outcome promise |
| “This form stores a request … It does not query an assistant by itself.” | `/` | (a) | [AUD] §20.1; `app/api/lead/route.ts` |
| “Free. No logins. A request is not a finished report, and there is no promised turnaround.” | `/` | (a) | [AUD] §20.1; [MINI] §0; [TIER] §1 rule 3. `components/LeadForm.tsx` asks for no password |
| “Book a call with Basem” | `/`, `/pricing`, footer | (a) | `https://cal.com/growvera/book-audit`. Not a monthly-call inclusion |
| “Australian sole trader · ABN 50 329 139 726”, “Online only”, “Not registered for GST” | `/`, `/pricing` | (a) | `lib/site.ts` `LEGAL_IDENTITY` |
| Cronulla question card, “Example only — not a result”, stamp “illustration · not a recorded answer” | `/` | n/a | Illustration. Not a stored answer |
| “Read the method” and “See a worked example” | `/` | (a) | `/how-we-check` |
| Free-plan “meant to” lines (5 questions, up to 3 engines, once each; who was named; site fetch, sitemap, structured data; fixes to look at first) | `/`, `/how-we-check`, `/audit` | (b); fetches are (a) only inside a gated check | [MINI] §0, §8 step 7, §10; [TIER] §5.1. Same strings as `PUBLIC_PLANS` free `includes` |
| “Fictional Plumbing Co, Sampleton” and “Example — fictional business”. Electrician and air-conditioning: no separate example | `/` | n/a | `lib/sampleCheck.ts`. Not a client |
| “What we will not do”: no link swaps or paid links; no fake or incentivised reviews; no photos of jobs that were not done; no promise an assistant will name you; no lock-in on a written plan; the form produces no check, audit or monthly report | `/` | n/a | Restraints. Not a deliverable |
| “What could more work be worth?” and “Illustrative estimate … Not a prediction” | `/` | (a) tool | `lib/stakes.ts`. The visitor’s arithmetic, not a GrowVera result |
| Plan cards: A$0, A$79 a month, A$249 a month, A$790 a month, founding A$590. “if a report is prepared”, “up to 2 engines”, “25 questions on up to 3 engines”, “Not sold from this website” on paid rows | `/`, `/pricing` | (b) | [TIER] §5.3–§5.5; `lib/tiers.ts`; `lib/plans.ts` |
| GST line | `/`, `/pricing`, `/audit` | (a) | Not registered. Price shown is the total |
| Founder heading “Basem”. “GrowVera is supervised by its founder.” Photo and bio slots render nothing | `/` | (a) for the name and the booking link | Bio and photo are not supplied. Not “run by AI agents” on the page |
| FAQ, five open, the rest behind “Show more” but in the HTML. FAQPage JSON-LD is only the five open questions | `/` | (a)/(b) | `lib/tiers.ts` `FAQS`, `VISIBLE_FAQ_COUNT` |
| “Do you build links?” No swaps or paid links | `/` | n/a | Restraint |
| “Can I cancel?” Nothing is sold here. A written plan has no lock-in. End it by email | `/`, `/pricing` | Billing term | 13 Nov plan. No portal |
| “Do you charge GST?” Same GST line | `/`, `/pricing` | (a) | `GST_LINE` |
| “Do you write articles or posts for me?” No | `/`, `/pricing` | (c) cut, stated as a refusal | [TIER] §5.4 content drafting is not offered |
| Closing band: “Send a request. It is not a finished report.” | `/` | (a) | [AUD] §20.1 |
| Nav button “Free check” to `/#check`. No log-in | all public pages | (a) | `components/Navbar.tsx`. No client account |
| Footer blurb: the form stores a request and does not produce a result. Identity lines unchanged. No street address, no phone, no legal name | all public pages | (a) | `components/Footer.tsx`, `components/LegalIdentity.tsx` |
| `/how-we-check` “The defined method refers to AI assistants. None is named on this page.” Made-up example ribbon. “We do not guarantee that an assistant will name your business.” “we don't promise a turnaround time.” | `/how-we-check` | (b) method; (a) that the form does not run it | [MINI] §0; `pipeline/aeo/prompts.ts` question count; `pipeline/aeo/engines.ts` cap of three. Example is not a result |
| Pricing comparison table, sticky header, “Meant to cover”, “It is not a statement that a report has been produced.” | `/pricing` | (b) | `lib/plans.ts` |
| “There is no timed trial. The form is the way to start.” | `/pricing` | n/a | No trial product. The word is a negation |
| Full Audit block and “ACL rights apply” once on `/audit` | `/pricing`, `/audit` | (b) price terms; ACL is the only refund line | [AUD] §P1, §P2, §14A; [TIER] §5.2 |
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
