# GrowVera Google Business Profile: proposed edit list

Status: proposal for owner approval, 13 Dec 2026. The profile is not connected yet, so every "Current value" is "to audit". Nothing here has been entered into Google.

## Risk accepted by the owner (read first)

Owner decision, 13 Dec 2026: set up as a service-area business with the address hidden, using postcode 2170 NSW for verification only. Meetings are by video (Google Meet).

Google's eligibility rule for Business Profiles requires in-person contact with customers (at the business location or at the customer's location). Video calls do not count. GrowVera does not meet that rule as written, so the profile can be **suspended** at verification or later, including after it goes live. The owner has accepted that risk. Consequences to expect: a suspension notice, a reinstatement request that may fail, and any reviews collected on the profile being lost with it. The description below does not claim in-person visits, an office or a shopfront, because a false claim would raise the risk and breaks GrowVera's own claims rules.

## Edit table

| # | Field | Current value | Proposed value | Notes |
|---|---|---|---|---|
| 1 | Business name | to audit | `GrowVera` | Exactly this. No keywords, no suburb, no tagline (keyword names are a common suspension reason). |
| 2 | Primary category | to audit | Marketing agency | Closest real GBP category. Category ID: to confirm via the GBP category search once connected. |
| 3 | Secondary categories (max 2) | to audit | Internet marketing service; Marketing consultant (optional) | Both fit the work (marketing, enquiry follow-up, Business Profile and review work). Category IDs: to confirm via the GBP category search once connected. "Website designer" is not proposed: /pricing and plans.ts sell enquiry-path fixes (tap-to-call, quote button, form testing), not website design or builds. Do not choose any solar or HVAC category; that would present GrowVera as an installer. |
| 4 | Address | to audit | Hidden (service-area business). Postcode 2170 NSW used for verification only. | Answer "No" to "add a location customers can visit". Never publish a street address. |
| 5 | Service areas (up to 20) | to audit | 1. Greater Sydney 2. Liverpool 3. Fairfield 4. Parramatta 5. Blacktown 6. Penrith 7. Campbelltown 8. Camden 9. Sutherland Shire 10. The Hills Shire 11. Central Coast 12. Wollongong 13. New South Wales 14. Australia | Greater Sydney first, then LGAs and regions within reach of Liverpool 2170, then state and country if Google allows. Google may restrict service-area reach (distance from the business location, or number or type of areas), and the UI may reject the wide entries. The final list is confirmed in the UI. Up to 20 are allowed, 14 proposed. |
| 6 | Phone | to audit | 02 8776 6399 | Matches `SITE.phone` in src/lib/site.ts. Inbound business line. |
| 7 | Website | to audit | `https://www.growvera.com.au/` | Plain URL recommended for now. A UTM such as `?utm_source=gbp&utm_medium=organic` would only show up in analytics once analytics exists, and /privacy says the site uses no analytics. Add the UTM later if analytics is introduced. |
| 8 | Hours | to audit | Monday to Friday, 9:00 to 17:00. Closed Saturday and Sunday. | Owner to confirm he can answer in these hours. |
| 9 | Description | to audit | See "Description" below | 543 characters, limit 750. Claims check passed. |
| 10 | Services | to audit | See "Services" below | Mirrors /pricing from src/lib/plans.ts. |
| 11 | Social profiles | to audit | LinkedIn: `https://www.linkedin.com/in/basem-morkos/` | From `socialLinks` in src/content/proof.ts. It is the founder's personal LinkedIn (no company page exists in the repo); the owner may prefer to create a GrowVera company page first. GitHub (`https://github.com/Th3Kasa`) is excluded: it is a personal developer profile, not a business presence. |
| 12 | Logo | to audit | 1024x1024 leaf mark on #1A5C3A, supplied by the coordinator, uploaded by Basem | Do not use public/visuals photos (provenance unconfirmed) |
| 13 | Cover photo | to audit | 1920x1080 cover with the wordmark and "Enquiry checks for Australian solar, battery and HVAC installers", supplied by the coordinator, uploaded by Basem | Do not use public/visuals photos (provenance unconfirmed) |
| 14 | Opening Update post | to audit | See "Opening post" below | |
| 15 | Attributes | to audit | Online appointments; Online estimates | Only these, and only if GBP offers them for this category. To confirm against what GBP offers this category. Do not tick "onsite services", "wheelchair accessible entrance" or anything about a premises. |
| 16 | Reviews policy | n/a | See "Reviews policy" below | |

