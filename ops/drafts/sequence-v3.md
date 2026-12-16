# Cold email sequence v3 (template `site-cold.v3`)

Draft for Basem's approval, 16 Dec 2026, written to the owner's pivot brief (`docs/plans/2026-12-lead-offer-pivot.md` §1, §2.2, §3, §6) through the `growvera-copy` skill. Replaces the Scorecard-only offer of `sequence-v2.md`, which stays as it is. Nothing here is sent. Basem approves the first 3 prospects' sequences before sending is automatic (`pipeline/leadgen/gates.ts`), and `LEADGEN_AUTOSEND` stays owner-gated.

The skill's plan prices and old offer facts (Stop the Leaks, the leak-fix plans) are dropped. No cold email quotes a price.

Rules every variant keeps (as v2, plus the offer wording):
- Plain text, from Basem, three emails over about 10 days (day 0, day +3, day +8 on the business-day schedule in `schedule.ts`).
- One checkable finding per email, filled by code from the stored check (`Lead.site.signals`). The model writes no sentence of its own: v3 has no reworded line. Every date, domain, number and amount must already be in stored data or in "Constants the code must allow" below (`findingMatchesData`), or the draft is held.
- No link in the body. The only link is the unsubscribe link. The Scorecard goes out on reply.
- Subject 2-4 words, lowercase, matches the body. No fake "re:".
- No turnaround time for the Scorecard, in any email or reply note (delivery is held). Just reply "yes" carries no timing.
- Only the stored finding is stated as fact about the prospect. No interpretation of what it means for their business.
- Each body at most 130 words (`outreach:lint` counts it). Australian English, no em dashes.
- Offer wording is only: "10 booked quote visits in 60 days, free until they're counted", with "no guarantee" wherever the trial is mentioned. The trial is never stated as always open (pivot §4). Never promise or imply visits, jobs or revenue.
- No prices, client counts, proof, competitor names, urgency or countdown. No numbers about their business that we did not observe.
- Footer unchanged from v2 (below).

Placeholders: `{business}`, `{domain}`, `{date}` (day of the check), `{seen}` (day the address was seen), `{page}`, `{phone}` (as v2).

## Email 1 (step 0)

Email 1 says who is writing and what GrowVera does, in one short sentence, then states one stored finding as fact, then makes one ask: the free Scorecard. The finding maps to Scorecard v3 section 3, "trust before the click" (tap-to-call and quote button on a phone).

Only the stored finding is stated as fact, and nothing else is said about the prospect's site, visitors, trust or enquiries. No variant says what a visitor "has to" do or "decides".

The Scorecard line describes section 4 as arithmetic with stated assumptions, not a forecast.

### Finding: no tap-to-call link (`no_tel_link`)

Subject: `{domain} on a phone`

```
Hi {business} team,

I'm Basem from GrowVera. We help solar, battery and HVAC installers reply to homeowner enquiries fast and book quote visits.

I checked {domain} on a phone on {date}. The number on the home page, {phone}, is plain text, not a tap-to-call link.

Want a free Scorecard? I do it by hand: how fast you reply to a test enquiry (with your OK), who's advertising near you, how your site and reviews look on a phone, and the arithmetic for 10 booked quote visits (assumptions shown, not a forecast). Just reply "yes".
```

When no number is shown on the home page, the finding sentence is: "The home page has no tap-to-call link."

### Finding: no enquiry form (`no_enquiry_form`)

Subject: `{domain} quote form`

```
Hi {business} team,

I'm Basem from GrowVera. We help solar, battery and HVAC installers reply to homeowner enquiries fast and book quote visits.

I checked {domain} on {date} and couldn't find a quote or enquiry form on the home page.

Want a free Scorecard? I do it by hand: how fast you reply to a test enquiry (with your OK), who's advertising near you, how your site and reviews look on a phone, and the arithmetic for 10 booked quote visits (assumptions shown, not a forecast). Just reply "yes".
```

