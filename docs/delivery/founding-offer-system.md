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
3. The count store holds no names, contact details or postcode, in line with Terms 20(j)-(k) and Privacy L19. Repeat hashing is off by default, so by default it holds no hashes either.

## 2. Flow

Numbered steps:

1. The client's Meta ad (paid to Meta by the client) shows an Instant Form, or the homeowner messages the page or Instagram account.
2. Form leads see the completion screen with a "Book your quote visit" button linking to the booking link with the ad marker `?utm_source=facebook&utm_medium=paid&utm_campaign=<campaign>`.
3. Messenger and Instagram DM enquirers get an instant automated reply and keyword/FAQ replies, each containing the booking link.
4. The homeowner opens the Cal.com booking page, picks a time and answers the booking questions: suburb (required), postcode (required, 4 digits, used only in memory for the area check), and optionally address and service. The hidden fields `utm_source`, `utm_medium` and `utm_campaign` are filled from the URL.
5. Cal.com sends the email confirmation. On Free, Cal.com reminder workflows (24 hours and 2 hours before) send email with the default text, which can't be edited; SMS needs credits the client buys. Unverified until tested on a real free account (section 6.5). A 24h reminder from GrowVera's Worker is planned (WS6 brief, behind a flag).
6. Cal.com posts BOOKING_CREATED, BOOKING_CANCELLED or BOOKING_RESCHEDULED to the Worker at `/api/founding-webhook/<clientId>`, signed with the per-client secret in the `X-Cal-Signature-256` header.
7. The Worker verifies the signature, reads the postcode in memory for the area check only (it is never written to a record), stores booking date, visit date, booking reference, suburb, source tags, status and reason, classifies the booking, and returns 200. Salted hashes are stored only for a client with RepeatHashing on (off by default).
8. The client reads the count at `/count/<token>` (read-only). Bots use `founding.list / count / exclude / restore / create / pause`.
9. On the target count (10 by default) the owner gets one internal notice and emails the client the count by hand (Terms 20(f)). The client gets nothing automatic.

Text diagram:

```
 Meta ad (client pays Meta)
   |-- Instant Form --> completion screen --[Book your quote visit + ?utm_source=facebook]--+
   |-- Messenger / IG DM --> Business Suite auto reply (booking link) --------------+
                                                                                   v
                                                        Cal.com (client account): "On-site quote visit"
                                                        questions: suburb, postcode, address, service, hidden utm_*
                                                                |                         |
                                              email confirmation + reminders     webhook (HMAC signed)
                                              (24h and 2h before)                       |
                                                                                        v
                                                    GrowVera Worker /api/founding-webhook/<clientId>
                                                                |
                                                      D1: dates, ref, suburb, source tags, status
                                                                |
                                         /count/<token> (client, read-only)   founding.* agent tools   owner notice at 10
```

The booking question slugs, the ad marker and the webhook are defined in `src/lib/founding.ts` and the webhook route:

| Slug | Type | Notes |
|---|---|---|
| `suburb` | Required | The homeowner's suburb |
| `postcode` | Required, 4 digits | Used in memory for the area rule only. Never stored |
| `address` | Optional | Read only when the client has RepeatHashing on |
| `service` | Optional | The trade, matched against the client's scope |
| `utm_source`, `utm_medium`, `utm_campaign` | Hidden | Filled from the ad link |

