# Stop the Leaks: delivery checklist
<!-- TODO(WS2): names from WS2 PR; src/lib/plans.ts wins once merged -->

Plan id `overhaul`, public name Stop the Leaks, one-off. The plan name, price and deliverables live in `src/lib/plans.ts` (`PUBLIC_PLANS`, `PLAN_MATRIX`). If this file and `src/lib/plans.ts` disagree, `src/lib/plans.ts` wins: fix this file.

Rules for every item:

- Work only from the written scope the client agreed before paying.
- Nothing goes live until the client approves the exact wording in writing (Terms clause 3). Save that approval with the job notes.
- No passwords. Access comes by invite only (see `ops/onboarding/`).
- Client customer data stays in the client's systems (Terms clause 10).

"Manual" means there's no tool or repo command for it today.

## Delivery target

The checklist below is run against the delivery target in WS2's wording. It comes from `origin/claude/ws2-offer-scorecard` (`plans/2027-launch/ws2-steps.md`) and is not yet on this branch:

> Delivery guarantee: the agreed work list is delivered within 7 days of scope sign-off, on time or we refund the late part.

## What the client provides (from the onboarding PDF)

| Item | Status in the PDF |
|---|---|
| Google Business Profile: invite help@ as Manager | Required |
| Website: invite help@ as a user | Required |
| Services they want more of, and suburbs they cover | Required |
| Logo and a few job photos, customer details out of shot | If in scope |
| Missed-call text-back account in their name, and phone access to set call forwarding | Required for Stop the Leaks; not yet in the PDF |

## 1. Missed-call text-back set up on a tool in your name

- **Client provides:** an account on a text-back tool in their own name and card, and phone access to set call forwarding on their business number.
- **Steps:**
  1. Confirm the client's business number, its carrier, and whether it is a mobile, a landline or a cloud phone system.
  2. The client signs up for the chosen tool in their own name, then invites help@ as a user if the tool allows it. Never collect passwords.
  3. Draft the text-back message. Keep it factual: business name, "sorry we missed your call", the job, the suburb and how urgent it is, plus licence number or ABN. No offer and no link. Get the client's written OK.
  4. The client sets conditional forwarding (no answer, busy, unreachable) to the tool's number, with the ring time agreed. We give the carrier steps and the client dials the code.
  5. Test from a mobile that isn't on the team: let the call go unanswered, then confirm the text arrives and a reply reaches the team. Test a withheld-number call, which can't be texted: confirm it goes to voicemail and that someone calls back by hand. Log each result.
- **Tools:** the client's text-back tool. [missed-call-text-back.md](./missed-call-text-back.md) lists the options, the carrier forwarding codes and the Sender ID position. Prices there are unverified: check the vendor's pricing page at sign-up.
- **How often:** set-up once. Totals each month after that.
- **Done when:** forwarding is set, the three test calls are logged, a test text arrived, a reply reached the team, and the written OK is on file.
- **Measured by:** monthly totals from the tool's dashboard (texts sent, replies received), with the date. No reply rate is promised.
- **Manual today:** all of it. The tool does the texting once set up.

## 2. Tap-to-call and a quote button above the fold on your core pages

PLAN_MATRIX: "Tap-to-call and quote button fixed on core pages".

- **Client provides:** website user access, the phone number to show, and where quote requests should go (email or form).
- **Steps:**
  1. List the core pages from the Scorecard: home, the main service pages and the contact page.
  2. Open each on a phone-sized screen. Note whether a tap-to-call link (`tel:`) and a quote button show without scrolling.
  3. Draft the change for each page: button text, link target and position.
  4. Send the drafts to the client and get the written OK.
  5. Make the changes on the client's platform.
  6. Test on a phone: the call link dials and the quote form submits. Ask the client to confirm a test enquiry arrived.
- **Tools:** the client's website editor. The Scorecard's site checks in `pipeline/aeo/technical.ts` (`checkSite`) can be re-run with `npm run aeo -- --name "…" --suburb "…" --trade "…" --website …` to compare before and after.
- **How often:** once.
- **Done when:** every core page shows both controls without scrolling on a phone, a test call and a test enquiry worked, and the written OK is on file.
- **Measured by:** before and after screenshots and the re-run check. On the client's own site, tag the quote button's thank-you page or form with `?utm_source=` values in their analytics if they have it. `src/lib/attribution.ts` records sources only for GrowVera's own forms, not client sites.
- **Manual today:** all of it except the re-run check.

## 3. Enquiry form tested end to end, so every enquiry reaches a phone you check

- **Client provides:** website user access, and the phone or inbox they check for enquiries.
- **Steps:**
  1. List every enquiry form on the core pages: contact, quote and any landing-page form.
  2. Submit one labelled test enquiry through each form. Write "TEST" in the name field and say it is a test in the message.
  3. Confirm each test reaches the inbox or phone the client checks. Note the time it arrived and whether it was seen.
  4. If a form fails, draft the fix, get the written OK, make the change, and submit a new test.
- **Tools:** the client's form settings. No GrowVera tool reads client forms.
- **How often:** once, and again after any form change.
- **Done when:** every form's test reached a phone or inbox the client checks, and the times and results are logged.
- **Measured by:** the log of test submissions, with the date, time and result for each form.
- **Manual today:** all of it.

## 4. Google Business Profile clean-up and a suspension-risk check, with a reinstatement playbook

PLAN_MATRIX: "Google Business Profile: one-time clean-up".

