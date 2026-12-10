# Cutover: Vercel → Cloudflare Workers

Owner runbook. Takes about 2 hours of hands-on time spread over 2–3 days (TTLs
have to expire). Nothing here is automated: every step is yours to run, in
order. Stop at any **STOP** line if the check fails and keep Vercel live.

What changes: the site is served by the `growvera` Worker (built with vinext)
instead of the Vercel project. What does not change: Airtable stays the CRM
(D1 is a separate, flagged switch: `docs/hosting/d1-plan.md`), Zoho still
sends and receives email, GitHub Actions still runs the pipeline, Stripe and
Cal.com keep their accounts. Only their webhook URLs' host changes underneath.

| | Before | After |
|---|---|---|
| Site host | Vercel project `growvera-site` | Worker `growvera` on Cloudflare account `7a446db6…7223` |
| DNS | current DNS host (check step 1) | Cloudflare, Free zone plan |
| Deploys | Vercel on every push to `main` | GitHub Actions `deploy-worker.yml`: by hand first (step 5.1), then on every push to `main` (step 6) |
| Env vars | Vercel project env | Worker secrets (runtime) + GitHub Actions variables (build time) |
| Indexing switch | `VERCEL_ENV` | `DEPLOY_ENV` (falls back to `VERCEL_ENV`) |

## 0. Before you start

- PR #38 ("Move hosting to Cloudflare Workers") can merge any time once you
  are happy with it, in the order #39 → #38 → #37 (#37 needs #38 first).
  Merging changes nothing for the live site: Vercel keeps serving `main` until
  the DNS step (§5). The privacy page names both hosts during the move.
  Recommended: have the lawyer sign off that privacy diff (it is in the PR
  body) before merging.
- The preview (Worker `growvera-preview`, `https://growvera-preview.th3kasax.workers.dev`) has passed
  `node scripts/hosting-check.mjs https://www.growvera.com.au https://growvera-preview.th3kasax.workers.dev`
  with `EXPECT_ROBOTS=noindex`.
- Have to hand: Vercel dashboard, your domain registrar login (for .com.au,
  whoever you bought growvera.com.au from), Cloudflare dashboard, Zoho Mail
  admin, Stripe dashboard (live mode), Cal.com.

## 1. Export the current zone (day 1)