Nothing follows the finding sentence: no general or interpretive line, and the model adds no sentence of its own. Lint word counts are below the 130 limit for both findings.

### Tier A (hand-picked): replace the last paragraph

```
I recorded a 90-second walk-through of what I saw on {domain}. Want me to send it? Just reply "yes".
```

Only once the recording exists for that prospect. The link goes in the reply, never in the cold email. (Unchanged from v2.)

## Email 2 (step 1, day +3)

Email 2 is a second stored site finding or a short bump only, plus the dated rebate line for solar. The v2 "asked {assistant}" variant is dropped entirely, and no v3 email mentions an AI-answers check (Scorecards are held).

`{rebateLine}` is the `REBATE_LINES` mechanism in `pipeline/leadgen/sequence.ts`: sent only to solar and battery installers (it is the federal battery rebate), only while its date is in the future, "announced", dated, source recorded in `docs/research/2026-12-ws4-au-cold-email.md`. It is a stated fact, not a deadline or urgency, and nothing around it says "act before". It stays in its own paragraph, separated from the ask by the "What we do" line, and is never tied to the Scorecard or the trial. With no current line (or HVAC, unless a state upgrade-discount line is recorded with its source) the paragraph is left out.

### If a second stored site finding exists

Subject follows that finding's rule from email 1.

```
Hi {business} team,

One more thing from the same check on {date}. {fact}

{rebateLine}

What we do, in one sentence: we run Meta ads in your own ad account, you pay Meta directly, and we set up the instant reply and booking.

If that's useful, I'll send the free Scorecard first. Just reply "yes".
```

`{fact}` is the finding sentence only (the no_tel_link or no_enquiry_form fact, as in `findingParts` `second` text), with no interpretive sentence added. Lint: 108 words with the solar rebate line.

### Else, a short bump

Subject: same as email 1 (reads as the same thread).

```
Hi {business} team,

A quick follow-up on my note about {domain}, checked on {date}. Sites change, so it may already be sorted.

{rebateLine}

What we do, in one sentence: we run Meta ads in your own ad account, you pay Meta directly, and we set up the instant reply and booking.

If you'd like the free Scorecard, just reply "yes".
```

Lint: 103 words with the solar rebate line.

## Email 3 (step 2, day +8): numbered breakup

Email 3 does one thing: the numbered breakup. No rebate line, no finding. Subject: `last one from me` (both variants).

Pivot §4 gates trial places, so the trial is never stated as always open. There are two variants. The code chooses with a flag the next step adds (suggested name `trialPlaceOpen` on `SequenceOptions`, default `false`):

- **Places open** (`trialPlaceOpen === true`): used only when the code says a trial place is open. Basem sets it; it stays false until the Terms update is live (places 1 and 2) or D1 and PR #112 run (places 3 to 5).
- **No places open** (default, flag false or unset): the safe variant. Any doubt means this one.

### Variant: places open

```
Hi {business} team,

Last email from me about {domain}.

Places are limited; I'll tell you if one is open. The free trial is 10 booked quote visits in 60 days, free until they're counted. No guarantee.

Reply with a number and I'll take it from there:
1 - send me the free Scorecard
2 - tell me about the free 10-visit trial
3 - stop emailing me
```

Lint: 87 words.

### Variant: no places open (default)

```
Hi {business} team,

Last email from me about {domain}.

Reply with a number and I'll take it from there:
1 - send me the free Scorecard
2 - not now, try me in a few months
3 - stop emailing me
```

Lint: 61 words. The trial is not mentioned.

### Reply handling (`pipeline/leadgen/replies.ts`)

`replies.ts` must map a bare "2" per variant, so the reply handler needs to know which email 3 variant that lead was sent (store it on the sequence step or the draft metadata).