- **Client provides:** Manager access to the profile.
- **Steps:**
  1. Run the suspension-risk check in [gbp-suspension-risk.md](./gbp-suspension-risk.md) before any edit. Record each answer with the date.
  2. Record the profile as found: categories, services, service area, hours, phone, website link, description and photos. Screenshot it.
  3. List the fixes: wrong or missing categories, an empty service list, a mismatched phone or website, missing hours, a thin description.
  4. Draft the new text and send it for written OK.
  5. Apply the changes. Note that Google may hold some edits for review.
  6. Check the live profile a few days later. Note anything Google rejected or changed back.
- **Tools:** the Google Business Profile manager screens. The Scorecard reads public profile facts through the Places API (`lookupPlace` in `pipeline/aeo/technical.ts`, which needs `GOOGLE_PLACES_API_KEY`). If a suspension happens, follow the reinstatement playbook in [gbp-suspension-risk.md](./gbp-suspension-risk.md).
- **How often:** once, plus the risk check before any later edit.
- **Done when:** the risk check is recorded with its date, and every agreed fix is live or logged as held by Google, with before and after screenshots.
- **Measured by:** before and after screenshots, plus the Places API facts from a re-run Scorecard. Call and website-click counts from the profile's own performance screen can be noted with their date, but they aren't promised.
- **Manual today:** all edits.

## 5. Business details and services tagged so Google can read them

PLAN_MATRIX: "Business details tagged for Google".

- **Client provides:** website user access. The business name, address or service area, phone, hours and services exactly as they appear on the Google profile.
- **Steps:**
  1. Run the site check. `checkSite` reports which schema.org types the site already has.
  2. Draft LocalBusiness (or the closest trade type) JSON-LD with name, phone, address or area served, hours, URL and services. Match the Google profile exactly.
  3. Get the client's written OK on the facts (not the code).
  4. Add the markup through the site's settings, an SEO plugin or a code-injection box.
  5. Test it with Google's Rich Results Test and the Schema Markup Validator. Fix any errors.
- **Tools:** `npm run aeo` (site check), and Google's free testing tools.
- **How often:** once.
- **Done when:** both validators pass on the core pages and the facts match the profile.
- **Measured by:** validator results saved with the date.
- **Manual today:** writing and adding the markup.

## 6. A review link in your name, ready to send after each install

- **Client provides:** Manager access to the profile, and the written OK on the request message.
- **Steps:**
  1. Copy the short review link from the client's Google Business Profile.
  2. Draft a short request message with the link. Ask every finished-job customer, not a chosen few. No incentive and no gating.
  3. Get the client's written OK on the exact wording.
  4. Save the approved message and link in the client's job tool, ready to send after each install.
- **Tools:** the Google Business Profile, and the client's job tool.
- **How often:** set-up once. The message is sent after each install.
- **Done when:** the link and the approved message are saved in the client's tool, and the written OK is on file.
- **Measured by:** the requests sent from the client's tool, if they keep a count. GrowVera does not promise review numbers or timing.
- **Manual today:** all of it.

## 7. A quote follow-up script for day 2, 7 and 14 after a quote

Added 15 Dec 2026 (owner decision D3, `docs/research/2026-12-growvera-differentiation-strategy.md` section 3.1).

- **Client provides:** which job software they use, and the written OK on the wording.
- **Steps:**
  1. Draft three short messages (call or SMS) for day 2, day 7 and day 14 after a quote is sent. Each names the job, offers to answer questions, and gives one way to reply. No pressure, no urgency words, no price claims.
  2. For battery quotes, add one plain line pointing to the official rebate dates, linked to the government source. No savings or payback claims.
  3. Check the wording against `src/lib/claims.ts`.
  4. Get the client's written OK on the exact wording.
  5. Paste the approved messages into the job software's own quote reminders where it has them (ServiceM8, Simpro, AroFlo, Tradify's quote reminders). If it has none, hand them over as a one-page script for the team.
- **Tools:** the client's job software. No GrowVera tool.
- **How often:** once, at handover. Running the follow-up each month is part of Never Miss a Job.
- **Done when:** the approved script is saved in the client's tool or handed over, and the written OK is on file.
- **Measured by:** not measured in this plan.
- **Manual today:** all of it.

## 8. A written 90-day priority action list

PLAN_MATRIX: "Written action list: 90-day plan".

- **Client provides:** nothing new.
- **Steps:**
  1. Start from the Scorecard findings and what this job fixed.
  2. List what's left, in priority order. For each item give what it is, why it matters, who can do it and a rough effort.
  3. Mark which items a monthly plan would cover and which the client can do alone. No pressure to buy.
  4. Check it against `src/lib/claims.ts`: no promised results, rankings or timelines.
  5. Send it as a PDF or email.
- **Tools:** none. Manual.
- **How often:** once, at handover.
- **Done when:** sent, and the client confirms receipt.
- **Measured by:** not measured; it's a document.
- **Manual today:** all of it.

## Handover

- Send a short summary: what changed, links to the before and after screenshots, and the action list.
- Remind the client of the credit rule (`OVERHAUL_CREDIT_LINE` in `src/lib/plans.ts`) once, with no pressure.
- Remind the client they can remove our access now from the same screens.

## Not included

From `notIncluded` in `src/lib/plans.ts`: ongoing lead follow-up, review requests, new local pages, monthly reporting. "Review requests" here means sending them for the client each month; item 6 only sets up the client's own review link and message. <!-- TODO(WS2): narrow notIncluded to "ongoing review requests" in src/lib/plans.ts -->

