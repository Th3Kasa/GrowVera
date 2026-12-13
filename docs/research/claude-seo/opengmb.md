# OpenGMB: health-score checks, GrowVera profile checklist, deployment, licence

Source: read-only clone at `/home/user/synectus/opengmb`, commit `fb5ef2ff9ab686ac8f336387907b0b4082b1dc72`. Nothing was run from it and nothing contacted Google. Complements `docs/research/2026-12-ws6-opengmb-gbp-api.md` (same commit).

## 1. The health score in the code

Files: `packages/core/src/healthcheck/evaluate.ts` (checks, `scoreOf`), `healthcheck/similarity.ts`, `healthcheck/categories.ts`, `config/healthcheck.ts` (thresholds), `actions/healthcheck.ts` (skips, MCP action).

**Weights: there are none.** Each check has an `importance` label (necessary, important, nice) that only orders and colours the list. `scoreOf` = passed / (passed + failed), rounded to a percent. `unknown` (a Google read failed) and `skipped` (a person skipped it, `locations.healthcheckSkip`) are left out of the total. Every threshold is OpenGMB's own rule of thumb, not a Google limit (stated in `config/healthcheck.ts`). 24 checks: 7 necessary, 10 important, 7 nice.

| # | Check id | Importance | What it inspects | Pass condition |
|---|---|---|---|---|
| 1 | description | necessary | Profile description | Non-empty, at most 750 characters (`PROFILE_LIMITS`), no link (scheme, `www.`, or a bare .com/.net/.org/.au etc domain) |
| 2 | description_quality | important | Description text | At least 250 characters; capitals at most 50% of letters; no word of 4+ letters used more than 4 times |
| 3 | description_keywords | nice | Description vs top 5 stored search terms (Performance, 3 months) | At least 40% of the top 5 terms present. Unknown with no stored data |
| 4 | primary_category | necessary | Primary category | Set |
| 5 | additional_categories | important | Additional categories | At least 1 |
| 6 | category_fit | important | Categories vs top competitors (live DataForSEO profiles only) | Primary used by 50%+ of at least 3 competitors, and no category used by 50%+ of them is missing. Else unknown |
| 7 | regular_hours | necessary | Regular hours | At least 1 opening period |
| 8 | special_hours | nice | Special hours | At least 1 period dated today or later |
| 9 | phone | necessary | Primary phone | Non-empty |
| 10 | website | necessary | Website URL | Non-empty |
| 11 | website_utm | nice | Website URL query | Has a `utm_` parameter |
| 12 | service_items | nice | Services list | At least 1 |
| 13 | photo_count | important | Owner photos | At least 10 |
| 14 | recent_photo | important | Newest photo age | Within 30 days |
| 15 | logo_photo | important | Photo category PROFILE | Present |
| 16 | cover_photo | important | Photo category COVER | Present |
| 17 | recent_post | important | Newest LIVE local post (first 20) | Within 7 days |
| 18 | unreplied_reviews | necessary | Synced reviews, last 30 days | Zero needing a reply |
| 19 | average_rating | important | Average star rating of synced reviews | At least 4.0. Unknown with no rated review |
| 20 | new_reviews | nice | Reviews in last 30 days | At least 1 |
| 21 | verification | necessary | Google voice-of-merchant state | "In good standing" |
| 22 | place_action_link | nice | Booking/ordering links | At least 1 |
| 23 | attributes | nice | Attributes | At least 1 |
| 24 | duplicate_listing | important | This location vs the org's others | No other location with a near-identical name (bigram Dice 0.7) plus same address (0.8) or phone (last 9 digits) |

## 2. GrowVera Business Profile checklist (web UI, paste-ready)

Facts used: service-area business, Sydney, address hidden (owner decision), phone 02 8776 6399, https://www.growvera.com.au, help@growvera.com.au, founder Basem (first name only). No reviews yet: do not ask for, gate or reward any. Nothing below states a result, speed or guarantee.

Expected profile-score effect (using the OpenGMB rubric above): reviews #19 will be unknown, #20 will fail, #6 unknown, #8/#22/#23 are optional extras. Do not chase them with anything that is not true or not asked for.