| Reply | v2 | v3 places open | v3 no places open (default) |
|---|---|---|---|
| "1" | yes (v2 promised a Scorecard turnaround) | yes, Basem is alerted. No turnaround time is stated or promised anywhere in v3 while Scorecard delivery is held | same as places open |
| "2" | not now, sequence stops | `"trial"`: wants the trial, alerts Basem, `needsCheck: true` | `"not_now"`: unchanged v2 behaviour, sequence stops |
| "3" or "no" | unsubscribe the same day | unchanged | unchanged |
| anything unclear | treated as an opt-out, shown to Basem | unchanged | unchanged |

What `replies.ts` must change: `ONLY_TWO` (line 11) currently returns `{ kind: "not_now", needsCheck: false }` at line 29. Keep that for the default variant. For the places-open variant a bare "2" must return `{ kind: "trial", needsCheck: true }`. Add `"trial"` to `ReplyKind` (`types.ts` line 115), include it in the alert list (`provider.ts` line 289) and the SLA list (`replies.ts` line 68), and keep it out of `treatAsOptOut`. Never map a places-open "2" to `"yes"`, because Basem could not tell a Scorecard yes from a trial request. The free-text `NOT_NOW_WORDS` branch stays for people who write "not now" in either variant.

## Footer (every email, unchanged from v2)

```
I found this address on your website's {page} page on {seen}.

Name: Basem
Legal name: {legal name, src/lib/sender.ts}
ABN: 50 329 139 726
Phone: {SENDER_PHONE}
Reply "no" and I'll stop emailing you, or unsubscribe: {{unsubscribe_url}}
```

## Constants the code must allow

`findingMatchesData` rejects any number of 2+ digits, date, `$` amount or domain not in stored data. v3 copy adds these, to go in `gateExtras()` in `pipeline/leadgen/sequence.ts` for every tier and email:

| Token | Where used | Source |
|---|---|---|
| `10` | email 1 ("10 booked quote visits"), email 3 places-open variant (trial sentence, "10-visit") | pivot §1 P2, §3 |
| `60` | email 3 places-open variant only ("in 60 days") | pivot §1 P2 |
| `90` | Tier A walk-through only | v2 constant, unchanged |
| the `REBATE_LINES` dates (1 March 2027, 1 April 2027) | email 2 `{rebateLine}` (moved from email 3) | v2, unchanged |
| `{seen}` date | footer | v2, unchanged |

Single digits (the "1 - ", "2 - ", "3 - " menu, "Meta") are not checked by the gate. No dollar amount appears anywhere. "10-visit" matches the `10` token because the number regex splits on the hyphen. `60` is only needed for the places-open variant, so a default-variant draft that contains `60` is not expected.

Code changes `sequence.ts` needs (not made here):
- `SEQUENCE_TEMPLATE = "site-cold.v3"` and the new `OFFER` constant.
- The intro sentence and Scorecard line in email 1, with no model-reworded sentence: `findingParts` keeps only the finding sentence, and its general and interpretive sentences are removed.
- `{rebateLine}` placed in email 2 (both the second-finding and bump bodies), and removed from email 3.
- The one-sentence offer line in email 2.
- Two email 3 bodies chosen by a new `trialPlaceOpen` flag on `SequenceOptions` (default false), and the chosen variant stored with the step so `replies.ts` can map "2".
- Removal of the AI-check branch of email 2 (`usableAi`, `AiFinding`, the `asked {assistant}` subject), so email 2 is a second finding or the bump only.

## Claims gate (WS2-approved, src/lib/offerSentences.ts)

I ran every offer sentence below through `findBannedClaims` (see the lint result in the build notes). None is blocked today. WS2 has approved the sentences marked "approved: NAME" and they live in `src/lib/offerSentences.ts`. `pipeline/leadgen/sequence.ts` imports those constants, so copy changes go through WS2, not this file or the code here.