## Description

Proposed text (543 characters, limit 750):

> GrowVera is an online marketing business for solar, battery and ducted air conditioning installers in Australia. We work on how your website, Google reviews and Business Profile turn enquiries into quote requests, and on how unanswered calls and older quotes are followed up. Start with the free Enquiry & Visibility Scorecard: send your business name and suburb and Basem reads it before it is emailed to you. Paid work is set out in a written scope before you pay, in Australian dollars. We work online and meet by video call on Google Meet.

- Claims check: `findBannedClaims` from src/lib/claims.ts returned `[]` (no hits). An earlier wording used "missed calls" and was flagged as a "causal/loss claim", so it now says "unanswered calls".
- No link, no guarantee, no number or client claims, no testimonial, no in-person claim.
- Versus the earlier draft in docs/research/claude-seo/opengmb.md (608 characters): that draft called GrowVera "a Sydney-based service-area business", which reads as a local, visitable business and is the opposite of the owner's online and video position; it also listed tools and work (text-back, tidying a profile) that are not in the same words on /pricing, and ended with a phone and email in the body, which Google may trim. This version says online with video calls, names the audience and the free Scorecard in the plan's own words, drops the email and phone (both are profile fields). It does not mention an office or shopfront: the hidden address already shows that, and saying it outright invites a rejection at verification (coordinator review). It is 65 characters shorter.

## Services

Names, prices and wording come from src/lib/plans.ts and /pricing. Prices are in Australian dollars with no GST added, because GrowVera is not registered for GST (`GST_LINE`). Each description is under 300 characters and passed `findBannedClaims` with `[]`.

| Service | Price | Description | Chars |
|---|---|---|---|
| Enquiry & Visibility Scorecard | Free (A$0) | Send your business name and suburb. Basem checks your website's enquiry path and your Google rating and review count next to nearby installers, then emails you the Scorecard. Free. | 180 |
| Stop the Leaks | A$990 one-off | One-off work on the problems your Scorecard found, with the work list agreed in writing before you pay. A$990 one-off. Prices in Australian dollars, no GST added. | 162 |
| Never Miss a Job | A$1,350 a month | Monthly work on how enquiries and sent quotes are followed up, on your Google reviews and profile, and one new local page each month. A$1,350 a month, 3-month minimum. | 167 |
| Pipeline | A$2,450 a month | Everything in Never Miss a Job, across every lead source and a wider territory: older quotes followed up, more local pages each month and tracking across your suburbs. A$2,450 a month. | 184 |

Re-check plans.ts and /pricing immediately before entering these. If the Scorecard name variant in src/lib/freeCheck.ts changes (`SCORECARD_NAME`), update the first row.

## Logo and cover

GBP requirements: logo square, 250x250 to 5120x5120 px (square recommended); cover photo 1024x576 px or larger, 16:9. Pixel sizes below were measured with a script.

**Decision (coordinator review, 13 Dec 2026):** use the coordinator-supplied logo (1024x1024) and cover (1920x1080), uploaded by Basem. The measurements below are kept for reference only; do not use the public/visuals photos.

