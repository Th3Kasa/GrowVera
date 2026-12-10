# First cold-email batch: run sheet

For Basem. Every command below exists in `pipeline/leadgen/cli.ts`; run `npm run leads` with no arguments to see them all.

> **Sending: TBC.** You are deciding between today's flow (you copy each address by hand, approve each email, and send it yourself from Zoho) and an assisted-copy plus automated-send design. Steps 1–3 below hold either way. The copy, approve and send steps go here once you decide. The opt-out rules at the end hold either way.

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

- **Usage:** one search per area and trade, so 8 searches a week if you run all 8 weekly. Plus one "is it still open" check per email prepared, at most 20 a week. Together, roughly 120 calls a month.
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

## Copy, approve and send: TBC

Waiting on your decision about assisted copy and automated sending.

Before the first real email, two things must be done whichever way you choose:

- Your legal name, a phone number and a postal address must be in `lib/site.ts` (`SENDER`). Send them to Claude to add.
- The live www.growvera.com.au/privacy page must show "If we contact your business first". The tool checks it and refuses until it does.

## Opt-outs and bounces (whichever way you choose)

Within 2 business days of any STOP reply, "not interested" or bounce:

```
npm run leads -- suppress lg-XXXXXXXXXXXX --reason "replied STOP" --by Basem
```

This cancels anything still queued for that business and adds its address to the site's do-not-contact list. If the command prints "add … by hand", add the address to the Suppression table yourself. Use `--reason "bounced"` for an undeliverable address.
