# Chrome tasks for a local Claude in Chrome session

Cloud sessions cannot drive a browser. Each workstream appends numbered steps here, one section per workstream, for Basem to run locally with Claude in Chrome on his Brave browser. Never put passwords or codes in this file (the repo is public).

## WS3 (legal): Stripe renewal reminders

For a local Claude in Chrome session, signed in to the GrowVera Stripe account (live mode only after the cutover; test mode first). Stop and ask Basem before saving any setting not listed here.

1. Open dashboard.stripe.com → Settings → Billing → Subscriptions and emails (the page may be called "Automatic" or "Revenue recovery" in the current dashboard). Find "Upcoming renewal events" (also shown as "Send upcoming renewal events"). Set it to **7 days**. Save. Take a screenshot of the saved value.
2. Open Developers → Webhooks → the endpoint for https://www.growvera.com.au/api/stripe-webhook. Under "Events to send", add **invoice.upcoming** next to the events already selected (checkout.session.completed, charge.refunded, customer.subscription.created, customer.subscription.updated, customer.subscription.deleted, invoice.payment_failed). Save. Screenshot the event list.
3. In test mode: create a test-clock subscription on a monthly price whose subscription metadata has plan=capture, advance the clock to 7 days before renewal, and confirm the endpoint shows an `invoice.upcoming` delivery with response 200. Do not do this in live mode.
4. Leave Stripe's own "Send emails about upcoming renewals" setting as it is (our webhook sends the reminder; two reminders are fine, none is not).
5. Report the screenshots and anything that did not match these names back to Basem.
## WS1: LinkedIn company page and Basem's profile

For a local Claude in Chrome session on Basem's Brave browser, signed in to LinkedIn with his own account. Make no other changes, post nothing, and send no messages or connection requests. Stop and ask Basem before any step that asks for payment, verification or a new page.

Copy rules: plain Australian English, no testimonials, client counts, results, rankings or install promises. The wording below already passed `src/lib/claims.ts`.

1. Open https://www.linkedin.com/ and confirm the signed-in account is Basem's. If not, stop.
2. Open the GrowVera company page (Me, then the GrowVera page under "Pages"). If there is no GrowVera page, stop and tell Basem: creating one is his decision.
3. Edit page, Page info:
   - Tagline: `Enquiry leaks for Australian solar, battery and ducted-HVAC installers`
   - Website: `https://www.growvera.com.au/`
   - Industry: Marketing Services. Company size: 0-1 employees. Location: Sydney, New South Wales (city only, no street address).
4. Edit page, Details, Overview (About):
   `GrowVera helps Australian solar, battery and ducted-HVAC installers turn more bought leads into booked jobs. Start with a free Scorecard: Basem checks your website's enquiry path on a phone, your Google reviews next to nearby installers, and, as a bonus, what AI assistants say about you. Paid fixes start only after a written scope you agree to. No logins needed, and no promise of rankings or installs. GrowVera, ABN 50 329 139 726. Contact: help@growvera.com.au`
5. Save. Screenshot the page header and About section for Basem.
6. Open Basem's own profile (Me, View profile).
   - Headline: `Founder, GrowVera | Helping solar, battery and HVAC installers turn bought leads into booked jobs`
   - About: `I run GrowVera, a Sydney business that works only with Australian solar, battery and ducted-HVAC installers. I look at what a homeowner sees before they reply to a quote: your website on a phone, your Google reviews next to nearby installers, and what AI assistants say. The free Scorecard is at growvera.com.au. No logins needed, and no promises of rankings or installs.`
   - Contact info, Website: `https://www.growvera.com.au/` with type "Company".
   - Experience: if a GrowVera position exists, link it to the GrowVera company page; do not change dates. If none exists, stop and ask Basem for the start date (never guess it).
7. Save. Screenshot the profile header and About for Basem.
8. Ask Basem for his public LinkedIn profile URL (shown under Contact info) and a portrait he approves for the site. He gives both to the WS1 session or adds them himself to `src/content/proof.ts` (`socialLinks` entry labelled `LinkedIn`, `founderPhoto`).
