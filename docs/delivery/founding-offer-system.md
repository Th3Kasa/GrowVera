# Founding Offer delivery system

Status: draft for owner review. Research checked 16 Dec 2026. Nothing in this document has been signed up for, purchased or sent.

Currency: where a vendor prices in USD, AUD figures use A$1 = US$0.65 (about A$1.54 per US$1), the approximate spot rate in early to mid December 2026 ([FRED EXUSAL](https://fred.stlouisfed.org/series/EXUSAL), [FXStreet](https://fxstreet.com/news/aud-usd-price-forecast-downfall-extends-below-06500-as-us-dollar-extends-rally-202612110628), checked 16 Dec 2026). Treat conversions as rounded estimates.

## 1. Summary

The Founding Offer is 3 places: "10 booked quote visits in 60 days" for Australian solar, battery and ducted-HVAC installers. The installer pays ad spend straight to Meta. GrowVera charges nothing until 10 booked quote visits are counted.

The system runs on the client's own accounts and free tiers, so the owner's A$196 total budget is not touched by running costs.

| Layer | Tool | Lives in | Cost to run (typical) |
|---|---|---|---|
| Lead capture | Meta Instant Form (lead ad), Messenger and Instagram DMs | Client's Meta account | Ad spend only, paid to Meta by the client |
| Instant reply | Form completion button, Meta Business Suite automated replies | Client's Meta account | A$0 |
| Booking | Cal.com free account, one event type | Client's Cal.com account | A$0 |
| Confirmation and reminders | Cal.com email confirmations and workflows | Client's Cal.com account | A$0 for email; SMS is paid (see section 3) |
| Counting | Cal.com webhook to GrowVera Worker, D1 store, read-only count page | GrowVera Cloudflare account | A$0 (free tier) |

Three things to know before reading on:

1. Email reminders and confirmations are free. SMS is not free on any Cal.com plan for Australia. Reminders by email only is the default recommendation.
2. Meta's lead-ad follow-up options are thin and partly unverified. The reliable instant reply for form leads is the completion-screen button, not an automatic message.
3. The count store holds no names or contact details, in line with Terms 20(j)-(k) and Privacy L19.

## 2. Flow

Numbered steps:

1. The client's Meta ad (paid to Meta by the client) shows an Instant Form, or the homeowner messages the page or Instagram account.
2. Form leads see the completion screen with a "Book your quote visit" button linking to the booking link with `?source=meta` (slug TBC).
3. Messenger and Instagram DM enquirers get an instant automated reply and keyword/FAQ replies, each containing the booking link.
4. The homeowner opens the Cal.com booking page, picks a time and answers the required questions: suburb, postcode, address. The source field is filled by the URL parameter and hidden.
5. Cal.com sends the email confirmation, and the reminder workflows send reminders 24 hours and 2 hours before.
6. Cal.com posts BOOKING_CREATED, BOOKING_CANCELLED or BOOKING_RESCHEDULED to the Worker at `/api/founding-webhook/<clientId>`, signed with the per-client secret.
7. The Worker verifies the signature, stores date, booking ref, suburb, postcode and salted hashes, classifies the booking, and returns 200.
8. The client reads the count at `/count/<token>` (read-only). Bots use `founding.list / count / exclude / restore / create / pause`.
9. On the 10th counted visit the owner gets an internal notice and emails the client the count (Terms 20(f)).

Text diagram:

```
 Meta ad (client pays Meta)
   |-- Instant Form --> completion screen --[Book your quote visit + ?source=meta]--+
   |-- Messenger / IG DM --> Business Suite auto reply (booking link) --------------+
                                                                                   v
                                                        Cal.com (client account): "On-site quote visit"
                                                        questions: suburb, postcode, address, hidden source
                                                                |                         |
                                              email confirmation + reminders     webhook (HMAC signed)
                                              (24h and 2h before)                       |
                                                                                        v
                                                    GrowVera Worker /api/founding-webhook/<clientId>
                                                                |
                                                      D1: date, ref, suburb, postcode, hashes
                                                                |
                                         /count/<token> (client, read-only)   founding.* agent tools   owner notice at 10
```

Exact event type slug, form field names and webhook payload mapping are TBC and defined in code by another engineer. Placeholders in this document use `<event-slug>`.

## 3. Tools and costs, with sources

All pages checked 16 Dec 2026. "Unverified" means a source did not state it or sources conflicted.

### 3.1 Meta lead ads and Instant Forms

| Item | Finding | Source |
|---|---|---|
| Price of the form | No separate fee found. The cost is ad delivery, billed by Meta to the client's ad account. Cost per lead is not guaranteed. | [About Lead Ads with Instant Form](https://www.facebook.com/business/help/761812391313386) (no fee stated; absence of a fee is an inference) |
| Completion screen | Headline, description, call-to-action button and link. Headline and button text up to 60 characters. | [Create a Lead Ad with Instant Form from Meta Business Suite](https://www.facebook.com/business/help/179258984144385), [Ads Manager version](https://www.facebook.com/business/help/791294492679966) |
| Completion button type "Visit website" with a custom link | Likely, but the exact option label was not confirmed from Meta pages. Verify in the form builder. | Unverified |
| Meta follow-up message to leads | Meta has a help article "Add a Message for Leads to Your Lead ad With Instant Form" ([link](https://www.facebook.com/business/help/314132612401196)). What it sends, on which channel and at what cost was not confirmed. | Unverified |
| Lead email notification | Leads can be delivered by email to Page admins. Pricing not stated. | [Jon Loomer](https://www.jonloomer.com/11-new-meta-lead-ads-features/) (third party), unverified from Meta |
| Higher Intent forms (review screen) | Adds a review step before submit, which reduces junk leads but also volume. | [growwithsakib.com](https://growwithsakib.com/meta-lead-ads/) (third party) |

### 3.2 Meta Business Suite automated replies

| Item | Finding | Source |
|---|---|---|
| Price | Described as free, native tools. Third-party sources only; Meta's own page was not retrieved. | [Lilach Bullock](https://www.lilachbullock.com/meta-business-suite-inbox/), [Graphed](https://graphed.com/blog/how-to-set-auto-reply-in-meta-business-suite) |
| Reply types | Instant reply, away message, FAQ, location, contact, hours; custom keywords desktop only. Works for Facebook Pages and Instagram business accounts. | Same sources; also [Instagram business FAQ](https://business.instagram.com/direct-messaging/faq) |
| FAQ limit | Up to 5 suggested questions, each with a canned answer. | Third-party, unverified from Meta |
| Instant reply frequency | Sent once to a new contact, not repeated in the same conversation. | Third-party, unverified from Meta |
| Length | About 500 characters is a vendor guideline, not a Meta limit. Keep it short. | Unverified |
| Who can set up | Page admin, editor or moderator (one guide). Under the access model in section 6, the client or a partner with Page control sets this up. | Unverified |

### 3.3 Cal.com

| Item | Finding | Source |
|---|---|---|
| Free plan | "Free forever", 1 user, unlimited links and calendar connections, listed with email and SMS notifications, Zapier and Make integrations, Stripe and PayPal. | [cal.com/pricing](https://cal.com/pricing) |
| Teams | US$12 per user per month billed yearly (US$16 monthly), about A$18 and A$25. 14-day trial. | [cal.com/pricing](https://cal.com/pricing) |
| Organizations | US$28 per user per month yearly (US$37 monthly). | [cal.com/pricing](https://cal.com/pricing) |
| Workflows on Free | The pricing page lists workflows and booking notifications on all tiers. Cal.com's v5.3 announcement says SMS and WhatsApp workflows are available on every plan. Confirm inside a real free account before promising it to a client. | [cal.com/pricing](https://cal.com/pricing), [v5.3 blog](https://cal.com/blog/cal-com-v5-3); treat as unverified until tested |
| SMS credits, Free plan | "No free credits included". Credits can be bought in Billing Settings. | [Messaging credits](https://cal.com/help/billing-and-usage/messaging-credits) |
| SMS credits, Teams | 750 credits per team member per month. | [Messaging credits](https://cal.com/help/billing-and-usage/messaging-credits) |
| Credit value and SMS price | 1 credit = US$0.01. Cost per SMS is Twilio's regional rate plus an 80% processing fee, charged per segment (160 characters, or 70 with emoji or special characters). An Australia rate is not listed by Cal.com. | [Messaging credits](https://cal.com/help/billing-and-usage/messaging-credits) |
| Derived Australian SMS cost via Cal.com | US$0.0515 (Twilio AU) x 1.8 = about US$0.093 = about 9 credits = about A$0.14 per segment. This is my calculation, not a Cal.com figure. | Derived; unverified |
| US and Canada SMS | One source (search summary) says free on Teams for US and Canada; the help page says every SMS uses credits. Irrelevant to Australia. | Conflict, unverified |
| Out of credits | The SMS is delivered by email instead, with the same text. | [Workflow SMS credits](https://cal.com/docs/features/workflow-sms-credits) |
| Webhooks | Listed on all tiers including Free. Triggers include BOOKING_CREATED, BOOKING_RESCHEDULED, BOOKING_CANCELLED. Optional secret: HMAC-SHA256 of the raw body, lowercase hex, in `x-cal-signature-256`. No timestamp, so replays are possible; dedupe by booking uid. | [cal.com/pricing](https://cal.com/pricing), [Cal.com webhooks help](https://cal.com/help/webhooks), [Hookdeck guide](https://hookdeck.com/webhooks/platforms/guide-to-cal-com-webhooks-features-and-best-practices) (third party) |
| Hidden field set by URL parameter | Cal.com supports prefilling booking fields from URL query parameters, and a field can be hidden. Exact behaviour for a custom hidden field was not verified here. | Unverified; test in set-up step 6.4 |

### 3.4 Calendly (fallback)

| Item | Finding | Source |
|---|---|---|
| Free | One event type, one calendar connection, one-on-one scheduling. | [calendly.com/pricing](https://calendly.com/pricing) |
| Standard | US$10 per seat per month billed monthly (about A$15). Adds unlimited event types, automations and reminders. | [calendly.com/pricing](https://calendly.com/pricing) |
| Reminders and webhooks on Free | The fetched page conflicted with itself: the comparison table lists automated reminders as unavailable on Free. Treat reminders as paid and webhooks on Free as unverified. | Unverified |

Fallback verdict: Calendly Free has one event type (enough) but likely no reminders and unverified webhooks, so it only fits if the client already pays for Standard.

### 3.5 Zapier and Make free tiers

| Item | Zapier Free | Make Free |
|---|---|---|
| Allowance | 100 tasks per month | 1,000 credits per month, 2 active scenarios, 15 minute minimum interval |
| Multi-step | Not on Free (two-step only) | Yes (scenarios are multi-module; each module action uses a credit) |
| Webhooks | Not on Free | Not stated on the page; unverified |
| Premium apps | Not on Free | Not stated; unverified |
| Paid entry | Professional 750 tasks: US$19.99 per month yearly, US$29.99 monthly (about A$31 and A$46) | Core: US$12 per month (billing basis unclear; about A$18) |
| Whether the Facebook Lead Ads trigger is allowed on the free tier | Unverified | Unverified |
| Source | [zapier.com/pricing](https://zapier.com/pricing) | [make.com/en/pricing](https://www.make.com/en/pricing) |

Use only if needed. Free Zapier is too small and too restricted for a lead email step. Make Free could work (1,000 credits covers roughly 300 leads at 3 modules each) but needs the client to own another account and a Facebook connection. Not recommended for v1.

### 3.6 Google Sheets lead sync

| Item | Finding |
|---|---|
| Price | Free with a Google account. |
| Meta to Sheets | Possible through Meta's CRM integrations or Zapier/Make. Whether Meta's native route to Sheets is free and still offered was not verified. |
| Use | Only as a client-side record of form leads (names and contacts stay in the client's own Sheet). It sends nothing to the homeowner. |

Status: unverified. Not needed for v1; the client can download leads from Meta's Leads Center.

### 3.7 SMS in Australia

| Option | Price | Notes | Source |
|---|---|---|---|
| Cal.com SMS (workflow) | About A$0.14 per segment (derived, see 3.3) | Billed to the Cal.com account holder in prepaid credits. No free credits on Free plan. | [Messaging credits](https://cal.com/help/billing-and-usage/messaging-credits) |
| Twilio AU outbound mobile | US$0.0515 per segment (about A$0.079), carrier fees may apply, US$0.001 per failed message. Number rental extra (not checked). | Needs a Twilio account, alpha sender or number, and Australian sender registration (not checked). Not usable from Cal.com directly. | [Twilio AU SMS pricing](https://www.twilio.com/en-us/sms/pricing/au) |
| ClickSend AU | A$0.0720 per SMS at the A$20 top-up tier (ex GST), A$0.0670 at A$500. Inbound free. Dedicated number A$19 per month. 14-day trial. | Prepaid, credits expire after 12 months idle. Needs a Zapier/Make step or custom call to send. | [ClickSend AU pricing](https://www.clicksend.com/au/pricing/) |

Cost of SMS per booking. Two reminders per booking (24h and 2h) plus one confirmation SMS is 3 segments. Via Cal.com that is about A$0.42 per booking. For 10 to 15 bookings that is about A$4 to A$7 per client for the 60 days, plus any spam or repeat bookings. This is small, but it is a real charge and it lands on the account that sends it.

Rule: an SMS sent from the client's Cal.com account is billed to the client, never to GrowVera. Get the client's explicit yes before enabling SMS, and do not enable it on GrowVera's own account for a client.

Australian SMS sender-ID rules (registration, alpha tags) are not verified here; check before using Twilio or ClickSend.

### 3.8 Cloudflare Workers and D1 (GrowVera)

| Item | Free tier | Source |
|---|---|---|
| Workers | 100,000 requests per day, 10 ms CPU per invocation | [Workers pricing](https://developers.cloudflare.com/workers/platform/pricing/) |
| D1 | 5 million rows read per day, 100,000 rows written per day, 5 GB storage, 10 databases | [D1 pricing](https://developers.cloudflare.com/d1/platform/pricing/) |

Founding webhook volume is a few hundred requests per client in 60 days. HMAC verification with Web Crypto fits inside 10 ms CPU. The free tier is more than enough for 3 clients.

## 4. Who pays

Monthly cost per client, assuming the recommended set-up (email only):

| Item | Client pays | GrowVera pays |
|---|---|---|
| Meta ad spend (agreed in scope) | Yes, direct to Meta (Terms 20(d)); amount set by scope | No |
| Meta Instant Form, auto replies | A$0 | A$0 |
| Cal.com Free (client's account) | A$0 | A$0 |
| Cal.com email confirmations and reminders | A$0 | A$0 |
| Webhook delivery, Worker, D1 | A$0 | A$0 (free tier) |
| Count page | A$0 | A$0 (free tier) |
| **Total non-ad running cost** | **A$0** | **A$0** |

With optional SMS reminders:

| Item | Client pays | GrowVera pays |
|---|---|---|
| Cal.com SMS credits (prepaid top-up in client's account) | About A$0.42 per booking; suggest a first top-up of about US$5 to US$10 (about A$8 to A$15) | No |
| Minimum top-up amount | Not verified | |

Plan costs after day 60 are not part of this document (Terms 20(e), 20(f)).

If a client wants a Cal.com paid plan, for example Teams for team calendars, that is the client's cost (about A$18 to A$25 per user per month), not GrowVera's.

## 5. Data and privacy

What lives where:

| Data | Where | Owner |
|---|---|---|
| Homeowner name, phone, email, address, free text | Meta (lead and DMs), Cal.com (bookings), client's calendar | Client |
| Lead and booking details seen by GrowVera | Only through the client's access, not copied (Terms 20(j)) | Client |
| Ad account, page, Instagram | Client's Meta Business account, GrowVera has partner access | Client |
| Count list: booking date, booking ref, suburb, postcode | GrowVera D1 | GrowVera |
| Salted hashes for repeat detection (derived from address and contact, hashed in the Worker before storage) | GrowVera D1 | GrowVera |
| Exclusion reason (repeat, out of area, not from ads, homeowner cancelled, fake) | GrowVera D1 | GrowVera |
| Per-client webhook secret, count-page token | Worker secrets or D1 (not in the repo) | GrowVera |

Matches to the approved wording:

- Terms 20(j) (L16): "Bookings and homeowner details stay in your systems." The Worker does not store them.
- Terms 20(k) (L17): "We never buy, sell or share them." The Worker never forwards payloads.
- Terms 20(b) last paragraph (L8) and Privacy L19: "a count list (booking date, booking reference and suburb, with no names or contact details)". Postcode and the salted hashes go slightly beyond that list. Postcode is a coarser location than suburb and is needed for the out-of-area test, but the Privacy text should be updated to say "suburb and postcode" and to mention hashes used only to spot repeats. Flagged for the owner in section 9. Do not go live until the wording matches what is stored.

Rules for the Worker:

1. Read the webhook body, verify the signature, extract only the allowed fields, hash the address and attendee email or phone with the per-client salt, then discard the raw payload. Never log the raw payload.
2. Never store attendee name, email, phone or street address. Hash inputs only.
3. Bots through `founding.*` see the same limited fields.
4. Delete test data (section 6.4) and delete a client's rows on request or at close, subject to the retention wording in the Privacy policy (not checked here).

## 6. Per-client set-up runbook

### 6.1 Access requests

Send before any work. Prefer access over shared passwords.

| System | Request | Notes |
|---|---|---|
| Meta Business Portfolio | Client adds GrowVera's Business as a partner with access to the ad account, the Facebook Page and the Instagram account | Partner access, not personal login. The client can remove it any time (Terms 20(j)). Choose the minimum: manage ads, manage Page messages and content, manage Instagram messages |
| Page and Instagram messaging | Page task "Messages" and Instagram messaging access, so replies can be configured in Business Suite | Instagram business account must be connected to the Page |
| Cal.com | Option A (preferred): client creates their account and invites a GrowVera admin by email. This may require a Teams plan; test whether a free account allows a second member (unverified). Option B: client creates the account and shares a screen session for set-up, then GrowVera has no standing access. Option C (last resort): temporary shared login with the client changing the password afterwards | Never store a client's Cal.com password in the repo or in notes |
| Calendar | Client connects their own Google or Microsoft calendar inside Cal.com | GrowVera does not need calendar access |
| Webhook | GrowVera provides the webhook URL and secret; the client (or a screen session) pastes them into Cal.com | The secret travels by a secure channel, not email in the clear (method TBC by owner) |

### 6.2 Meta Instant Form

1. In Ads Manager (client's ad account), create a Leads campaign and a lead ad with an Instant Form.
2. Form fields: first name, phone, email, suburb, postcode, and a service question (solar, battery or ducted HVAC). Keep it short.
3. Consider the Higher Intent form type to cut junk leads. Test the effect on cost per lead.
4. Completion screen: headline "Pick a time for your quote visit", button text "Book your quote visit" (60 character limit), link `https://cal.com/<client-handle>/<event-slug>?source=meta` (slug TBC).
5. Privacy policy link: the client's own privacy page.
6. Save as draft. Do not publish until go-live (section 6.5).

### 6.3 Auto replies in Meta Business Suite

1. Inbox, Automations. Set instant reply for Messenger and for Instagram.
2. Text (edit for the client): "Thanks for your message. To book a free on-site quote visit, choose a time here: <booking link with ?source=meta>. We will reply personally as soon as we can."
3. Add keyword or FAQ replies (up to 5 FAQ items, unverified): "quote", "price", "book", "solar", "battery", "air con". Each answer includes the booking link.
4. Check that the instant reply appears once per new conversation and the link opens.
5. No claims about price, savings or rebates in replies (see growvera-copy rules and the Terms 20(h) no-promise wording).

### 6.4 Cal.com event, questions, reminders, webhook

1. Client signs up for Cal.com Free with their business email and connects their calendar.
2. Create one event type "On-site quote visit". Duration set by the client. Location: attendee's address.
3. Availability and buffers set by the client (travel time between visits). Set minimum notice (for example 24 hours).
4. Booking questions:
   - Suburb (required)
   - Postcode (required, 4 digits)
   - Address (required)
   - Source (hidden, filled from `?source=`; field slug TBC). Test that a link with `?source=meta` stores `meta`, and that a booking without the parameter stores blank. This is unverified for hidden custom fields, so it is a gating test.
5. Confirmation: leave Cal.com email confirmations on (default). Edit the text to say what the homeowner should have ready (roof or switchboard access).
6. Workflows (Automation, Workflows). Create:
   - Email to attendee, 24 hours before event.
   - Email to attendee, 2 hours before event.
   - Optional SMS to attendee at the same times, only if the client agreed in writing and has bought credits (section 3.7).
7. Webhook (Developer or Settings, Webhooks): subscriber URL `https://<growvera-domain>/api/founding-webhook/<clientId>`; triggers BOOKING_CREATED, BOOKING_CANCELLED, BOOKING_RESCHEDULED; set the per-client secret. Payload version: keep the default unless the Worker targets a newer one (TBC with the engineer).
8. Cal.com may attach the webhook to the user account or to the event type. Attach to the account so all bookings are counted (verify in UI).

### 6.5 Test script

Use a test email address that GrowVera controls and a clearly fake homeowner name. Do not use a real homeowner.

| Step | Action | Expected |
|---|---|---|
| 1 | Open the booking link with `?source=meta`. Book a slot with suburb, postcode and address in the service area | Confirmation email arrives. Reminders are scheduled |
| 2 | Open `/count/<token>` | One booking listed: date, ref, suburb. No name or contact |
| 3 | Check `founding.list` | Row shows source meta, status counted. No PII |
| 4 | Book again with the same address | Second row classified repeat, not counted |
| 5 | Book with an out-of-area postcode | Excluded, out of area |
| 6 | Book without `?source=` | Excluded, not from ads |
| 7 | Cancel the step 1 booking from the cancel link | Excluded, homeowner cancelled |
| 8 | Reschedule a counted booking | Still one row, new date, no double count |
| 9 | Resend the same webhook (replay) | No duplicate row |
| 10 | Send a webhook with a bad signature | Rejected (401 or equivalent), nothing stored |
| 11 | Delete all test rows (bot tool or D1 command) and delete the test bookings in Cal.com | Count page shows 0 |

Check at the end that no test email, name or phone appears in D1 or in Worker logs.

### 6.6 Go-live checklist

- Scope signed and price agreed (Terms 20(a), 20(e)).
- Access in place (Terms 20(j)): Meta partner access, Cal.com, calendar.
- Test script passed and test data deleted.
- Count page link tested by the client.
- Auto replies live and link works on mobile.
- Ad spend, daily budget and payment method in the client's ad account confirmed.
- Ads approved by Meta (special ad category rules for ads are not checked here; solar and HVAC are not credit, housing, employment or social-issue ads, but verify in Ads Manager).
- Day 1 recorded in writing: the 60 days start when the first ad goes live (Terms 20(c)).
- Pause rule agreed: days when ads are off at the client's request do not count; use `founding.pause` and tell the client in writing.

### 6.7 Day-60 close

1. At midnight Sydney time on day 60 (adjusted for recorded pauses), stop counting.
2. Export the final count list: date, booking ref, suburb, status, reason.
3. If 10 or more: owner emails the client the count (Terms 20(f)); payment due 7 days later (owner to confirm that wording).
4. If fewer than 10: the offer ends, nothing owed (Terms 20(g)). Leave the set-up in the client's accounts, then remove GrowVera's partner and Cal.com access unless the client asks to continue on a paid plan.
5. Delete the client's rows from D1 or archive as the owner decides, and revoke the webhook secret and count token.

## 7. How the count list is produced and shared

Classification, per booking (rules to be implemented in the Worker):

| Status | Rule | Terms |
|---|---|---|
| Counted | Booking created, source is ads, in area, not a repeat, not cancelled by the homeowner | 20(b) |
| Excluded: repeat | Same salted address or contact hash seen before for this client | 20(b) |
| Excluded: out of area | Postcode not in the scope's area | 20(b) |
| Excluded: not from ads | Source field missing or not the ads value | 20(b) |
| Excluded: homeowner cancelled | BOOKING_CANCELLED by the attendee before the visit | Option 1 in 20(b) |
| No-show | Still counted under Option 1 | 20(b) Option 1 |
| Excluded: fake | Marked by hand via `founding.exclude` after the client shows it is fake | 20(b) |

Open point: the Terms offer Option 1 (booked) and Option 2 (attended) in L6 and L7. This design assumes Option 1, which matches the brief. The owner must confirm which option the final Terms use before go-live.

Producing the list:

1. `founding.list <clientId>` returns rows with date, booking ref, suburb, postcode, status and reason.
2. `founding.count <clientId>` returns the counted total.
3. `founding.exclude` and `founding.restore` change status with a reason and a timestamp. Every change is logged.
4. `founding.create` adds a manual row (for example a phone booking the client reports). `founding.pause` records ad pauses for the 60-day clock.

Sharing:

- The client sees `/count/<token>`: a read-only table of date, booking ref and suburb, the counted total and the days left. It does not show hashes. Postcode shown or not is for the owner to decide.
- The token is long, random and per client. It can be rotated.
- On the 10th counted visit the owner gets an internal notice and emails the client (Terms 20(f)). The email is sent by a person, not by the Worker.
- Disputes: the client can say a counted row is fake or a repeat. The owner reviews and uses `founding.exclude` with a reason. The count page is the single record.

## 8. Risks and alternatives

| Risk | Detail | Mitigation |
|---|---|---|
| Form leads never book | Instant Forms give a phone number but the homeowner may not tap the booking button. The completion button is the only automatic nudge. | Treat form leads as warm: the client phones within minutes and sends the booking link by hand. Consider a Meta Messenger follow-up if confirmed available (unverified). Or run a Messenger or "click to message" ad instead of, or alongside, the form so the booking link goes out instantly. |
| Instant email or SMS for form leads has no free reliable path | Zapier Free has no webhooks and 100 tasks; Make Free needs another account; Meta's own follow-up is unverified. | Recommended v1: no automatic email or SMS for form leads. Completion button plus client phone call. If the client wants more, use Meta's lead email notification to the client for speed (unverified). |
| Spam and fake bookings | Free booking pages are open to bots. | Required questions, minimum notice, source field, repeat hashing, manual `founding.exclude`. Keep the booking link off the open web; share it only in ads and replies. |
| Link scraped or shared | Bookings without `?source=meta` are not counted, which also protects the client. | Document that organic bookings are excluded by design. |
| Cal.com free limits | Workflows, webhooks and SMS availability were stated inconsistently. Free is 1 user; a second admin may need Teams. | Test in a real free account before promising. Use screen-share set-up if admin invite is paywalled. |
| Cal.com webhook has no timestamp | Replay is possible. | Dedupe on booking uid. Idempotent writes. |
| Hidden source field | Hidden field set from URL is unverified. | Gating test in 6.4. Fallback: use the "Cal.com booking link per channel" approach (one event type duplicate per source) or read the source from Cal.com's tracking UTM fields if present (unverified). |
| SMS cost and consent | Per-message cost lands on the client. Reminder SMS to homeowners is a transactional message about their own booking, but consent wording should be on the booking page (not legal advice; check with Spam Act guidance). | Email-only default. SMS only with client opt-in and a prepaid top-up. |
| Meta policy | Meta can reject ads or limit a page. The client's ad account is not controlled by GrowVera. | No promise of results (Terms 20(h)). Pause rule 20(c). |
| Auto-reply limits | Meta's replies are canned, not conversational. | Keep them short; the client replies personally. |
| Bots miscount | An agent mistake could change a count. | Every `founding.*` change is logged with reason and time. Restore is available. |
| Postcode and hashes vs the privacy text | Stored data goes beyond "date, ref, suburb". | Update Privacy L19 wording before go-live (section 9). |

Alternatives considered:

| Option | Verdict |
|---|---|
| Calendly Free | One event type fits, but reminders appear to be paid and webhooks on Free are unverified. Fallback only. |
| Zapier Free for lead email | Rejected: no webhooks, 100 tasks, two-step only. |
| Make Free for lead email | Possible later: 1,000 credits per month. Adds an account and a Facebook connection per client. |
| Twilio or ClickSend for SMS | Cheaper per message (about A$0.07 to A$0.08) than Cal.com SMS (about A$0.14, derived), but needs a sender, a top-up and glue code. Only if a client wants SMS at volume. |
| Click-to-Messenger ads instead of Instant Form | Gets the booking link out instantly through the free auto reply. Worth a split test. |

Does the client want SMS? Ask in the access email. Default answer is no. If yes, they agree in writing to buy credits and know the cost per booking (about A$0.42 for three messages, derived).

## 9. Owner to do

Everything below needs Basem. Nothing here has been done.

Before any client:

| # | Task | Type | Notes |
|---|---|---|---|
| 1 | Confirm Terms 20(b) Option 1 (booked) is the chosen option (L6 vs L7) | Decision | This design assumes Option 1 |
| 2 | Update Privacy L19 to say the count list holds booking date, booking reference, suburb and postcode, plus salted hashes used only to spot repeats | Legal copy | Needs legal review; do not go live before this matches what the Worker stores |
| 3 | Apply the D1 migration `migrations/0014_founding_visits.sql` to the production D1 database (note: the file did not exist in `migrations/` when this document was written; the engineer is creating it) | Deploy | Command form TBC by the engineer, for example `wrangler d1 migrations apply <db-name> --remote`. Back up first |
| 4 | Set the signing secrets and token store. Per client: `wrangler secret put` for the webhook secret (name TBC by the engineer), generate a long random count-page token | Worker secret | Secrets are never committed or pasted into chat |
| 5 | Deploy the Worker with the `/api/founding-webhook/<clientId>` and `/count/<token>` routes and the `founding.*` agent tools | Deploy | After the engineer's code is merged |
| 6 | Add the Privacy and Terms updates to the site if they changed | Deploy | |
| 7 | Run the section 6.5 test script against a real free Cal.com account (create a throwaway Cal.com Free account with a GrowVera-controlled email) | Sign-up (free) | Also checks: workflows on Free, hidden field, webhook, second admin invite |
| 8 | Check D1 Worker free-tier alerts and the GrowVera Cloudflare billing page for surprises | Check | Free tier is ample |

Per client:

| # | Task | Type | Notes |
|---|---|---|---|
| 9 | Send the access request (6.1) and the booking and SMS questions | Email | Include the SMS yes or no question |
| 10 | Client adds GrowVera as a Meta partner | Meta action (client) | Owner confirms access and Page tasks |
| 11 | Confirm a GrowVera Business Portfolio exists and is verified enough for partner requests | Meta account action | Unverified requirement |
| 12 | Complete steps 6.2 to 6.4 with the client | Set-up | |
| 13 | Agree the exact service area (postcodes) in the written scope, and load it for the Worker | Config | |
| 14 | Record go-live date and day-60 date (Sydney time) | Admin | |
| 15 | Email the client the count at 10 (Terms 20(f)) | Email | |

Purchases and DNS:

| # | Item | Needed? |
|---|---|---|
| 16 | Any purchase by GrowVera | None required. A$0 |
| 17 | DNS | None required if the Worker uses the existing GrowVera domain route. Confirm the route is already covered |
| 18 | Client purchases | Only optional Cal.com SMS credits (client's card) and, if needed, a Cal.com Teams seat for a second admin (about A$18 to A$25 per user per month) |

Open items to verify before the first client (all marked unverified above):

- Cal.com Free: workflows (email), webhooks, hidden prefilled field, second admin.
- Meta: exact completion-screen button options, Meta's own lead follow-up message and email notification, Business Suite instant reply once-per-contact behaviour.
- Cal.com SMS price for Australia (use the billing page).
- Whether Make Free or Zapier Free supports the Facebook Lead Ads trigger.
- SMS sender registration rules in Australia.