| Sentence | Used in | Why it might be blocked | Status |
|---|---|---|---|
| "We help solar, battery and HVAC installers reply to homeowner enquiries fast and book quote visits." | email 1 | "fast" and "book quote visits" could read as an outcome or speed promise if reworded. It describes what we do, not a result | approved: OFFER_WHAT_WE_DO |
| "the arithmetic for 10 booked quote visits (assumptions shown, not a forecast)" | email 1 (Scorecard section 4) | Reads as a forecast if reworded. It is feasibility arithmetic with labelled assumptions | approved: OFFER_FEASIBILITY_FRAGMENT |
| "10 booked quote visits in 60 days, free until they're counted" | email 3 places-open | A reworded "results" rule could catch "booked quote visits" as an outcome promise | approved: OFFER_TRIAL_FRAGMENT |
| "Places are limited; I'll tell you if one is open. The free trial is 10 booked quote visits in 60 days, free until they're counted. No guarantee." | email 3 places-open | "guarantee" is banned unless inside "no guarantee" (allowed phrase). Must stay "No guarantee" exactly. "Places are limited" must stay true (pivot §4: at most 5) | approved: OFFER_PLACES_LINE |
| "tell me about the free 10-visit trial" | email 3 places-open, option 2 | Not blocked | approved: OFFER_TRIAL_ASK |
| "not now, try me in a few months" | email 3 default, option 2 | Not blocked. No trial mention | none |
| "we run Meta ads in your own ad account, you pay Meta directly, and we set up the instant reply and booking" | email 2 | Must stay true to pivot P1 and Terms; no outcome claim | approved: OFFER_HOW_IT_WORKS |
| "The government has announced the battery rebate steps down on 1 March 2027 and again on 1 April 2027, subject to regulations being made." | email 2 (`REBATE_LINES`) | Must stay "announced", dated and sourced, never a deadline or "before it's gone" | approved: OFFER_REBATE_LINE (source: OFFER_REBATE_SOURCE) |
| "how fast you reply to a test enquiry (with your OK)" | email 1 | Must not become a time promise. `timing: minutes` and `within N hours` are banned, so never add a speed figure | approved: OFFER_TEST_ENQUIRY_FRAGMENT |
| "who's advertising near you" | email 1 | Not blocked. Describes the hand-checked Ad Library look-up | none, WS3 to check the wording |

## Which finding each email uses, and where its evidence is

| Email | Finding | Evidence |
|---|---|---|
| 1 | `no_tel_link` or `no_enquiry_form` (stated as fact, nothing interpretive) | `Lead.site.signals[].fetchedAt` and page hash, CRM `ProspectLeads` row |
| 2 | the other site finding, or none (bump); solar rebate line | as email 1; `REBATE_LINES` source URL |
| 3 | none (breakup), two variants | none; the variant follows the `trialPlaceOpen` flag |

## For legal-proposals/ws4.md

- No compliance wording changed: source line, sender block and the opt-out line are as v2.
- Email 3 option 2 (places-open variant only) introduces a trial offer in a cold email. Does WS3 want "no guarantee" to be joined by "see terms" or similar? Not added, because it would need a link and the sequence allows only the unsubscribe link.
- The test enquiry in the Scorecard says "(with your OK)". WS3 to confirm that a consented, labelled test enquiry to an installer needs no further wording.
- Scorecard section 2 reads public ad libraries by hand. WS3 to confirm the cold email may mention it without more disclosure.
- Trial places: pivot §4 gates places on Terms clause 20 and D1. The places-open variant says "Places are limited" without a count; WS3 to confirm that is acceptable before it is live.

## Open items

- Pivot §3 lists a fifth Scorecard section (dated hooks). The emails name four sections as briefed; add it if Basem wants.
- Who sets `trialPlaceOpen`, and how: a manual owner-gated setting is assumed. Decided for the next step.

## Checklist

- Facts: no prices, no client counts, no guarantees ("no guarantee" only). ✓
- Proof: only stored, dated observations of their own site. Nothing about their results. ✓
- Spam Act: inferred consent, source line, sender block with ABN, reply "no" plus unsubscribe link, no consent-asking opener, subjects match body. ✓
- Humanized: by hand. Basem's read of the first 3 is the human check.
