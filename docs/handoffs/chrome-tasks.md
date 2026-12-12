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
