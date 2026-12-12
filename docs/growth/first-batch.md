# First cold-email batch: run sheet

For Basem. Every command below exists in `pipeline/leadgen/cli.ts`; run `npm run leads` with no arguments to see them all.

> **Automatic outreach** (owner decision, 10 Dec 2026): the tool finds addresses on installers' own websites and sends by itself during business hours, **off until you switch it on**. Setup first, then "Automatic outreach" below.

## Local setup (once)

### 1. Install

- **Node.js 22** (the LTS version) from nodejs.org. Check: `node -v` shows `v22…`.
- **Git** from git-scm.com, if it isn't installed already.

### 2. Get the code

```
git clone https://github.com/Th3Kasa/GrowVera.git
cd GrowVera
git checkout main
npm ci
```

Before each session: `git pull` then `npm ci`.

### 3. The `.env` file

Create a file called `.env` in the `GrowVera` folder. Git ignores it, so it is never uploaded. The tool reads it by itself. Type the values in yourself; never paste them into chat.

```
# Unsubscribe links: the same value as the Cloudflare Worker's UNSUBSCRIBE_SECRET.
UNSUBSCRIBE_SECRET=

# Finding installers (see "Google Places key" below).
GOOGLE_PLACES_API_KEY=

# The CRM. `send` refuses to get any email ready without it, because it must
# check the do-not-contact list first.
# After the move to Cloudflare:
CRM_BACKEND=d1
CLOUDFLARE_ACCOUNT_ID=
D1_DATABASE_ID=
CLOUDFLARE_D1_TOKEN=
# Before the move, instead: leave CRM_BACKEND out and set
# AIRTABLE_API_KEY=
# AIRTABLE_BASE_ID=
```

- `D1_DATABASE_ID` is the id of `growvera-crm`, the production database, shown in Cloudflare under Storage & Databases → D1.
- `CLOUDFLARE_D1_TOKEN` is an API token with **D1 Edit** permission only. Create it in Cloudflare under My Profile → API Tokens.

### 4. Google Places key

`discover` runs on your computer, so the key goes only in your `.env`. The lead tool needs no GitHub secret. (Separately, the Scorecard job, `deliver.yml`, can read a `GOOGLE_PLACES_API_KEY` GitHub secret for its Google profile checks. Without one, those checks are skipped. That is a separate choice; use a separate key if you set it.)

1. Go to console.cloud.google.com and create a project, for example "GrowVera leads".
2. Turn on billing for the project. Under Billing → Budgets & alerts, set a small monthly budget with an email alert, for example A$10.
3. Open APIs & Services → Library, find **Places API (New)** and choose Enable.
4. Open APIs & Services → Credentials → Create credentials → API key.
5. Edit the key. Under API restrictions, choose "Restrict key" and tick only **Places API (New)**. Save.
6. Put the key in `.env` as `GOOGLE_PLACES_API_KEY`.

**Expected cost: unverified.** This session could not open Google's pricing page.

- **Usage:** one search per area and trade: 8 areas × 2 trades = 16 searches a week if you run them all weekly. Plus one "is it still open" check per first email prepared (up to the weekly cap: 20 a week to start, 50 at 10 a day). Together, roughly 150 calls a month to start and about 290 at 10 emails a day.
- **Price tier:** the search asks for rating, review count, phone and website. Google prices those fields at a higher tier than a plain search.
- **Free allowance:** Google gives a free monthly allowance on each kind of call, and this volume is likely to fit inside it.

Check the Places API (New) prices on Google's pricing page before you rely on that. The budget alert from step 2 is the backstop.

### 5. Back up the lead records

Everything the tool knows lives in the `pipeline/.leadgen/` folder:

- `leads.json`: the leads;
- `queue.json`: the drafts and their status;
- `events.jsonl`: every send, opt-out and consent;
- `contacts.jsonl`: each address you recorded, with where and when you saw it.

Git ignores this folder, so it exists only on your computer.

- **Why it matters:** `contacts.jsonl` is the proof of why each business was emailed, and the law puts that proof on us. `events.jsonl` holds every opt-out. Never edit or delete either file.
- **How to back up:** at the end of every session, copy the whole folder somewhere safe and private, such as an encrypted USB stick or a private, encrypted cloud folder. It holds business email addresses, so not a shared drive. On a Mac:
  ```
  cp -R pipeline/.leadgen ~/GrowVera-backups/leadgen-$(date +%F)
  ```
  On Windows, copy the folder in File Explorer and add the date to the copy's name.