| File | Size (px) | Meets requirement? |
|---|---|---|
| public/favicon.svg | vector, 32x32 viewBox, green square with "GV" | Square brand mark, but too small as-is. Render to a 1024x1024 PNG (not done here) and it would qualify as the logo. This is the recommended logo. |
| public/favicon.ico | 16x16 | No. Far below 250x250. |
| public/sig/logo-static.png | 572x168 | No. Not square and under 250 px tall. |
| public/sig/v3/logo.png | 382x112 | No. Not square and under 250 px tall. |
| public/sig/v3/rail-badge.png | 68x92 | No. |
| public/founder/basem-2026-12-v2.webp | 1000x1000 | Meets the logo size and is square, but it is a personal photo, not a brand mark. Better used as a general profile photo (the checklist wants 10 photos eventually), not as the logo. |
| public/visuals/solar-battery-home.jpg | 1920x1280 (3:2) | Meets the cover minimum. Needs a 16:9 crop (for example 1920x1080). Not 16:9 as it stands. |
| public/visuals/hvac-condenser-side-path.jpg | 1920x1280 (3:2) | Same as above. |

Unverified: whether the two public/visuals photos are original or licensed images of real GrowVera work. They must not suggest GrowVera installed anything. If their provenance is unclear, make a plain brand cover (green #1A5C3A with the name) instead. The cover must not be a stock "team" or "office" image.

## Opening post

Type: Update ("What's new"). Button: Learn more, linking to `https://www.growvera.com.au/audit`. 393 characters (limit 1,500), about 65 words. Claims check: `findBannedClaims` returned `[]`. The post is deliberately under the 80 to 120 word target because the Scorecard line is the only call to action and padding it would add claims.

> GrowVera is now on Google. We help Australian solar, battery and ducted air conditioning installers with how enquiries are handled: the website enquiry path, unanswered calls and older quotes. We work online and meet by video call. The free Enquiry & Visibility Scorecard starts with your business name and suburb. Basem reads it before it is emailed to you. Tap Learn more to ask for yours.

## Reviews policy

- Real clients only, after real paid work. No reviews from friends or family. No reviews from staff, the owner's contacts or anyone who has not been a client.
- No incentives of any kind: no discounts, gifts, free work or entry to anything.
- No gating: never ask only the people expected to be happy, never screen first and send only the satisfied to Google. Ask every client.
- Asking method, taken from src/app/google-reviews-for-installers/content.ts: ask at the end of the final video call, then send the Business Profile review link the same day with the same message to every client: "Hi [name], thanks for working with GrowVera. If you have a moment, an honest Google review helps other installers decide. Here's the link: [review link]. Thanks, Basem." (Wording adapted from the installer template for GrowVera's own clients; the claims checker has not been run on it because it is a message to clients, not profile copy.)
- Reply to every review calmly and with facts, within the week. Never offer anything in exchange for changing or removing a review.
- Until there is a real client, there are no reviews, and none are asked for.

## Site schema change to match

In src/lib/site.ts, the Organization currently has `areaServed: { "@type": "Country", name: "Australia" }` (line 215). The proposal is to make it match the service-area list, with no address or street data anywhere:

```json
"areaServed": [
  { "@type": "AdministrativeArea", "name": "Greater Sydney" },
  { "@type": "AdministrativeArea", "name": "Central Coast, New South Wales" },
  { "@type": "AdministrativeArea", "name": "Wollongong, New South Wales" },
  { "@type": "State", "name": "New South Wales" },
  { "@type": "Country", "name": "Australia" }
]
```

The Country entry stays so the Organization remains accurate for the national audience. The individual LGAs are left out on purpose: the GBP list holds them, and listing 12 areas in schema would only add upkeep. Do not add `address`, `streetAddress`, `postalCode` or `geo`. The `Service` node at line 233 and the contactPoint `areaServed: "AU"` at line 210 are not part of this proposal; say if they should change too. This file is not edited by this task.

## Approve with yes

Reply **yes** to approve the whole list above as written, or list the row numbers to change.

Note: edits to the address or service area after verification can trigger Google re-verification, and can put the profile into review or suspend it. Make those edits once, after approval, not piecemeal.