- Ad marker: `utm_source` must be one of facebook, fb, instagram, ig or meta. Both the requirement and the list are configurable per client through Options `{requireAdSource, adSources}`.
- Webhook URL: `https://www.growvera.com.au/api/founding-webhook/<FoundingClients id>`. Triggers: BOOKING_CREATED, BOOKING_CANCELLED, BOOKING_RESCHEDULED. Signature header: `X-Cal-Signature-256`. Payload version: default.
- Event type slug: chosen by the client in Cal.com. Placeholders in this document use `<event-slug>`.
- The Cal.com payload field names are unverified until a real test booking (section 6.5).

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
| Workflows on Free | The pricing page lists workflows and booking notifications on all tiers. Cal.com's v5.3 announcement says SMS and WhatsApp workflows are available on every plan. Superseded by the help docs: Free can build workflows, but email steps use the default text and can't be edited; SMS text is editable; SMS and WhatsApp use credits, and Free has no included credits (they can be bought). Confirm inside a real free account before promising it to a client. | [Workflows overview](https://cal.com/help/workflows/workflowsoverview), [Workflow SMS credits](https://cal.com/docs/features/workflow-sms-credits), [cal.com/pricing](https://cal.com/pricing), [v5.3 blog](https://cal.com/blog/cal-com-v5-3) (superseded); treat as unverified until tested |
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
| Cal.com SMS (workflow) | About A$0.14 per segment (derived, see 3.3) | Billed to the Cal.com account holder in prepaid credits. No free credits on Free plan; any earlier claim of free SMS or included credits is superseded by [Workflows overview](https://cal.com/help/workflows/workflowsoverview) and [Workflow SMS credits](https://cal.com/docs/features/workflow-sms-credits). | [Messaging credits](https://cal.com/help/billing-and-usage/messaging-credits) |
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
| Count list: booking date, visit date, booking reference, suburb, source tags, status | GrowVera D1 | GrowVera |
| Exclusion reason (repeat, out of area, out of trade, not from ads, homeowner cancelled, fake) | GrowVera D1 | GrowVera |
| Salted hashes for repeat detection (address, email, phone) | GrowVera D1, only for a client with RepeatHashing on (off by default). When off, none are computed or stored | GrowVera |
| Per-client webhook secret, count-page token, salt | GrowVera D1 (`FoundingClients`), generated by `founding.create`. Not Worker secrets, not in the repo | GrowVera |

Matches to the approved wording:

- Terms 20(j) (L16): "Bookings and homeowner details stay in your systems." The Worker does not store them.
- Terms 20(k) (L17): "We never buy, sell or share them." The Worker never forwards payloads.
- Terms 20(b) last paragraph (L8) and Privacy L19: "a count list (booking date, booking reference and suburb, with no names or contact details)". Source tags and visit date go slightly beyond that list, but they are not personal. Postcode is read in memory for the area check only and is never stored, so Privacy L19 needs no change for it. Salted hashes are stored only if a client is created with repeatHashing:true, which needs approved wording first (an optional step, section 9).

Rules for the Worker:

1. Read the webhook body, verify the signature, extract only the allowed fields, then discard the raw payload. Only if the client has RepeatHashing on, hash the address and attendee email or phone with the per-client salt first. Never log the raw payload.
2. Never store attendee name, email, phone or street address. When RepeatHashing is on, hash inputs only.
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
| Webhook | GrowVera provides the webhook URL. The owner reads the client's WebhookSecret from D1 and pastes it into the Cal.com webhook settings (the client, or a screen session) | `founding.create` never returns the secret. Do not send it by email in the clear |

### 6.2 Meta Instant Form

1. In Ads Manager (client's ad account), create a Leads campaign and a lead ad with an Instant Form.
2. Form fields: first name, phone, email, suburb, postcode, and a service question (solar, battery or ducted HVAC). Keep it short.
3. Consider the Higher Intent form type to cut junk leads. Test the effect on cost per lead.
4. Completion screen: headline "Pick a time for your quote visit", button text "Book your quote visit" (60 character limit), link `https://cal.com/<client-handle>/<event-slug>?utm_source=facebook&utm_medium=paid&utm_campaign=<campaign>`.
5. Privacy policy link: the client's own privacy page.
6. Save as draft. Do not publish until go-live (section 6.5).

### 6.3 Auto replies in Meta Business Suite

1. Inbox, Automations. Set instant reply for Messenger and for Instagram.
2. Text (edit for the client): "Thanks for your message. To book a free on-site quote visit, choose a time here: <booking link with ?utm_source=facebook>. We will reply personally as soon as we can."
3. Add keyword or FAQ replies (up to 5 FAQ items, unverified): "quote", "price", "book", "solar", "battery", "air con". Each answer includes the booking link.
4. Check that the instant reply appears once per new conversation and the link opens.
5. No claims about price, savings or rebates in replies (see growvera-copy rules and the Terms 20(h) no-promise wording).

### 6.4 Cal.com event, questions, reminders, webhook

1. Client signs up for Cal.com Free with their business email and connects their calendar.
2. Create one event type "On-site quote visit". Duration set by the client. Location: attendee's address.
3. Availability and buffers set by the client (travel time between visits). Set minimum notice (for example 24 hours).
4. Booking questions:
   - `suburb` (required)
   - `postcode` (required, 4 digits)
   - `address` (optional)
   - `service` (optional)
   - `utm_source`, `utm_medium`, `utm_campaign` (hidden, filled from the link). Test that a link with `?utm_source=facebook` stores `facebook`, and that a booking without the parameter stores blank. This is unverified for hidden custom fields, so it is a gating test.
5. Confirmation: leave Cal.com email confirmations on (default). Edit the text to say what the homeowner should have ready (roof or switchboard access).
6. Workflows (Automation, Workflows). Create:
   - Email to attendee, 24 hours before event.
   - Email to attendee, 2 hours before event.
   - Optional SMS to attendee at the same times, only if the client agreed in writing and has bought credits (section 3.7).
7. Webhook (Developer or Settings, Webhooks): subscriber URL `https://www.growvera.com.au/api/founding-webhook/<FoundingClients id>`; triggers BOOKING_CREATED, BOOKING_CANCELLED, BOOKING_RESCHEDULED; secret is the client's WebhookSecret (read from D1 by the owner). The signature header is `X-Cal-Signature-256`. Payload version: default.
8. Cal.com may attach the webhook to the user account or to the event type. Attach to the account so all bookings are counted (verify in UI).

### 6.5 Test script

Use a test email address that GrowVera controls and a clearly fake homeowner name. Do not use a real homeowner.

| Step | Action | Expected |
|---|---|---|
| 1 | Open the booking link with `?utm_source=facebook`. Book a slot with suburb and postcode in the service area | Confirmation email arrives. Reminders are scheduled |
| 2 | Open `/count/<token>` | One booking listed: date, ref, suburb. No name or contact |
| 3 | Check `founding.list` | Row shows source facebook, status counted. No PII |
| 4 | Book again with the same address | Counted again, because RepeatHashing is off by default. Mark it by hand with `founding.exclude` reason `repeat`. Only a client created with repeatHashing:true classifies it as a repeat automatically |
| 5 | Book with an out-of-area postcode | Excluded, out of area |
| 6 | Book without `utm_source` | Excluded, not from ads |
| 7 | Cancel the step 1 booking from the cancel link | Not counted, homeowner cancelled (also the result when Cal.com does not say who cancelled) |
| 8 | Reschedule a counted booking | Still one row, new date, no double count |
| 9 | Resend the same webhook (replay) | No duplicate row |
| 10 | Send a webhook with a bad signature | Rejected (401 or equivalent), nothing stored |
| 11 | Delete all test rows (bot tool or D1 command) and delete the test bookings in Cal.com | Count page shows 0 |

Check at the end that no test email, name or phone appears in D1 or in Worker logs.

Automated tests: `npm run founding:test` covers the pure rules (hashing, signature check, window, classification, cancellation, count list) and runs in CI. It does not replace the live test booking above, which is the only check of the real Cal.com payload field names.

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

1. The window runs from Sydney midnight on the start date to 00:00 on day 61, plus paused days. Stop counting then.
2. Export the final count list: dates, booking reference, suburb, status, reason.
3. If 10 or more: owner emails the client the count (Terms 20(f)); payment due 7 days later (owner to confirm that wording).
4. If fewer than 10: the offer ends, nothing owed (Terms 20(g)). Leave the set-up in the client's accounts, then remove GrowVera's partner and Cal.com access unless the client asks to continue on a paid plan.
5. Delete the client's rows from D1 or archive as the owner decides, and rotate or remove the webhook secret and count token in D1.

## 7. How the count list is produced and shared

Classification, per booking, in this order: area, trade, ad source, repeat:

| Status | Rule | Terms |
|---|---|---|
| Counted | Booking created, source is ads, in area, not a repeat, not cancelled by the homeowner | 20(b) |
| Excluded: repeat | Marked by hand with `founding.exclude` reason `repeat`. Automatic only for a client with RepeatHashing on (same salted address or contact hash seen before) | 20(b) |
| Excluded: out of area | Suburb or postcode not in the scope's area, or neither given | 20(b) |
| Excluded: out of trade | The `service` answer does not match the scope's trade | 20(b) |
| Excluded: not from ads | `utm_source` missing or not one of the client's ad sources (default facebook, fb, instagram, ig, meta) | 20(b) |
| Not counted: homeowner cancelled | BOOKING_CANCELLED before the visit, by the homeowner or when Cal.com does not say who cancelled (this favours the client) | Option 1 in 20(b) |
| Client cancellation | Stays counted | 20(b) Option 1 |
| No-show | Still counted under Option 1 | 20(b) Option 1 |
| Excluded: fake | Marked by hand via `founding.exclude` after the client shows it is fake | 20(b) |

Terms clause 20 is live in `src/app/terms/page.tsx` (PR #107). The owner confirmed 20(b) Option 1 (booked; a no-show counts), and this design follows it.

Producing the list:

1. `founding.list` returns the clients with their counts. `founding.count` gives the rows for one client.
2. `founding.count <clientId>` returns the counted total, the client-safe list and the not-counted items with their reasons.
3. `founding.exclude` and `founding.restore` change status with a reason and a note. Every change is noted on the row.
4. `founding.create` creates a client (not a row). It generates the WebhookSecret, ViewToken and Salt, stores them in D1 and never returns the secret. Pass repeatHashing:true only after the Privacy wording is approved. `founding.pause` records ad pauses for the 60-day clock.

Sharing:

- The client sees `/count/<token>`: a read-only table of date, booking reference and suburb, the counted total against the target, and counts of excluded items by reason. It shows no postcode, hashes or source tags.
- The token is long, random and per client. It can be rotated.
- On the target count the owner gets one internal notice and emails the client (Terms 20(f)). The email is sent by a person, not by the Worker. The client gets nothing automatic.
- Known limit: there is no UNIQUE index on BookingRef, so two simultaneous duplicate deliveries could double-insert. This is unlikely. Dedupe is by lookup.
- Disputes: the client can say a counted row is fake or a repeat. The owner reviews and uses `founding.exclude` with a reason. The count page is the single record.

## 8. Risks and alternatives

| Risk | Detail | Mitigation |
|---|---|---|
| Form leads never book | Instant Forms give a phone number but the homeowner may not tap the booking button. The completion button is the only automatic nudge. | Treat form leads as warm: the client phones within minutes and sends the booking link by hand. Consider a Meta Messenger follow-up if confirmed available (unverified). Or run a Messenger or "click to message" ad instead of, or alongside, the form so the booking link goes out instantly. |
| Instant email or SMS for form leads has no free reliable path | Zapier Free has no webhooks and 100 tasks; Make Free needs another account; Meta's own follow-up is unverified. | Recommended v1: no automatic email or SMS for form leads. Completion button plus client phone call. If the client wants more, use Meta's lead email notification to the client for speed (unverified). |
| Spam and fake bookings | Free booking pages are open to bots. | Required questions, minimum notice, the ad marker, manual `founding.exclude` (or automatic repeat hashing where approved). Keep the booking link off the open web; share it only in ads and replies. |
| Link scraped or shared | Bookings without an ad `utm_source` are not counted, which also protects the client. | Document that organic bookings are excluded by design. |
| Cal.com free limits | Workflows, webhooks and SMS availability were stated inconsistently. Free is 1 user; a second admin may need Teams. | Test in a real free account before promising. Use screen-share set-up if admin invite is paywalled. |
| Cal.com webhook has no timestamp | Replay is possible. | Dedupe on booking uid. Idempotent writes. |
| Hidden utm fields | Hidden fields set from the URL are unverified. | Gating test in 6.4. Fallback: one event type duplicate per source. |
| SMS cost and consent | Per-message cost lands on the client. Reminder SMS to homeowners is a transactional message about their own booking, but consent wording should be on the booking page (not legal advice; check with Spam Act guidance). | Email-only default. SMS only with client opt-in and a prepaid top-up. |
| Meta policy | Meta can reject ads or limit a page. The client's ad account is not controlled by GrowVera. | No promise of results (Terms 20(h)). Pause rule 20(c). |
| Auto-reply limits | Meta's replies are canned, not conversational. | Keep them short; the client replies personally. |
| Bots miscount | An agent mistake could change a count. | Every `founding.*` change is logged with reason and time. Restore is available. |
| Hashes vs the privacy text | Source tags are stored beyond "date, ref, suburb", and so are salted hashes if RepeatHashing is on. Postcode is never stored. | Keep RepeatHashing off unless the owner approves salted-hash wording (section 9). |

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
| 1 | Only if you want automatic repeat detection later: approve wording for salted hashes, then create clients with repeatHashing:true | Optional, legal copy | Default is off. Without it, repeats are marked by hand with `founding.exclude` reason `repeat` |
| 2 | Apply the D1 migration `migrations/0014_founding_visits.sql` with `npm run d1:migrate` using the Cloudflare D1 env | Deploy (owner-gated) | Back up first. The app needs `CRM_BACKEND=d1`; otherwise the webhook and tools answer 503 |
| 3 | Per client: after `founding.create`, read the WebhookSecret from D1 (`SELECT WebhookSecret FROM FoundingClients WHERE id='...'`) and paste it into the client's Cal.com webhook settings | Owner action | There are no Worker secrets for this. `founding.create` generates the WebhookSecret, ViewToken and Salt, stores them in D1 and never returns the secret. Do not paste it into chat or commit it |
| 4 | Deploy the Worker with the `/api/founding-webhook/<id>` and `/count/<token>` routes and the `founding.*` agent tools | Deploy | After the code is merged |
| 5 | Run the section 6.5 test script against a real free Cal.com account (create a throwaway Cal.com Free account with a GrowVera-controlled email) | Sign-up (free) | Also checks: workflows on Free, hidden fields, webhook, Cal.com payload field names, second admin invite |
| 6 | Check D1 Worker free-tier alerts and the GrowVera Cloudflare billing page for surprises | Check | Free tier is ample |

Per client:

| # | Task | Type | Notes |
|---|---|---|---|
| 7 | Send the access request (6.1) and the booking and SMS questions | Email | Include the SMS yes or no question |
| 8 | Client adds GrowVera as a Meta partner | Meta action (client) | Owner confirms access and Page tasks |
| 9 | Confirm a GrowVera Business Portfolio exists and is verified enough for partner requests | Meta account action | Unverified requirement |
| 10 | Complete steps 6.2 to 6.4 with the client | Set-up | |
| 11 | Agree the exact service area (postcodes) in the written scope, and pass it to `founding.create` as areas (suburbs or 4-digit postcodes) | Config | |
| 12 | Record go-live date and day-60 date (Sydney time) | Admin | |
| 13 | Email the client the count at 10 (Terms 20(f)) | Email | |

Purchases and DNS:

| # | Item | Needed? |
|---|---|---|
| 14 | Any purchase by GrowVera | None required. A$0 |
| 15 | DNS | None required if the Worker uses the existing GrowVera domain route. Confirm the route is already covered |
| 16 | Client purchases | Only optional Cal.com SMS credits (client's card) and, if needed, a Cal.com Teams seat for a second admin (about A$18 to A$25 per user per month) |

Open items to verify before the first client (all marked unverified above):

- Cal.com Free: workflows (email), webhooks, hidden prefilled field, second admin.
- Meta: exact completion-screen button options, Meta's own lead follow-up message and email notification, Business Suite instant reply once-per-contact behaviour.
- Cal.com SMS price for Australia (use the billing page).
- Whether Make Free or Zapier Free supports the Facebook Lead Ads trigger.
- SMS sender registration rules in Australia.