- **To restore:** copy a backup back to `pipeline/.leadgen/`.

## 1. Dry run (no keys, nothing real)

```
npm run leads -- dry-run --no-pdf
```

It builds 20 practice emails for made-up businesses and should end with `outreach:lint PASS`. If it doesn't, stop and tell Claude.

## 2. Find installers

```
npm run leads -- discover --trade solar --corridor penrith
```

Trades: `solar`, `hvac`. Areas: `penrith`, `blacktown`, `campbelltown`, `hills`. Each run looks at up to 20 businesses on Google and keeps the ones that fit.

## 3. See the leads

```
npm run leads -- list
```

Each line shows:

- the lead id (`lg-…`), which every other command uses;
- the grade: A is best, and D is never emailed;
- the website;
- whether an address is recorded yet.

## Sending through Instantly (launch plan, from 12 Jan 2027)

This replaces the single-mailbox sender below for the launch (`plans/2027-launch/ws4-outbound.md`). The lead system still finds, checks, drafts and gates everything; Instantly only warms the mailboxes, rotates them and sends. When `INSTANTLY_API_KEY` is set, `outreach tick` uses Instantly; without it, the SMTP sender below runs as before. Research behind these steps: `docs/research/2026-12-ws4-sending-stack.md` and `2026-12-ws4-deliverability.md` (checked 12 Dec 2026).

### A. Buy and warm (start by 23 Dec 2026)

1. **4 lookalike domains** (for example growvera-mail.com.au style names; avoid `.co`: a Google ban-sweep wave from 4 Dec 2026 hit `.co` sending domains most). Register them on Cloudflare so DNS sits next to the site's.
2. **10 InboxKit Google inboxes (US$3 each), at most 3 per domain, plus 2 spares** you warm but don't send from (resold tenants get swept; a spare replaces a dead inbox the same day). Sender name "Basem" on every inbox.
3. **DNS on every domain** (InboxKit sets most of it; check each):
   - SPF: `v=spf1 include:_spf.google.com ~all`
   - DKIM: from Google Admin → Apps → Gmail → Authenticate email (selector `google`); turn signing on.
   - DMARC, **before the first send** (Outlook.com hard-bounced no-DMARC mail 5-9 Nov 2026): `v=DMARC1; p=none; rua=mailto:admin@growvera.com.au`. Move to `p=quarantine` after 4 clean weeks.
   - Forward each domain's root (`https://domain`) to `https://www.growvera.com.au` (Cloudflare redirect rule), so a curious recipient lands on the real site.
4. **Instantly Growth** (US$47/mo: 5,000 emails, 1,000 uploaded contacts). Connect the 12 inboxes and turn on warm-up for all of them; keep warm-up at Instantly's defaults (Spamhaus now lists senders for "engagement inflation"). Growth has the API but no webhooks; the tool polls, so you don't need Hypergrowth (now US$107).
5. **Instantly API key:** Settings → Integrations → API Keys → new key with scopes for leads, campaigns, emails (read) and block list (or `all:all`). Shown once: paste it straight into GitHub (step C), never into chat or the repo.

### B. Create the campaigns (once, on your computer, after 2-3 weeks of warm-up)

Put `INSTANTLY_API_KEY=` in your local `.env`, then:

```
npm run leads -- outreach setup-campaign --name "GrowVera Tier B" --accounts inbox1@domain1,inbox2@domain1,... --daily 50 --start 2027-01-12
npm run leads -- outreach setup-campaign --name "GrowVera Tier A" --accounts inboxA@domain4 --daily 10 --start 2027-01-27
```

Each prints a campaign id. The campaigns are created with the safe settings (plain text, no open or click tracking, stop on reply, stop for the whole company, List-Unsubscribe header, Mon-Fri 09:00-17:00 Melbourne time, which is Sydney time) and the three steps at day 0, +3 and +8. Don't change those settings in Instantly: the tool checks them every run and pauses sending if they differ. Leave the 10 sending inboxes in Tier B and Tier A; keep the 2 spares out.

**Seed test before 12 Jan:** add your own Gmail and Outlook addresses as test leads in a separate Instantly test campaign with the same copy, send, and check: it lands in the inbox, the line breaks look right (the tool sends `<br/>` line breaks for Instantly's plain-text mode), and Gmail shows an "Unsubscribe" link next to the sender (Instantly's header behaviour is undocumented). Then mail-tester.com: 9/10 or better.

### C. GitHub settings (Settings → Secrets and variables → Actions)