1. Find who answers DNS today: run `dig NS growvera.com.au +short` (or use
   https://dns.google/query?name=growvera.com.au&type=NS). The answer is the
   DNS host: Vercel (`ns1.vercel-dns.com`), your registrar, or something else.
2. In that DNS host's dashboard, export the zone as a BIND file if it offers
   one (Vercel: Domains → growvera.com.au → DNS records → export). If it does
   not, screenshot every record. Save it somewhere private, **not in the repo**.
3. Write down every record. Expect at least:

   | Name | Type | What it is |
   |---|---|---|
   | `@` | MX (×2–3) | Zoho: `mx.zoho.com.au`, `mx2.zoho.com.au`, `mx3.zoho.com.au` |
   | `@` | TXT | SPF, e.g. `v=spf1 include:zohomail.com.au ~all` |
   | `<selector>._domainkey` | TXT | Zoho DKIM (Zoho Mail admin → Email Authentication → DKIM shows the selector) |
   | `_dmarc` | TXT | DMARC policy |
   | `@` | TXT | `zoho-verification=…` |
   | `@` | TXT | `google-site-verification=…` (Search Console), if present |
   | `@`, `www` | A / CNAME | today pointing at Vercel; these are the only ones that change |
   | anything else | | Cal.com, Stripe domain verification, CAA records: copy as they are |

## 2. Lower TTLs (day 1, then wait)

At the current DNS host, set the TTL of the `@` and `www` records, and of the
MX records, to 300 seconds (5 minutes). Then wait at least as long as their
**old** TTL (often 1 hour; up to 24 hours) before step 5.

## 3. Add the zone to Cloudflare (day 1)

1. **You click:** Cloudflare dashboard → Add a domain → `growvera.com.au` →
   **Free** plan → continue through the record scan (the deploy token cannot
   create zones).
2. Cloudflare scans and imports records. **Do not trust the scan.** Ask the
   cloud agent to compare the imported records with your export from step 1:
   it lists the zone's records through the API (read-only) and reports every
   difference. Or compare them yourself, one by one:
   - MX: same hosts, same priorities.
   - SPF TXT: identical string. Only one `v=spf1` record may exist.
   - DKIM TXT: identical selector name and full value (long values are easy
     to truncate; compare the last 10 characters).
   - DMARC, Zoho verification, Google verification: identical.
   - Every mail-related record must be **DNS only (grey cloud)**. Proxying
     breaks mail.
3. Delete the imported `@` and `www` A/CNAME records that point at Vercel.
   Step 5 recreates www as a Worker custom domain and the apex as a proxied placeholder record plus a permanent redirect to www.
4. Security settings for the zone: SSL/TLS mode **Full (strict)**; leave Bot
   Fight Mode **off** for now. It sets a `__cf_bm` cookie, and the privacy
   page says the site sets no tracking cookies. Ask the lawyer before turning it on.
5. Do **not** change nameservers yet.

## 4. Set the Worker's configuration (day 1)

### Runtime secrets

Every variable `lib/envSpec.ts` lists as `site-runtime` goes on the Worker as a
**secret**, even the non-sensitive ones. A deploy removes plain-text variables
that `cloudflare.config.ts` does not declare, but keeps secrets.

Production secrets go on the Worker **`growvera`** only, never on `growvera-preview`
(the preview is a separate Worker with its own test-only secrets).

Dashboard: Workers & Pages → `growvera` → Settings → Variables and Secrets →
Add → Type **Secret**. Or from a terminal (logged in with `npx cf auth login`):

```sh
npx cf workers secrets update ADMIN_PASSWORD --worker growvera --type secret_text
```

The live site runs with exactly 10 variables today (owner's screenshot,
10 Dec 2026). The Worker gets those 10 plus one new one, 11 in all. Seven are
locked and cannot be revealed, so each comes from its source:

| # | Secret | Where the value comes from |
|---|---|---|
| 1 | `AIRTABLE_API_KEY` | A new personal access token: airtable.com/create/tokens → Create token, scopes `data.records:read`, `data.records:write`, `schema.bases:read`, access to the GrowVera base only. GitHub Actions uses the same key: put the new token in the repo secret `AIRTABLE_API_KEY` too, then delete the old token once the cutover holds. |
| 2 | `ZOHO_SMTP_PASS` | A new Zoho app password: accounts.zoho.com → Security → App Passwords → Generate. GitHub Actions sends Scorecards with the same password: update the repo secret `ZOHO_SMTP_PASS` too, then revoke the old one once the cutover holds. (The founder-email test on the preview already used one; a separate one for production makes revoking easy.) |
| 3 | `STRIPE_SECRET_KEY` | Stripe Dashboard (live mode) → Developers → API keys → Secret key → Reveal, or a new restricted key with the same permissions. Set it in step 7 when the webhook moves, not before. |
| 4 | `STRIPE_WEBHOOK_SECRET` | Stripe Dashboard (live mode) → Developers → Webhooks → the live endpoint → Signing secret → Reveal. Step 7. |
| 5 | `CAL_WEBHOOK_SECRET` | Pick a new random value (`openssl rand -base64 32`) and set it in **both** places: here, and Cal.com → Settings → Developer → Webhooks → the GrowVera webhook → Secret. Until both match, bookings are refused. |
| 6 | `ADMIN_PASSWORD` | Your own, the one you use for `/admin` today, or a new one. |
| 7 | `UNSUBSCRIBE_SECRET` | A new value is safe (`openssl rand -base64 32`). See the note below. |
| 8 | `NOTIFY_TO` | Copy from the Vercel list (plain). |
| 9 | `ZOHO_SMTP_USER` | Copy from the Vercel list (plain). |
| 10 | `AIRTABLE_BASE_ID` | Copy from the Vercel list (plain). |
| 11 | `GITHUB_DISPATCH_TOKEN` | **New.** A fine-grained GitHub token: github.com → Settings → Developer settings → Fine-grained tokens → Generate, repository `th3kasa/growvera` only, permission Actions: Read and write (nothing else). |

`GITHUB_REPO` is not needed: the code defaults to `th3kasa/growvera`.

Why `GITHUB_DISPATCH_TOKEN`: the live site has never had it, so it has never
started a delivery run the moment a request arrives (0 dispatched
runs). Every Scorecard has waited for the scheduled sweep. With it, delivery
starts within a minute.
Without it, a Scorecard waits for the `deliver.yml` sweep, which runs every
3 hours (`17 */3 * * *`, from 10 Dec 2026), so up to 3 hours. GitHub runs
schedules only from `main`: until this PR merges, the hourly schedule on
`main` stays in force.

**`UNSUBSCRIBE_SECRET`, why a new value is safe.** The secret signs unsubscribe
links in marketing email and the short-lived (24 hour) token behind the optional
questions after the enquiry form. Going by the code on `main`, no marketing
email with a signed link can have gone out:
- the only senders of marketing email are the cold-email engine
  (`pipeline/outreach.ts`), frozen since 11 Nov 2026, whose workflow does not
  even carry the secret, and the agents API, which needs an `AGENT_TOKEN_*` the
  live site has never had;
- Scorecard and payment emails are transactional and carry no unsubscribe link.

What this rests on is the code, not the send log. If you know a marketing email
did go out, put the new value first and the old one after it, comma-separated
(`new,old`), so old links keep working. If the old value is lost, those links
stop verifying: honour any unsubscribe request by hand from `help@`. A new value
also breaks any enquiry-form follow-up page left open across the switch (it
expires within 24 hours anyway).

Not set today and not needed at cutover: `NOTIFY_FROM`, `GITHUB_REPO`,
`AGENTS_ENABLED`, `AGENT_TOKEN_*`, `PAID_AUDIT_ENABLED`, `NEXT_PUBLIC_SITE_URL`,
the Stripe price variables and the `AIRTABLE_*_TABLE` overrides. Add one only
when you switch that feature on.

Before setting `AGENTS_ENABLED` or any `AGENT_TOKEN_*`, add the agent platform
to /privacy section 5 as a processor: the agent API's `email.send` reads client
records and sends email on its behalf. `npm run preflight` warns while either is
set.

Leave the Vercel variables alone. They go with the Vercel project in step 9.

**Stripe:** the workers.dev preview may only ever hold **test-mode** keys
(`sk_test_…`, a test-mode `whsec_…`). Swap to live keys in step 7, at the
moment the live webhook moves, and never before.

`DEPLOY_ENV` is **not** a secret: the build sets it (see below).

Check with `npm run preflight -- --only site` from a shell that has the same
names exported (Cloudflare cannot read secrets back; `npx cf workers secrets list --worker growvera` shows names only).

### Build-time variables

Prerendered pages (home, pricing, industry pages and so on) are rendered **on
the build machine**, so these must be set where the build runs, not only on
the Worker. With the recommended GitHub Actions deploy, that means repository
variables (Settings → Secrets and variables → Actions → Variables):

| Variable | Production value |
|---|---|
| `DEPLOY_ENV` | `production` (anything else builds a noindex preview) |
| `PUBLIC_ENGINES` | same as the GitHub Actions variable |
| `PAID_AUDIT_ENABLED` | same as the live site today |
| `FREE_CHECK_LIVE` | same as the live site today |
| `NEXT_PUBLIC_SITE_URL` | same as the live site today, or unset (defaults to `https://www.growvera.com.au`) |

`PAID_AUDIT_ENABLED` and `NEXT_PUBLIC_SITE_URL` go in **both** places (Worker
secret and build variable).

## 5. Attach the domains, then switch nameservers (day 2, inside a quiet hour)

1. **Deploy production once, from GitHub (recommended).** After this PR is on
   `main`, and with the step 4 secrets on the Worker: GitHub → Actions →
   **Deploy Worker** → **Run workflow** → branch `main` → type
   `deploy-production` in the confirm box → Run. (Optional: your Zoho DKIM
   selector in the second box.) The run:
   - refuses any branch but `main`, and any other confirm text;
   - builds with `DEPLOY_ENV=production` and the GitHub Actions variables
     `PUBLIC_ENGINES`, `PAID_AUDIT_ENABLED` and `FREE_CHECK_LIVE` (the step 4
     build-time table);
   - runs `scripts/robots-guard.mjs production`, which refuses to upload unless
     the Worker is `growvera`, its `DEPLOY_ENV` binding is `production` and every
     prerendered public page says `index, follow`;
   - deploys, then runs `cutover:verify` on `https://growvera.th3kasax.workers.dev`
     (blocking) and on `https://www.growvera.com.au` (report only: until DNS
     moves, www is still Vercel and the apex answers 307).

   Alternative, from your own machine (a clean checkout of `main`, logged in
   with `npx cf auth login`):
   ```sh
   npm ci
   PUBLIC_ENGINES=… PAID_AUDIT_ENABLED=… FREE_CHECK_LIVE=… npm run deploy:vinext:production
   ```
2. **You click** (the deploy token has no rights on the new zone):
   Workers & Pages → `growvera` → Settings → Domains & Routes → Add →
   **Custom domain** → `www.growvera.com.au` → Add domain. Cloudflare creates the
   DNS record and certificate. Only www is a custom domain: www is the canonical
   host. Alternative: extend the deploy token with Zone → DNS Edit, Zone → Workers
   Routes Edit and Zone → Single Redirect Edit, scoped to **growvera.com.au only**,
   and the cloud agent does items 2 and 3 with your go.
3. **Apex → www, permanent** (you click, or the extended token above).
   Today Vercel answers `growvera.com.au` with a
   **307** (temporary) to www; after cutover it must be a **301** that keeps the
   path and query. Use a Cloudflare Redirect Rule (no Worker code; redirect
   rules run before the Worker):
   - DNS → Add record: `A`, name `@`, IPv4 `192.0.2.1`, **Proxied** (orange
     cloud). The address is a placeholder that is never reached; the proxy
     answers with the redirect. Do not attach the apex as a Worker custom domain.
   - Rules → Redirect Rules → Create rule (or the "Redirect from root to WWW"
     template): when *Hostname equals* `growvera.com.au`, then *Dynamic*
     redirect to `concat("https://www.growvera.com.au", http.request.uri.path)`,
     status **301**, **Preserve query string** on.
   - SSL/TLS → Edge Certificates: the zone's Universal certificate covers the
     apex, so `https://growvera.com.au` works before it redirects.
4. At the registrar, replace the nameservers with the two Cloudflare gives you
   in the zone's Overview page. For `.com.au` this can take a few hours to
   propagate.
5. While it propagates, both hosts serve the same build, so visitors see no
   difference.

**STOP if** after propagation (`dig NS growvera.com.au +short` shows
Cloudflare) any check in step 7 fails. Rollback is in step 8.

## 6. Deploys on push (day 2)

Vercel deploys `main` on every push today. Replace that with the same GitHub
Actions workflow (recommended): with your go, the cloud agent adds `main` to the
push trigger in `.github/workflows/deploy-worker.yml` (the commented line is
already there). Every push to `main` then runs the `production` job: build,
robots guard, deploy, verify. Nothing to click; the token and variables are
the ones step 5.1 already used.

Alternative, Workers Builds (Cloudflare builds from GitHub; needs you to
authorise Cloudflare's GitHub app):

1. Workers & Pages → `growvera` → Settings → Build → Connect →
   GitHub `Th3Kasa/GrowVera`, branch `main`.
2. Build command: **empty**. Deploy command: `npm run deploy:vinext:production`.
3. Build variables: the table in step 4 (`DEPLOY_ENV=production` and the rest).
4. Non-production branch builds: **off**. Worker Previews would run with the
   production Worker's live secrets. PRs keep their CI checks (the `Worker
   build (vinext)` job builds and tests every PR without deploying).

Leave the Vercel Git integration connected for the rollback window (step 8)
so it keeps building `main` too; it just stops receiving traffic.

## 7. Verify (day 2, right after propagation)

Run from your machine:

```sh
npm run cutover:verify -- https://www.growvera.com.au --dkim-selector <your Zoho DKIM selector>
node scripts/hosting-check.mjs https://www.growvera.com.au
```

`cutover:verify` is read-only. It checks: www 200 with no noindex; the apex
permanently redirecting to www with path and query; robots.txt and sitemap.xml;
`/admin` redirecting without a cookie; `GET /api/lead` refused; `/unsubscribe`
never claiming success without a receipt; and Zoho MX, SPF, DMARC and DKIM over
DNS-over-HTTPS. It exits 1 on any failure. Before cutover, the live site fails the
apex check (Vercel answers 307). It also fails the unsubscribe check until #39 is
on `main`. The preview URL passes it today.

The by-hand checks below cover the same ground, if you want to see it yourself:

- **Indexing (do this first).** On both the apex and www:
  ```sh
  for h in https://growvera.com.au https://www.growvera.com.au; do
    curl -sL "$h/" | grep -o '<meta name="robots"[^>]*>'      # must be: index, follow
    curl -sL "$h/pricing" | grep -o '<meta name="robots"[^>]*>' # must be: index, follow
    curl -sL -o /dev/null -w "%{url_effective} %{http_code}\n" "$h/robots.txt"   # 200
    curl -sL -o /dev/null -w "%{url_effective} %{http_code}\n" "$h/sitemap.xml"  # 200
  done
  curl -sL https://www.growvera.com.au/robots.txt   # Allow: /, Sitemap: https://www.growvera.com.au/sitemap.xml
  ```
  Then the apex redirect: permanent, path and query kept:
  ```sh
  curl -sI "https://growvera.com.au/pricing?plan=capture" | grep -iE "^HTTP|^location"
  # HTTP/2 301   (308 is also fine; 302/307 is NOT)
  # location: https://www.growvera.com.au/pricing?plan=capture
  curl -sI "http://growvera.com.au/" | grep -iE "^HTTP|^location"   # also ends at https://www.growvera.com.au/
  ```
  Any `noindex` here means production was built as a preview: redeploy with
  `npm run deploy:vinext:production` at once (the guard should have stopped
  it; if it did not, roll back, step 8).

- **Email (Zoho).** Send a test to and from `help@growvera.com.au` and
  `admin@growvera.com.au`. At https://mxtoolbox.com/SuperTool.aspx check MX,
  SPF, DKIM and DMARC for growvera.com.au. Then send yourself a mail-tester.com
  test from Zoho and confirm SPF and DKIM pass.
- **Founder alerts from the Worker (nodemailer over Zoho SMTP 465).** Submit
  the Scorecard form on the live site with your own email. You must receive
  the founder alert. If not, check Workers logs (`growvera` → Logs) for
  `[notify] send failed`. This is the one part never sent for real before
  cutover; see "If nodemailer fails" below.
- **Lead form.** The submission above appears in Airtable Leads with
  `ConsentText` = `consent-v3` and the marketing box unticked unless you ticked it.
- **Stripe (live).** In the Stripe dashboard (live mode) → Developers →
  Webhooks → your endpoint: the URL stays `https://www.growvera.com.au/api/stripe-webhook`.
  Set the Worker secrets `STRIPE_SECRET_KEY` and `STRIPE_WEBHOOK_SECRET` to the
  **live** values now. Then press "Send test webhook" (any event type the
  handler ignores, or `customer.subscription.updated` on a test object). The
  dashboard must show `200`.
- **Cal.com.** Settings → Developer → Webhooks → your webhook → "Ping test".
  Must return 200 (a 503 means `CAL_WEBHOOK_SECRET` is missing on the Worker).
- **Unsubscribe.** Visit `/unsubscribe` (shows the write-to-us page) and
  `/unsubscribe?t=bad` ("not valid"). A real token only from a real marketing
  email.
- **Admin.** `/admin` sends you to `/admin/login`; sign in works.
- **Search Console.** URL inspection of `https://www.growvera.com.au/`: indexing allowed.

**Verified 10 December 2026:** the founder-email path works from the Worker. On
`growvera-preview` (Zoho SMTP 465 via nodemailer in workerd) a test lead sent
both alerts to help@: "New free check request" and the optional-questions
alert. After cutover, repeat the test once on production with the production
secrets.

The preview stores leads in its own D1 (`growvera-crm-preview`), which
`deliver.yml` never reads, and has no `GITHUB_DISPATCH_TOKEN`. A preview lead
is therefore never delivered; its alert says so. That is expected.

### If nodemailer fails on Workers

Do not switch email provider on the spot: that changes SPF and DKIM. Roll back
(step 8), then decide. Options in order of effort: Zoho's port 587 with
STARTTLS (`ZOHO_SMTP_PORT=587` needs a one-line code change, since
`lib/notify.ts` hard-codes `secure: true`); Zoho's HTTP mail API; or a mail
API provider (needs new SPF/DKIM records).

## 8. Rollback (any time in the 2 weeks)

The Vercel project is untouched and still building `main`.

- **Fast (minutes):** remove the `www` custom domain (Worker → Domains & Routes),
  disable the apex redirect rule and delete the placeholder apex `A` record, then add
  `CNAME www → cname.vercel-dns.com` and the apex `A 76.76.21.21` (check the
  values Vercel shows under Project → Domains). Proxy status **DNS only**.
- **Full:** set the registrar's nameservers back to the old DNS host (its zone
  is still there; raise its TTLs back afterwards).
- Revert the privacy page host lines if you stay on Vercel.

## 9. Post-cutover cleanup (after the 2-week rollback)

Only once the 2 weeks are up and you no longer want Vercel as a rollback.
**Each item is your own go**, done in one small PR, or in the dashboards
where noted.

Code and docs (one small PR):
- Delete `vercel.json`.
- Drop the `VERCEL_ENV` fallback: `deployEnv()` in `lib/site.ts`, the
  `VERCEL_ENV` entry in `lib/envSpec.ts`, and the `VERCEL_ENV` mentions in
  `scripts/seo-html-check.mjs` and this runbook's Before/After table.
- Remove the `.vercel` entry from `.gitignore`.
- Remove Vercel from the privacy page host lines (Section 5 host bullet,
  Section 6 "Hosting logs"). That's a public-copy change: the lawyer sees it
  first, and "Last updated" changes with it.
- Remove Vercel from `docs/data-deletion.md` (request logs line).

Dashboards:
- **GitHub:** disconnect the Vercel GitHub integration from this repository.
  This removes the "Vercel Preview Comments" check and the bot comments.
  Check first that no other repo you care about uses the app.
- **Vercel:** remove the domains from the `growvera-site` project, then delete
  (or pause) **that project only**. The team holds 8 other projects; leave
  them alone.
- **DNS:** raise TTLs back to Auto.
- **workers.dev route:** decide whether to keep it. Recommendation: turn it off
  (Worker → Settings → Domains & Routes → workers.dev → Disable). With it on,
  the same site is reachable on a second host. Canonical tags already point at
  www, so this is about tidiness and attack surface, not SEO.
- **Tokens:** rotate the Cloudflare API token used during the move
  (`growvera-deploy`'s replacement), in both the GitHub secret and the
  environment.

## Reference

- Build locally: `DEPLOY_ENV=production npm run build:vinext`, serve the Worker
  build in workerd: `npm run start:vinext` (port 4173).
- Test a local Worker build with fake secrets: put them in `.dev.vars`
  (gitignored) and build with `VINEXT_LOCAL_SECRETS=1`.
- vinext Cloudflare docs: https://github.com/cloudflare/vinext/blob/main/docs/deploying/cloudflare.mdx
