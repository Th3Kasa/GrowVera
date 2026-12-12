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

## Automatic outreach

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