Secrets: `INSTANTLY_API_KEY`, `GOOGLE_PLACES_API_KEY`, `SENDER_PHONE`, `UNSUBSCRIBE_SECRET` (same as the Worker), `ANTHROPIC_API_KEY` (drafting backup and checks; Haiku 5.5 is about US$0.10 per million input tokens), and later `ABN_LOOKUP_GUID` (registration was suspended on 12 Dec 2026; retry) and `FREELLMAPI_BASE_URL` / `FREELLMAPI_KEY` once the VPS worker is up. Usually already there: `CLOUDFLARE_API_TOKEN`, `ZOHO_SMTP_PASS`, `NOTIFY_TO`.

Variables:

| Variable | Value |
|---|---|
| `INSTANTLY_CAMPAIGN_B` | the Tier B campaign id |
| `INSTANTLY_CAMPAIGN_A` | the Tier A campaign id (from 27 Jan) |
| `OUTREACH_DOMAINS` | the 4 domains, comma-separated |
| `OUTREACH_DKIM_SELECTOR` | `google` |
| `LEADGEN_WEEKLY_CAP` | `50` from 12 Jan; `170` from 27 Jan; about `330` from March if bounces < 2% and complaints < 0.1% |
| `LEADGEN_WEEKLY_CAP_A` | `0` until 27 Jan, then `20` |
| `CRM_BACKEND` | `d1` once you switch (owner-gated) |
| `LEADGEN_AUTOSEND` | **last**: `auto` (see D) |

With `INSTANTLY_CAMPAIGN_B` set, the Outreach workflow runs every 30 minutes on weekdays even while `LEADGEN_AUTOSEND` is off: then it only pulls replies and opt-outs and keeps the campaigns paused.

### D. Go live

1. Run the dry run and read three sequences: `npm run leads -- dry-run --no-pdf` (files in `pipeline/.leadgen/dry-run/batch-*/sequences/`).
2. Set `LEADGEN_AUTOSEND=auto`. The first run queues sequences but approves nothing.
3. **Approve the first 3 yourself**: open `/admin/queue` locally (`LEADGEN_ADMIN=1 npm run dev`), open each installer's site on your phone, read all three emails, tick the box and approve. After 3, the tool approves on its own within the same checks. Anything HELD waits for you.
4. 26 January is a no-send day (the tool pauses the campaigns on public holidays by itself).

### E. Every week and every day

- **Replies:** "1"/yes and "2"/not now are emailed to you within 30 minutes. Answer from Instantly's Unibox within 4 business hours, then `npm run leads -- answered LEAD_ID --by Basem` (the weekly summary reports late ones). "3", "no" and anything unclear are suppressed by the tool the same day: don't reply to sell.
- **Monday:** the weekly email has the summary against the targets (bounce < 2%, complaints < 0.1%, Tier B positive ≥ 4%, Tier A ≥ 10%, reply time), the CRM as a CSV for a spreadsheet, and **5 sent emails to spot-check** (`npm run leads -- queue show KEY`). The same run removes finished contacts from Instantly to free the 1,000-contact cap.
- **If a check pauses sending,** the cause is an incident: `npm run leads -- incident list`; fix it, then `npm run leads -- incident close SCOPE --by Basem --note "what you fixed"`.
- **Stop at once:** set `LEADGEN_AUTOSEND=off` (the next run pauses the campaigns), or pause them in Instantly.
- **Complaints:** Postmaster Tools shows no data at this volume, so the tool counts opt-out and "3" replies; at 0.3% the weekly summary says STOP. Do that, and tell Claude.

## Automatic outreach (single own mailbox, SMTP)

The tool now finds each installer's address on their own website, sends the emails itself during business hours, and stops by itself on any reply, bounce or unsubscribe. It starts **off**.

### Before you switch it on (once)

1. **Legal review:** Owner's decision (11 Dec 2026): proceed before a full legal review of these points, at the owner's risk; a review is planned once there are paying clients. The questions for that review are in `docs/growth/law-check.md`, "For the owner to check".
2. **The Privacy Policy update** (in this PR, `src/app/privacy/page.tsx`; summary in `docs/growth/law-check.md`, "Privacy Policy") merged and live. The tool checks the live page and reads no installer's site until it says "our software finds it on your own website". When #42 merges, set `LEGAL_UPDATED.privacy` in `src/components/LegalDocument.tsx` to the real merge date (it shows the date #37 changed the policy until then).
3. **The CRM evidence table** (`ContactEvidence`) exists. The tool accepts no address without it.
   - **On Cloudflare D1** (after the move): GitHub → Actions → **D1 migrate** → Run workflow. Pick `preview`, leave the box empty and run it once to see what is pending; then run again with the box set to `migrate preview`. Repeat with `production` and `migrate production`.
   - **On Airtable** (before the move): in the base, add a table named `ContactEvidence` with these fields, all single line text unless noted: `LeadId`, `Email`, `Basis` (single select with options `role`, `owner`, `sole`), `Rule`, `PageUrl`, `FetchedAt` (date, with time, ISO), `Snippet` (long text), `PageSha256`, `PagesScanned` (long text), `RefusalScan`, `Collector`, `CreatedBy`. Then run `npm run preflight` to check it.
