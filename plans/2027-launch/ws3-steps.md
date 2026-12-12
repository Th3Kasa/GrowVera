# WS3 build steps: legal and compliance

Written 12 Dec 2026 by the WS3 session from `ws3-legal.md`. Each step goes to one `builder`; a fresh `checker` grades it against "Done when". Legal wording below is fixed by the WS3 (Opus) session: builders transcribe it exactly and do not rephrase. Nothing here is legal advice; the lawyer reviews it before 12 Jan 2027.

Wording rules for every public sentence: it must pass `src/lib/claims.ts` (no "guarantee" except the statutory "consumer guarantee(s)" phrases, no "full refund"/"refund in full"/"money back", no "minutes", no "within N business days/hours" except the allowlisted unsubscribe line). JSX uses `&apos;` and `&quot;` like the existing pages.

## S1. Research write-ups (Opus, not a builder)

- **Files:** `docs/research/2026-12-ws3-spam-and-calls.md`, `docs/research/2026-12-ws3-accc-and-privacy.md`, `docs/research/2026-12-ws3-providers-and-senders.md`
- **Done when:** each file has the check date, sources (primary first), findings per research question, and "Changed since the 13 Dec report".

## S2. Renewal reminder (builder)

- **Files:** new `src/lib/renewalReminder.ts`; `src/app/api/stripe-webhook/route.ts` (add one `case` and its import only); new `scripts/renewal-test.ts`; `package.json` (add `"renewal:test": "tsx scripts/renewal-test.ts"`); `.github/workflows/ci.yml` (add a `npm run renewal:test` step directly after the `payments:test` step, same shape).
- **What:**
  1. `src/lib/renewalReminder.ts` exports:
     - `RENEWAL_NOTICE_DAYS = 7`.
     - `PLAN_NAMES: Record<string, string>` = `{ capture: "Never Miss a Job", pipeline: "Pipeline" }` (WS2's names, 12 Dec). Add a `// TODO(WS2): import from src/lib/plans.ts once WS2 lands` comment.
     - `buildRenewalReminder(invoice: Stripe.Invoice): { ok: true; to: string; subject: string; text: string; plan: string } | { ok: false; reason: string }`. Pure, no I/O. Plan id from `invoice.subscription_details?.metadata?.plan`, else `invoice.parent?.subscription_details?.metadata?.plan` (cast through `unknown` where the Stripe types don't have the field), else `offer`, else `tier`. `ok: false` when: no `customer_email`; plan not in `PLAN_NAMES`; `amount_due` is not a positive number; currency is not `aud`; no renewal date. Renewal date = `invoice.next_payment_attempt`, else `invoice.period_end` (unix seconds). Format the date as e.g. `Tuesday 19 January 2027` in `Australia/Sydney` (`Intl.DateTimeFormat("en-AU", { timeZone: "Australia/Sydney", weekday: "long", day: "numeric", month: "long", year: "numeric" })`). Amount as `A$1,350.00` (`en-AU`, 2 decimals).
     - Subject: `Your ${planName} plan renews on ${date}`.
     - Text, exactly (fill the `${}`):
       ```
       Hi,

       This is your reminder that your GrowVera ${planName} plan renews on ${date}. Stripe will charge ${amount} to the card on file that day. No GST is added.

       If you want to keep the plan, you don't need to do anything.

       To cancel, reply to this email or write to help@growvera.com.au before ${date}. After the 3-month minimum term, a cancellation takes effect at the end of the month you have paid for, and there is no exit fee. If you are still inside the minimum term, clause 6(d) of our Terms of Service explains what applies: https://www.growvera.com.au/terms

       GrowVera · ABN 50 329 139 726 · help@growvera.com.au
       ```
     - `sendRenewalReminder(invoice, deps = { send: sendClientEmail, notify: notifyFounder })`: builds the reminder; on `ok: false` calls `deps.notify` with subject `[GrowVera] Renewal reminder NOT sent: ${reason}` and a body listing invoice customer id and email, and returns `{ sent: false, reason }`. On `ok: true` calls `deps.send({ to, subject, text, kind: "transactional", automated: true, sender: "system" })`. If the send fails, `deps.notify` with `[GrowVera] Renewal reminder failed: ${to}` and the reason, return `{ sent: false, reason }`. If it succeeds, `deps.notify` with `[GrowVera] Renewal reminder sent: ${to}` and return `{ sent: true }`. Never throws for a missing field.
  2. Webhook: `case "invoice.upcoming": await sendRenewalReminder(event.data.object as Stripe.Invoice); break;` and add `invoice.upcoming` to the list of events in the route's header comment. Touch nothing else in the route.
  3. `scripts/renewal-test.ts` (node:assert, no network, no real email): unit-tests `buildRenewalReminder` with fixture invoices: (a) capture plan, 135000 aud, email set → ok, subject and text contain `Never Miss a Job`, `A$1,350.00`, the Sydney date, `help@growvera.com.au`, `ABN 50 329 139 726`, `no exit fee`; (b) missing email → ok false; (c) unknown plan (`overhaul`) → ok false; (d) usd currency → ok false; (e) zero amount → ok false. Tests `sendRenewalReminder` with fake `send`/`notify` deps: success path calls `send` once with `kind: "transactional"`, `automated: true`; failure path notifies the founder. Runs the text through `findBannedClaims` (or whatever the exported checker in `src/lib/claims.ts` is called) and asserts zero hits. Finally, a webhook test: set `STRIPE_WEBHOOK_SECRET` to a test value, unset `ZOHO_SMTP_PASS` and all store env vars, POST a signed `invoice.upcoming` event to the route (copy the signing helper pattern from `scripts/payments-test.ts`, do not import from it) and assert status 200. Prints `✓` lines like the other tests.
- **Done when:** `npm run renewal:test` passes; `npx tsc --noEmit -p .` passes; `npm run payments:test` still passes; the route diff is only the import, the case and the comment line; `ci.yml` runs `renewal:test`; no real email can be sent (no SMTP env in the test).

## S3. Terms of Service (builder)

- **Files:** `src/app/terms/page.tsx` only.
- **What** (exact text; JSX-escape apostrophes and quotes):
  1. Clause 3(b): replace the paragraph starting `(b) Paid plans.` with:
     `(b) Paid plans. The 7-Day Enquiry Fix is A$990 one-off. Local Growth &amp; Reviews is A$1,350 a month. Multi-Crew Pipeline is A$2,450 a month. No GST is added to these prices. The monthly plans renew automatically each month, and Stripe charges your card each month until the plan is cancelled. Each monthly plan has a 3-month minimum term. Clause 6(d) sets out renewal reminders, the minimum term and how to cancel. The 7-Day Enquiry Fix price is credited to your first month if a monthly plan starts within 14 days of paying for it.`
     Add `{/* TODO(WS2): plan names and the Enquiry Fix delivery wording follow WS2's final offer. */}` directly above it.
  2. Clause 3: replace `The monthly plans in clause 3(b) are ongoing. They are cancelled as that clause says.` with `The monthly plans in clause 3(b) are ongoing until cancelled under clause 6(d).`
  3. Clause 6: replace the `(d) Monthly plans. Clause 3(b) sets out how a monthly plan is cancelled.` paragraph with a `<P>` `(d) Monthly plans.` followed by this `<Ul>`:
     - `Renewal reminder. We email you at least 7 days before each monthly charge, at the email address we hold for you. The email gives the plan, the amount in AUD, the charge date and how to cancel.`
     - `Minimum term. Each monthly plan has a minimum term of 3 months from the first monthly payment. After that, it runs month to month.`
     - `Cancelling. You can cancel at any time by emailing help@growvera.com.au or replying to any of our emails. Cancellation takes effect at the end of the month you have already paid for. We do not charge you after that, and there is no cancellation or exit fee.`
     - `Cancelling inside the minimum term. If you cancel before the minimum term ends, the monthly fees for the rest of the minimum term remain payable, except in the three cases below.`
     - `Leaving in month 1. If we do not deliver the work the written scope sets for the first month by the date it gives, and the delay is not caused by you, you can end the plan by email before your second monthly charge. Nothing more is payable for the minimum term.`
     - `If we breach these Terms. If you end a plan under clause 16 because of our material breach, the rest of the minimum term is not payable, and we refund any fee you paid for a period after the date the plan ends.`
     - `If we change these Terms. If a change to these Terms would be to your detriment, clause 17 lets you end the plan before the change applies, with no exit fee, and the rest of the minimum term is not payable.`
     (Render `help@growvera.com.au` as a `mailto:` link like elsewhere in the page.)
  4. Clause 6: add after (d) a new `<P>`:
     `(e) 7-Day Enquiry Fix delivery. We deliver the work in the written scope within 7 days after you sign off the scope and give us the access it lists. If an item is late and the delay is not caused by you, we refund the part of the fee the written scope gives for that item. This is in addition to your rights under the Australian Consumer Law.`
  5. Clause 16: add a third `<P>` at the end:
     `Ending the engagement does not change what you have already paid for. If you end it because of our breach, clause 6(d) applies and the rest of any minimum term is not payable. If we end it for a reason other than your breach, the rest of any minimum term is not payable either.`
  6. Clause 17: replace the whole paragraph with two `<P>`s:
     `We may update these Terms by posting a new version on this page and changing the date. If a change affects a plan you already have, we email you at least 30 days before it applies to you.`
     `A change that is to your detriment does not apply to a plan you already have during its minimum term unless you agree in writing. After the minimum term, it applies from your first monthly renewal at least 30 days after our email, and you can end the plan before then with no exit fee (clause 6(d)). A change never reduces the price, refund rights or consumer guarantees of a service you have already paid for, unless the law requires it or you agree. Silence is not agreement to a change that reduces a right you already have.`
  7. Do not change `LEGAL_UPDATED` (step S7 does it) or any other clause.
- **Done when:** the seven edits are in the file exactly; `npx tsc --noEmit -p .` passes; `npm run seo:check` passes; no new `guarantee` wording other than `consumer guarantee(s)` / `guarantees that cannot be excluded` (the existing negative "does not guarantee" lines are allowlisted in `claims.ts` and stay); cross-references read correctly (3(b) → 6(d), 6(d) → 16 and 17, 16 → 6(d), 17 → 6(d)).

## S4. Disclaimer (builder)

- **Files:** `src/app/disclaimer/page.tsx` only.
- **What:** in section 7 "Consumer rights", replace the paragraph with two `<P>`s:
  - `Prices are in Australian dollars (AUD), and no GST is added. Our services come with guarantees that cannot be excluded under the Australian Consumer Law. If a service fails one of those consumer guarantees, you keep your right to a remedy, including a refund where the Australian Consumer Law provides one. Nothing on this page changes that right.`
  - `If you have a problem with a service, contact us at help@growvera.com.au (mailto link). Clause 12 of the Terms of Service (Link to /terms) sets out those consumer rights, clause 6 sets out the refunds and cancellation terms for paid plans, and clause 6(b) says how to raise a problem. Apart from those, this page does not promise a refund within a set number of days, a refund because you are not happy, or a refund because of how often an assistant names you.`
  Also in section 5, replace `It is not a promise of a refund if a measurement changes or stays the same.` with `A measurement changing or staying the same does not, by itself, give a right to a refund.`
- **Done when:** edits exact; `npx tsc --noEmit -p .` and `npm run seo:check` pass; no other section changed.

## S5. Legal-check pack (re-scoped: written by Opus, 12 Dec)

- **Files:** new `docs/legal/2027-01-legal-check.md`, new `docs/legal/README.md`.
- **What:** Opus supplies the question list and analysis. The builder inserts, under each question, the exact current wording from the named source files (quoted, with `path:line`). See the spec handed to the builder.
- **Done when:** every question has the current wording quoted with a correct `path:line`, a "Question for the lawyer" line and a "What we'd change if the answer is no" line; the "not legal advice" notice is at the top; no personal email, phone or secret appears.

## S6. Privacy Policy rewrite (re-scoped: written by Opus from the coordinator's stack list, 12 Dec; graded by a checker)

- **Files:** `src/app/privacy/page.tsx` only.
- **What:** exact text supplied by Opus once WS4 posts its final stack. Keeps the phrases `If we contact your business first` and `our software finds it on your own website` (checked live by `pipeline/leadgen/send.ts`). Drops the phone line, adds retention periods, prospect rights, evidence kept per address, the refusal check, the approval rule and the consented response test.
- **Done when:** text exact; both phrases present; `seo:check`, `next build` and `seo-html-check` pass.

## S7. Dates, internal docs, handoff (builder)

- **Files:** `src/components/LegalDocument.tsx` (`LEGAL_UPDATED` only), `docs/growth/law-check.md`, `docs/data-deletion.md`, `docs/handoffs/chrome-tasks.md` (append a `## WS3` section only).
- **What:** set each changed page's date to the day its wording last changed; law-check.md gets a dated "Update 12 Dec 2026 (WS3)" section summarising the research findings and pointing to the pack; data-deletion.md gets D1 steps alongside Airtable and fixes the "clause 14" reference to "section 8"; chrome-tasks gets the Stripe dashboard steps (upcoming renewal events = 7 days; add `invoice.upcoming` to the webhook endpoint).
- **Done when:** `seo-html-check` date check passes after `next build`; docs read correctly; nothing outside the named sections changed in chrome-tasks.md.
