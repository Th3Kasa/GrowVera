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
| Deploys | Vercel on every push to `main` | Workers Builds on every push to `main` (step 6) |
| Env vars | Vercel project env | Worker secrets (runtime) + Workers Builds variables (build time) |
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

1. Cloudflare dashboard → Add a domain → `growvera.com.au` → **Free** plan.
2. Cloudflare scans and imports records. **Do not trust the scan.** Compare
   every record against your list from step 1, one by one:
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
that `cloudflare.config.ts` does not declare, but keeps secrets. Copy values
from the Vercel project (Settings → Environment Variables → Production).

Production secrets go on the Worker **`growvera`** only, never on `growvera-preview`
(the preview is a separate Worker with its own test-only secrets).

Dashboard: Workers & Pages → `growvera` → Settings → Variables and Secrets →
Add → Type **Secret**. Or from a terminal (logged in with `npx cf auth login`):

```sh
npx cf workers secrets update ADMIN_PASSWORD --worker growvera --type secret_text
```

Required (the site breaks without them):
`AIRTABLE_API_KEY`, `AIRTABLE_BASE_ID`, `ADMIN_PASSWORD`, `ZOHO_SMTP_PASS`,
`NOTIFY_TO`, `CAL_WEBHOOK_SECRET`.

Needed for instant delivery: `GITHUB_DISPATCH_TOKEN` (and `GITHUB_REPO` if not
`th3kasa/growvera`). Without it the site cannot start `deliver.yml` the moment a
request arrives, and Scorecards wait for the hourly sweep at minute 17.

Set if Vercel has them today:
`UNSUBSCRIBE_SECRET` (needed for any marketing email), `STRIPE_SECRET_KEY`,
`STRIPE_WEBHOOK_SECRET`, `STRIPE_PRICE_ID_AUDIT`, `ZOHO_SMTP_USER`,
`ZOHO_SMTP_HOST`, `ZOHO_SMTP_PORT`, `NOTIFY_FROM`, `GITHUB_DISPATCH_TOKEN`,
`GITHUB_REPO`, `AGENTS_ENABLED`, `AGENT_TOKEN_*` (one per bot),
`PAID_AUDIT_ENABLED`, `NEXT_PUBLIC_SITE_URL`, `AIRTABLE_*_TABLE` overrides,
`SUPABASE_URL`, `SUPABASE_SERVICE_ROLE_KEY`.

**Stripe:** the workers.dev preview may only ever hold **test-mode** keys
(`sk_test_…`, a test-mode `whsec_…`). Swap to live keys in step 7, at the
moment the live webhook moves, and never before.

`DEPLOY_ENV` is **not** a secret: the build sets it (see below).

Check with `npm run preflight -- --only site` from a shell that has the same
names exported (Cloudflare cannot read secrets back; `npx cf workers secrets list --worker growvera` shows names only).

### Build-time variables

Prerendered pages (home, pricing, industry pages and so on) are rendered **on
the build machine**, so these must be set where the build runs, not only on
the Worker:

| Variable | Production value |
|---|---|
| `DEPLOY_ENV` | `production` (anything else builds a noindex preview) |
| `PUBLIC_ENGINES` | same as the GitHub Actions variable |
| `PAID_AUDIT_ENABLED` | same as Vercel |
| `FREE_CHECK_LIVE` | same as Vercel |
| `NEXT_PUBLIC_SITE_URL` | same as Vercel, or unset (defaults to `https://www.growvera.com.au`) |

`PAID_AUDIT_ENABLED` and `NEXT_PUBLIC_SITE_URL` go in **both** places (Worker
secret and build variable).

## 5. Attach the domains, then switch nameservers (day 2, inside a quiet hour)

1. Deploy production once by hand, from a clean checkout of `main` after the
   PR merged:
   ```sh
   npm ci
   DEPLOY_ENV=production PUBLIC_ENGINES=… PAID_AUDIT_ENABLED=… FREE_CHECK_LIVE=… npm run deploy:vinext:production
   ```
   The script builds, then runs `scripts/robots-guard.mjs production`, which
   refuses to upload unless the Worker's `DEPLOY_ENV` binding is `production`
   and every prerendered public page says `index, follow`. (A build made without
   `DEPLOY_ENV=production` would otherwise ship the whole site noindex.)
   Check the workers.dev URL now says `index, follow`:
   `curl -s https://growvera.th3kasax.workers.dev/ | grep -o '<meta name="robots"[^>]*>'`.
2. Workers & Pages → `growvera` → Settings → Domains & Routes → Add →
   **Custom domain** → `www.growvera.com.au`. Cloudflare creates the DNS record
   and certificate. Only www is a custom domain: www is the canonical host.
3. **Apex → www, permanent.** Today Vercel answers `growvera.com.au` with a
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

Vercel deploys `main` on every push today. Replace that with Workers Builds:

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
node scripts/hosting-check.mjs https://www.growvera.com.au
```

Then by hand:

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
  `VERCEL_ENV` entry in `lib/envSpec.ts`, and the preflight `--only vercel`
  alias in `scripts/preflight.ts` (and its line in `scripts/preflight-test.ts`).
- Remove the `.vercel` entry from `.gitignore`.
- Remove Vercel from the privacy page host lines (Section 5 host bullet,
  Section 6 "Hosting logs"). That's a public-copy change: the lawyer sees it
  first, and "Last updated" changes with it.
- Remove Vercel from `docs/data-deletion.md` (request logs line) and from
  the "until the DNS cutover" notes in `ops/README.md`,
  `ops/agents/website.md`, `pipeline/research/SETUP.md`, `docs/BUILD_BRIEF.md`,
  `.env.example`, `lib/freeCheck.ts`, `lib/site.ts` and `pipeline/deployer.ts`.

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
