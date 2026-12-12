# Chrome tasks for a local Claude in Chrome session

Cloud sessions cannot drive a browser. Each workstream appends numbered steps here, one section per workstream, for Basem to run locally with Claude in Chrome on his Brave browser. Never put passwords or codes in this file (the repo is public).

## WS4: outbound sending stack (do by 23 Dec 2026)

Basem signs in, pays and types every secret himself; Claude in Chrome only navigates and reads back. Full context: `docs/growth/first-batch.md`, "Sending through Instantly".

1. **Domains.** In the Cloudflare dashboard (Domain Registration → Register), search 4 lookalike names Basem picks (no `.co`). Stop at checkout for Basem to pay.
2. **InboxKit.** Open inboxkit.com, sign in as Basem, order 12 Google inboxes (10 sending + 2 spare), at most 3 per domain, sender name "Basem". Choose "connect my own domains" and follow its DNS steps for each Cloudflare domain. Read back which records InboxKit added; do not copy any password into chat.
3. **DNS check.** For each domain in Cloudflare → DNS, read back the TXT records: one SPF (`include:_spf.google.com`), one DKIM (`google._domainkey`), one DMARC (`_dmarc`, `v=DMARC1; p=none; rua=mailto:admin@growvera.com.au`). Add DMARC if missing. Add a redirect rule from each domain root to `https://www.growvera.com.au`.
4. **Instantly.** Open instantly.ai, sign up as Basem on Growth (US$47/mo; Basem pays). Email Accounts → add the 12 Google inboxes (OAuth, Basem approves each) → turn warm-up on for all 12 with the default settings.
5. **Instantly API key.** Settings → Integrations → API Keys → create a key named "GrowVera outreach". Basem copies it straight into GitHub → Settings → Secrets and variables → Actions → New secret `INSTANTLY_API_KEY`. Never paste it into chat.
6. **ABN Lookup GUID.** Open abr.business.gov.au/Tools/WebServices. If registration has reopened, register with admin@growvera.com.au; when the GUID arrives by email, Basem saves it as the GitHub secret `ABN_LOOKUP_GUID`.
7. **Google Places key.** Google Cloud console → APIs & Services → enable "Places API (New)" → Credentials → create an API key restricted to Places API (New) → Basem saves it as `GOOGLE_PLACES_API_KEY` (GitHub secret and local `.env`).
## WS6

Run these in Basem's Brave browser with Claude in Chrome. Use his Google account. Never paste a password, code or key into chat or into this file.

Before step 1, check the profile:

0. Find a client's Google Business Profile that Basem can manage. It must be verified and at least 60 days old. The client must agree in writing. Keep the written OK in Basem's files, not in this repo.

### Step 1: Business Profile API access (apply once, then check weekly)

1. Open the Google Cloud console and create a new project. Name it "GrowVera Business Profile".
2. In the project, find the project number. Save it in the password manager.
3. Open the Business Profile API prerequisites page at `developers.google.com/my-business/content/prereqs`. Find the contact form "Application for Basic API Access". Sign in as Basem. Use the email that manages the client profile from step 0. Enter the project number, then submit once.
4. Do not submit again. Do not ask for a quota increase while the quota is 0.
5. Check the quota every week until it is approved. In the Cloud console, open APIs and Services, then Quotas. Filter for the Business Profile API. Write down the queries-per-minute value and the date.
   - 0 means pending. Check again next week.
   - 300 means approved. Go to step 2.

### Step 2: after approval (OpenGMB Google set-up)

1. In the same project, enable these APIs: Account Management, Business Information, Business Profile Performance, Business Profile Notifications, and the legacy My Business API (reviews and media).
2. Set up the OAuth consent screen. Add the scope `https://www.googleapis.com/auth/business.manage`. Add Basem's account and the client's account as test users. Keep the status at "Testing". While it is in Testing, Google ends each connection after 7 days, so reconnect each client weekly.
3. Create credentials, then an OAuth client ID of type "Web application". Add these two redirect URIs:
   - `https://gbp.growvera.com.au/api/google/callback`
   - `https://gbp.growvera.com.au/api/auth/callback/google`
4. Save the client ID and client secret in the password manager. Basem then enters them in the VPS `.env` file. See `ops/vps/opengmb/README.md`, "Google set-up".

### Step 3: Search Console access for AI clicks (read only)

1. In the same project, enable the Google Search Console API.
2. Open IAM and Admin, then Service Accounts. Create a service account named "growvera-gsc-readonly". Do not give it any project role.
3. Create a key only if the loader needs a key file. Save the file in the password manager. Do not paste it into chat or put it in this repo.
4. For each client property, ask the client to add the service account's email in Search Console, under Settings, then Users and permissions. Choose the "Restricted" permission, which is read only. Do this only with the client's OK.
5. Check that each property lists the service account as a Restricted user.
## WS5: LinkedIn (inbound)

For a local Claude in Chrome session on Basem's Brave browser, signed in to Basem's own LinkedIn. Claude drafts and fills; Basem reads and clicks Post himself. No scheduling or automation tools.

1. Open Basem's LinkedIn profile. Check the headline and About say what GrowVera does in plain words (solar, battery and air conditioning installers; the free Scorecard), with no guarantee or result claims. Propose edits; Basem approves.
2. Check the profile links to https://www.growvera.com.au (Contact info → Website). Add it if missing.
3. Company page: if a GrowVera company page exists, check it shows the same description and website, and no address or phone. If none exists, stop and ask Basem whether he wants one (personal posts reach further; the page is optional).
4. Each Tuesday, Wednesday and Thursday from 13 Jan 2027: open `ops/linkedin/calendar-2027-q1.md`, take the next post, fill it into the LinkedIn composer for Basem to edit, and draft the source line for the first comment. Basem reviews, clicks Post himself, and posts the source comment himself. Skip any post marked [needs data] until its data exists.
5. After posting on the personal profile, Claude drafts a one-line intro for a reshare from the company page (if one exists); Basem clicks Reshare himself.

## WS5: Google Business Profile for GrowVera: not to be created

The brief asked for a GrowVera Business Profile. `ops/seo/google-business-profile.md` records the owner decision of 11 Dec 2026: GrowVera has no profile of its own, because all its work is by phone and video and Google's guidelines allow a profile only for a business customers visit or that travels to them. No Chrome task is written for it. If Basem's situation changes (he starts visiting installers), raise it again first.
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
