# First cold-email batch: run sheet

For Basem. One page. Every command below exists in `pipeline/leadgen/cli.ts`; run `npm run leads` with no arguments to see them all. Nothing here sends an email: the tool prepares each one, you send it yourself from the Zoho mailbox, then you record it.

**First batch: at most 10 real emails.** The tool allows 20 first emails a week; stop at 10 this time so you can see how replies and bounces land before going wider.

## Before you start (once)

1. **Main is merged and live.** #39, #38 and #37 are on `main`, and www.growvera.com.au/privacy shows the heading "If we contact your business first". `send` and `queue posted` check the live page and refuse until it does.
2. **Your sender details are in the code.** Your legal name, a phone number and a postal address must be in `lib/site.ts` (`SENDER`). Send them to Claude to add. Until they are there, `emails` stops with "the real sender … is not recorded", and approval fails.
3. **A clean copy of main on your computer:** `git clone https://github.com/Th3Kasa/GrowVera.git`, then `cd GrowVera`, `git checkout main`, `npm ci`.
4. **A `.env` file in that folder** (never committed; the tool reads it by itself). Type the values in yourself, never in chat:
   - `UNSUBSCRIBE_SECRET`: the same value as the one on the Cloudflare Worker.
   - `GOOGLE_PLACES_API_KEY`: for finding installers.
   - The CRM, for the do-not-contact list. **After the move to Cloudflare:** `CRM_BACKEND=d1`, `CLOUDFLARE_ACCOUNT_ID`, `D1_DATABASE_ID` and `CLOUDFLARE_D1_TOKEN`. **Before it:** `AIRTABLE_API_KEY` and `AIRTABLE_BASE_ID`. Without a CRM, `send` refuses: it cannot check who has opted out.

## 1. Dry run (no keys, nothing real)

```
npm run leads -- dry-run --no-pdf
```

It builds 20 practice emails for made-up businesses and should end with `outreach:lint PASS`. If it doesn't, stop and tell Claude.

## 2. Find installers

```
npm run leads -- discover --trade solar --corridor penrith
```

Trades: `solar`, `hvac`. Areas: `penrith`, `blacktown`, `campbelltown`, `hills`. If one run keeps too few A or B leads, run another trade or area. Then list what was kept:

```
npm run leads -- list
```

Each line shows the lead id (`lg-…`, used in every other command), the grade (A best, D never emailed), the website, and whether an address is recorded yet. Pick up to 10 A and B leads.

## 3. Copy an address by hand and record where you saw it

For each chosen lead:

1. Open its website from `list`. Find the business email on the site itself (contact page, footer). Not a directory, Facebook or a staff member's personal address.
2. Check there is nothing near that address like "no unsolicited emails" or "no marketing". If there is, skip this business.
3. Record it:

```
npm run leads -- contact add lg-XXXXXXXXXXXX --email info@their-site.com.au --page https://their-site.com.au/contact --basis role --no-refusal-statement --by Basem
```

`--basis role` for a general address (info@, sales@); `--basis owner` for the owner's own address shown on the site. The tool opens the page itself and refuses if the address is not on it, the page is on another site, or the page says no unsolicited messages.

## 4. Prepare the emails

```
npm run leads -- emails --by Basem
```

This writes one first email for every lead with a recorded address and skips any business Google lists as closed.

## 5. Approve one email at a time

```
npm run leads -- queue next
```

Read it. Open their website on your phone and check the thing the email mentions is still true. Then:

```
npm run leads -- queue approve lg-XXXXXXXXXXXX:email --confirmed --by Basem
```

Or, if anything is off: `queue reject lg-XXXXXXXXXXXX:email --by Basem`. There is no "approve all"; repeat for each one.

## 6. Send it yourself, then record it

```
npm run leads -- send lg-XXXXXXXXXXXX:email
```

It checks the do-not-contact list, adds the unsubscribe link and prints the email plus a link that opens it in your mail app. **Send it from help@growvera.com.au in Zoho Mail only.** Then record it:

```
npm run leads -- queue posted lg-XXXXXXXXXXXX:email --by Basem
```

That records the send and counts it toward the weekly limit. Do not also run `email-sent` for the same email.

Stop after 10.

## 7. Replies, opt-outs and bounces

Check the Zoho inbox every day.

- **STOP, "not interested", "don't email me" (any wording):** within 2 business days,
  ```
  npm run leads -- suppress lg-XXXXXXXXXXXX --reason "replied STOP" --by Basem
  ```
  This cancels anything still queued for them and adds their address to the site's do-not-contact list. If it prints "add … by hand", add it to the Suppression table yourself.
- **Bounce (undeliverable):** the same command with `--reason "bounced"`, so no follow-up goes to a dead address.
- **Interested:** reply yourself from Zoho. If they clearly ask for more, record their words:
  ```
  npm run leads -- consent lg-XXXXXXXXXXXX --channel email --granted yes --words "yes, send me the checklist" --by Basem
  ```
  If a follow-up for them shows up in the queue later, reject it: you are already talking.
- **Unsubscribe link:** nothing to do. It writes to the do-not-contact list, and `send` checks that list every time.

## 8. The next day

```
npm run leads -- due
npm run leads -- queue list
```

- `due` shows what is next and anything blocked. Follow-ups come due 3 and 8 days after the first email (then never again). When they are due: `npm run leads -- followups --by Basem`, then steps 5 and 6 for each one.
- In Zoho: every bounce and every STOP is recorded (step 7).
- Anything odd (an angry reply, an address that turns out to be personal): suppress it and tell Claude.