1. **Sign in.** Open business.google.com in Basem's Brave browser, signed in as the GrowVera Google account (not a personal one). Never paste a password or code into chat.
2. **Check for an existing or duplicate listing.** Search "GrowVera" in Google Maps and the Business Profile manager. If a profile already exists, claim it, do not create a second one (check 24).
3. **Create the profile.** Add business, name exactly: `GrowVera` (no keywords added to the name; Google suspends for stuffed names).
4. **Choose service-area setup.** When asked "Do you want to add a location customers can visit?", answer No. Add service area: Sydney NSW, then Greater Sydney suburbs/regions Basem confirms. Do not enter a street address, so the address stays hidden. Only list areas GrowVera does serve.
5. **Primary category.** Type "Internet marketing service" and pick it if offered. Justification: GrowVera sells marketing and enquiry-handling work, not installation. Do not pick a solar or HVAC category: that would present GrowVera as an installer and risks suspension. If it is not offered, try "Marketing agency". Mark in the task result which exact names exist in the UI (category names change; unverified).
6. **Secondary categories.** Try "Marketing agency", "Marketing consultant" (each only if offered; stop at two or three). Skip anything you cannot honestly stand behind. Needs checking in the UI: all category names here are from general knowledge, not confirmed against Google's current list.
7. **Phone.** 02 8776 6399 as primary. No second number.
8. **Website.** `https://www.growvera.com.au/?utm_source=google&utm_medium=organic&utm_campaign=gbp` (UTM so profile visits are separable in analytics; check 11).
9. **Hours.** Set the real hours Basem confirms (do not invent; if calls are not taken at set times, pick the hours enquiries are answered). Add special hours before public holidays later.
10. **Verification.** Follow Google's prompt for service-area businesses with a hidden address; it may require a video or live-call verification. Basem completes any code or video step himself. Record which method Google offered. Until verified, the profile may not show publicly.
11. **Description** (paste; 608 characters, limit 750; no link; `findBannedClaims` returned `[]`):

   > GrowVera is a Sydney-based service-area business that helps Australian solar, battery and ducted heating and cooling installers handle their enquiries. We check how your website and Google profile turn enquiries into quote requests, set up a missed-call text-back on a tool in your name, tidy your Business Profile, and follow up older quotes. Start with a free Enquiry and Visibility Scorecard: send your business name and suburb and Basem checks it by hand and emails it to you. Paid work is set out in a written scope before you pay, in Australian dollars. Call 02 8776 6399 or email help@growvera.com.au.

   Caution: Google disallows links in descriptions, so the email is plain text and no URL appears. Phone/email in a description is allowed but may be trimmed by Google; if rejected, delete that last sentence.
12. **Services** (Edit services; add each as a custom service, prices exactly as `src/lib/plans.ts`):
    - Enquiry and Visibility Scorecard, Free: "Send your business name and suburb. Basem checks your website enquiry path and your Google rating and review count next to nearby installers, then emails you the Scorecard."
    - Stop the Leaks, A$990 one-off: "One-off work on the problems your Scorecard found, with the work list agreed in writing before you pay."
    - Never Miss a Job, A$1,350 a month: "Monthly work on missed-call text-back, quote follow-up, Google reviews and your profile, set out in a written scope before you pay."
    - Pipeline, A$2,450 a month: "Everything in Never Miss a Job across every lead source and a wider territory, with a written scope before you pay."

    (Service descriptions tested together with `findBannedClaims`: `[]`, 657 characters. Re-run `findBannedClaims` if any wording is edited. Prices are as of `plans.ts` today; recheck it before pasting.)
13. **Photos.** Upload at least 10 real images over time: logo as the profile photo, a cover image (both made by GrowVera; no stock images of installs we did not do, no fake team photos). Add one new photo at least monthly (checks 13 to 16).
14. **Booking/appointment link.** Add the live Scorecard request page URL from the site, only after confirming the path in the browser (check 22).
15. **Attributes.** Set only those that are true and offered in the UI, such as online appointments or online estimates, if applicable.
16. **Reviews.** Do not request, gate, filter, incentivise or reply-bait reviews. When a real review arrives, reply the same week; check 18 counts unanswered ones. Review link handling is separate and outside this checklist.
17. **First post** (Add update, type "What's new"; 387 characters; `findBannedClaims` returned `[]`; add button "Learn more" pointing to the Scorecard page):

   > GrowVera is new on Google. We work with Australian solar, battery and ducted heating and cooling installers on how enquiries are handled: the website enquiry path, unanswered calls and older quotes. Our free Enquiry and Visibility Scorecard starts with your business name and suburb. Basem checks it by hand and emails it to you. Ask for yours on 02 8776 6399 or at help@growvera.com.au.

   Note: an earlier draft said "missed calls" and was flagged by the claims guard (causal/loss claim), so "unanswered calls" is used. Then post roughly weekly if capacity allows (check 17 wants one within 7 days); a Scorecard how-to or a rebate-date note, each checked first.
18. **Re-run the claims check** on anything edited later: from `/home/user/GrowVera`, `npx tsx` a small script calling `findBannedClaims(text)` from `src/lib/claims.ts`.

## 3. Deploying OpenGMB itself