4. **Your sender details.** The legal name is in `src/lib/sender.ts`. Your phone goes **only** into the GitHub Actions secret `SENDER_PHONE` (or your local `.env`), never into the repository: it is public. Nothing is drafted or sent until it is set, and the public run logs mask it. A postal address is optional (your decision, 11 Dec 2026): the Spam Act asks for who is sending and an accurate way to contact them, which the name, ABN, phone and reply address give. If you ever add one, it goes in `SENDER_POSTAL_ADDRESS` with a state and postcode ("PO Box 1, Sydney NSW 2001"), and every email then prints it.
5. **A separate outreach domain and mailbox** (your decision, 10 Dec 2026; the domain isn't bought yet).
   - **Not Zoho.** Zoho Mail's usage policy (zoho.com/mail/help/usage-policy.html, read 11 Dec 2026) says it can't be used for promotional, marketing or automated email. Outreach from Zoho risks the account that also holds help@. Use one Google Workspace Business Starter mailbox on the outreach domain instead (A$11.80 a month flexible, A$9.90 on an annual plan, checked 11 Dec 2026). Google also bans spam, so the low volume and the rules below still matter.
   - Turn on 2-Step Verification for the mailbox and create an app password (Google Account, Security, App passwords). The tool uses it for SMTP and IMAP.
   - DNS for the outreach domain (on Cloudflare): Google's MX records, SPF `v=spf1 include:_spf.google.com ~all`, DKIM (Google Admin, Apps, Google Workspace, Gmail, Authenticate email; the selector is usually `google`), and DMARC `v=DMARC1; p=none; rua=mailto:<your address>`, moving to `p=quarantine` after a clean month.
   - Every email still names GrowVera and its ABN.
6. **Before the first real send** (lessons from the cold-email course the owner sent, 11 Dec 2026):
   - Add the outreach domain to Google Postmaster Tools (postmaster.google.com) and check it weekly for spam rate.
   - Send the real first email to a mail-tester.com address and aim for 9/10 or better. Then run one inbox-placement seed test (GlockApps has a free tier) and look at the Google and Microsoft columns. Repeat whenever the template changes.
   - Send it to your own Gmail and Outlook addresses and check it lands in the inbox with no warning banner.
7. **Add to `.env`:**
   ```
   OUTREACH_SMTP_USER=        # the outreach mailbox address
   OUTREACH_SMTP_PASS=        # its Google app password
   OUTREACH_SMTP_HOST=smtp.gmail.com
   OUTREACH_IMAP_HOST=imap.gmail.com
   SENDER_PHONE=              # your phone, for the sender block (never commit it)
   SENDER_POSTAL_ADDRESS=     # optional; e.g. PO Box 1, Sydney NSW 2001 (never commit it)
   OUTREACH_DKIM_SELECTOR=google  # from Google Admin, Gmail, Authenticate email
   # OUTREACH_DOMAIN=         # only if the domain to check differs from the mailbox's
   LEADGEN_DAILY_CAP=10       # week 1
   LEADGEN_WEEKLY_CAP=50      # 5 days at the daily cap
   LEADGEN_AUTOSEND=batch     # off | batch | auto
   NOTIFY_TO=                 # where the daily summary goes
   ```

### Run it on GitHub (recommended: your computer can be off)

The **Outreach** workflow (GitHub → Actions) does everything below on a schedule. It keeps its records in the CRM, not on your computer.

1. **Database tables:** Actions → **D1 migrate** → run for `preview`, then `production` (it adds `ContactEvidence`, `ProspectLeads`, `OutreachQueue` and `OutreachEvents`). On Airtable instead, create those tables as `pipeline/research/SETUP.md` lists.
2. **Secrets** (Settings → Secrets and variables → Actions → Secrets): `OUTREACH_SMTP_USER`, `OUTREACH_SMTP_PASS`, `SENDER_PHONE`, `UNSUBSCRIBE_SECRET` (same as the Worker), `GOOGLE_PLACES_API_KEY`; `SENDER_POSTAL_ADDRESS` only if you want a postal address in the emails. These are usually already there: `CLOUDFLARE_API_TOKEN`, `ZOHO_SMTP_PASS`, `NOTIFY_TO`, and the Airtable ones if you're still on Airtable.
3. **Variables** (same page → Variables): `OUTREACH_SMTP_HOST` (`smtp.gmail.com`), `OUTREACH_IMAP_HOST` (`imap.gmail.com`), `OUTREACH_DKIM_SELECTOR` (usually `google`), `OUTREACH_DOMAIN` (if different from the mailbox's), `LEADGEN_DAILY_CAP` (10), `LEADGEN_WEEKLY_CAP` (50), and last of all **`LEADGEN_AUTOSEND`** = `batch`. Until that variable says `batch` or `auto`, the workflow does nothing.
4. **Each morning in batch mode:** Actions → **Outreach** → Run workflow → action `approve-batch`, by `Basem`. That's the one click.
5. **To stop everything:** set `LEADGEN_AUTOSEND` to `off` (or delete it).

It runs every 30 minutes on weekdays (it only sends 9am–5pm Sydney time), finds new installers every Monday morning, and emails you the summary after 5pm. The run logs are public (the repository is public), so they show only counts and codes, never a business's name, address or website.

The rest of this section is the same thing on your own computer, if you ever want to run it locally.

### Every week

```
npm run leads -- outreach discover
```

This finds installers in all 8 areas and both trades (`LEADGEN_AREAS`, `LEADGEN_TRADES` narrow it). 16 Google calls.

### Every day

Keep this running on your computer during business hours (or schedule `outreach tick` every 5 minutes):

```
npm run leads -- outreach loop
```

Each minute it reads the outreach inbox, then, Monday to Friday 9am to 5pm only:
- finds addresses for new leads on their own websites, and skips any business that says it doesn't want unsolicited email;
- prepares first emails and the day +3 and +8 follow-ups;
- sends one at a time, a few minutes apart, up to the daily cap, re-checking each finding on their live site first.

**`batch` mode:** each morning, approve the day's emails with one command:

```
npm run leads -- outreach approve-batch --by Basem
```

**`auto` mode:** the same for the first `LEADGEN_BATCH_DAYS` sending days (default 10; the owner chose 2 on 11 Dec 2026), then it approves by itself. Switch to `auto` once you're happy with what `batch` sends.

**After 5pm on any day it sent**, you get a summary email: what was sent, who replied (answer those yourself), what bounced or opted out, and what was skipped and why.

**A reply** (one that isn't an opt-out or a bounce) is emailed to you within one run, about 30 minutes on GitHub, so you can answer the same hour. Answer from the outreach mailbox, in the same thread. Once Th3Kasa/GrowVera#53 merges, the summary email also ends with the running cost in AUD (`npm run costs`).

### Raising the volume

Week 1 at 10 a day. Each week, raise `LEADGEN_DAILY_CAP` by 5 (and `LEADGEN_WEEKLY_CAP` to 5 times it) if bounces stayed under 2%, nobody complained and Postmaster shows no spam rate. Stop at 20 a day for one mailbox: the course puts the safe range at 10 to 20 a day per mailbox in 2026, and a larger installer pool doesn't exist in four corridors anyway.

**The bounce brake** does part of this for you: if two or more of the last 14 days' sends bounced and that is above 2% (`LEADGEN_BOUNCE_MAX`), sending pauses by itself, you get one email that day, and it resumes once the rate falls. For a spam complaint or a warning in Postmaster, set `LEADGEN_AUTOSEND=off` and tell Claude.

### Turning it off

Set `LEADGEN_AUTOSEND=off` in `.env`. Nothing more is approved or sent; the inbox is still read, so replies and opt-outs still stop sequences.

## Opt-outs and bounces you handle yourself

The outreach loop handles replies, opt-outs and bounces that reach the outreach mailbox. For anything that reaches you another way (a phone call, your own inbox), within 2 business days:

```
npm run leads -- suppress lg-XXXXXXXXXXXX --reason "replied STOP" --by Basem
```

This cancels anything still queued for that business and adds its address to the site's do-not-contact list. If the command prints "add … by hand", add the address to the Suppression table yourself. Use `--reason "bounced"` for an undeliverable address.
