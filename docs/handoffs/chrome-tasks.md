# Chrome tasks for a local Claude in Chrome session

Cloud sessions cannot drive a browser. Each workstream appends numbered steps here, one section per workstream, for Basem to run locally with Claude in Chrome on his Brave browser. Never put passwords or codes in this file (the repo is public).

## WS3 (legal): Stripe renewal reminders

For a local Claude in Chrome session, signed in to the GrowVera Stripe account (live mode only after the cutover; test mode first). Stop and ask Basem before saving any setting not listed here.

1. Open dashboard.stripe.com → Settings → Billing → Subscriptions and emails (the page may be called "Automatic" or "Revenue recovery" in the current dashboard). Find "Upcoming renewal events" (also shown as "Send upcoming renewal events"). Set it to **7 days**. Save. Take a screenshot of the saved value.
2. Open Developers → Webhooks → the endpoint for https://www.growvera.com.au/api/stripe-webhook. Under "Events to send", add **invoice.upcoming** next to the events already selected (checkout.session.completed, charge.refunded, customer.subscription.created, customer.subscription.updated, customer.subscription.deleted, invoice.payment_failed). Save. Screenshot the event list.
3. In test mode: create a test-clock subscription on a monthly price whose subscription metadata has plan=capture, advance the clock to 7 days before renewal, and confirm the endpoint shows an `invoice.upcoming` delivery with response 200. Do not do this in live mode.
4. Leave Stripe's own "Send emails about upcoming renewals" setting as it is (our webhook sends the reminder; two reminders are fine, none is not).
5. Report the screenshots and anything that did not match these names back to Basem.