Marker: **O** = owner-gated (Basem only), **A** = agent-doable (in a cloud/local session with Basem's go-ahead where money or a server is involved).

| # | Step | Who |
|---|---|---|
| 1 | Decide to deploy. Tool value is thin until API access is approved; GrowVera has no profile of its own yet (prior note) | O |
| 2 | Linux VPS: Docker Engine 24+ with Compose; about 4 GB RAM free during the image build, 2 GB disk. Buy and pay | O |
| 3 | A public hostname for web and one for worker, with HTTPS via Caddy/nginx/Traefik (the stack does no TLS). Create DNS records | O (registrar/DNS login); config files A |
| 4 | Clone the repo at the pinned commit; `cd deploy/selfhost`; `cp .env.example .env` | A |
| 5 | Generate `POSTGRES_PASSWORD`, `BETTER_AUTH_SECRET`, `ENCRYPTION_KEY`, `AUDIT_CHECKPOINT_KEY` with `openssl`; set `WEB_URL`, `WORKER_PUBLIC_URL`, `OWNER_EMAIL`, `OWNER_PASSWORD`. Secrets go straight to Basem's password manager, never chat or the repo | O (holds the secrets); script A |
| 6 | Bind ports to 127.0.0.1 behind the proxy; keep `GOOGLE_BUSINESS_API_MODE=mock` | A |
| 7 | Google Cloud project: create it and note the project number | O |
| 8 | Apply for Business Profile API "Basic API Access" from an account that is owner/manager of a profile verified 60+ days. Check Cloud Console quota: 0 QPM pending, 300 approved. Do not resubmit | O |
| 9 | After approval: enable Account Management, Business Information, Performance, Notifications and legacy My Business APIs | O |
| 10 | OAuth consent screen: External, scope `https://www.googleapis.com/auth/business.manage`, add Basem as test user (refresh tokens expire after 7 days in Testing) | O |
| 11 | Web OAuth client with redirects `<WEB_URL>/api/google/callback` and `<WEB_URL>/api/auth/callback/google`; put ID and secret in `.env` | O creates, O pastes |
| 12 | `docker compose up -d --build`; check `docker compose ps` and migrate log "migrations applied" | A |
| 13 | Sign in as owner, change password, enrol TOTP (required), save backup codes | O |
| 14 | Connect Google (Settings, Google); switch to `live` only when quota shows 300; leave `GOOGLE_BUSINESS_WRITES` unset first (read-only) | O |
| 15 | Optional: `ANTHROPIC_API_KEY` (AI drafts, reply suggestions); the prior note says leave it empty to keep drafting in GrowVera's own pipeline | O (key) |
| 16 | Optional: DataForSEO login/password (rank tracking, competitor categories for check 6); billed to Basem at their price | O |
| 17 | Optional: Resend key and verified domain for the digest; Pub/Sub push for review notifications; Maps browser key | O |
| 18 | Backups: cron `pg_dump`, copy off the machine, back up `.env` (especially `ENCRYPTION_KEY`) separately; uptime check script from another machine | A script, O credentials |

**Connecting to Claude (MCP).** The MCP server is at `<WEB_URL>/mcp` (or `MCP_PUBLIC_URL`), Streamable HTTP, health at `/healthz`. Two routes:
- OAuth: paste the address into claude.ai, Claude Desktop connectors or Claude Code, choose Connect, sign in to OpenGMB with the authenticator code, then pick Read only or Read and write. Needs a public https address. **O** (the sign-in and approval).
- Token: create a token in Settings, API tokens (or `docker compose run --rm --no-deps mcp pnpm token:create <email> "<name>"`), then `claude mcp add --transport http opengmb https://<mcp-host>/mcp --header "Authorization: Bearer sgmb_..."`. Token creation **O**; the `claude mcp add` line is **A** once Basem supplies the token out of band.

Use a human-in-the-loop token: it can draft and submit but not approve or publish; posts and profile edits always need a person, and replies to 1 to 3 star reviews always need a person. Also exposes a `healthcheck` action (the 24 checks above) as a read-only MCP tool.

## 4. Licence and trademark

- `LICENSE`: MIT, "Copyright (c) 2026 Synectus Private Limited". Confirmed (first lines read; the standard MIT text follows). Fork, change and self-host allowed; keep the copyright notice. A `THIRD_PARTY_NOTICES.md` also exists (not audited here).
- `TRADEMARKS.md`: the code licence does not cover the OpenGMB name or logo (trademarks of Synectus Private Limited). A modified version that is distributed or hosted must use a name and logo not confusingly similar. Accurate statements such as "works with OpenGMB", "compatible with OpenGMB" or "based on OpenGMB" are fine in plain text, without the logo and without implying endorsement. Not allowed without written permission: "OpenGMB" in a product, company or domain name, or bidding on it in search ads. Unchanged copies may keep the name. Contact: info@synectus.com.
- Implication for GrowVera: an unchanged private self-host for our own use is fine. Do not brand a client-facing service "OpenGMB", do not use it in a domain (for example opengmb.growvera.com.au is not allowed), and describe it only as "built on" or "works with" it if mentioned at all.

## Uncertainties

- Category names in section 2 are unverified; confirm in the UI.
- Google may refuse a phone or email inside the description; fallback noted.
- API-access approval timing and the 60-day verified-profile requirement come from the prior note, not re-checked.
