# 7-Day Enquiry Fix: delivery checklist

Plan id `overhaul`. One-off. The plan name, price and deliverables live in `src/lib/plans.ts` (`PUBLIC_PLANS`, `PLAN_MATRIX`). If this file and `src/lib/plans.ts` disagree, `src/lib/plans.ts` wins: fix this file.

Rules for every item:

- Work only from the written scope the client agreed before paying.
- Nothing goes live until the client approves the exact wording in writing (Terms clause 3). Save that approval with the job notes.
- No passwords. Access comes by invite only (see `ops/onboarding/`).
- Client customer data stays in the client's systems (Terms clause 10).

"Manual" means there's no tool or repo command for it today.

## What the client provides (from the onboarding PDF)

| Item | Status in the PDF |
|---|---|
| Google Business Profile: invite help@ as Manager | Required |
| Website: invite help@ as a user | Required |
| Services they want more of, and suburbs they cover | Required |
| Logo and a few job photos, customer details out of shot | If in scope |

## 1. Tap-to-call and a quote button above the fold on core pages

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

## 2. One-time Google Business Profile clean-up

PLAN_MATRIX: "Google Business Profile: one-time clean-up".

- **Client provides:** Manager access to the profile.
- **Steps:**
  1. Record the profile as found: categories, services, service area, hours, phone, website link, description and photos. Screenshot it.
  2. List the fixes: wrong or missing categories, an empty service list, a mismatched phone or website, missing hours, a thin description.
  3. Draft the new text and send it for written OK.
  4. Apply the changes. Note that Google may hold some edits for review.
  5. Check the live profile a few days later. Note anything Google rejected or changed back.
- **Tools:** the Google Business Profile manager screens. The Scorecard reads public profile facts through the Places API (`lookupPlace` in `pipeline/aeo/technical.ts`, which needs `GOOGLE_PLACES_API_KEY`).
- **How often:** once.
- **Done when:** every agreed fix is live or logged as held by Google, with before and after screenshots.
- **Measured by:** before and after screenshots, plus the Places API facts from a re-run Scorecard. Call and website-click counts from the profile's own performance screen can be noted with their date, but they aren't promised.
- **Manual today:** all edits.

## 3. Business details and services tagged so Google can read them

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

## 4. A written 90-day priority action list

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

From `notIncluded` in `src/lib/plans.ts`: ongoing lead follow-up, review requests, new local pages, monthly reporting.
