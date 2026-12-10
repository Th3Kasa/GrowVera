# Onboarding welcome PDF

## Purpose

Makes the 2-page welcome PDF for each paying client.

## After a payment clears (about 30 seconds)

1. **Find the tier id** on the Stripe payment or plan.

| Tier id | Plan |
|---|---|
| `overhaul` | the one-off fix |
| `capture` | the smaller monthly plan |
| `pipeline` | the larger monthly plan |

Current names and prices live in `lib/plans.ts` (`PUBLIC_PLANS`). The ids never change because Stripe uses them, so this table stays right through a rename.

2. **Run the command** from the repo root:

```bash
npm run onboarding:pdf -- --business "Sample Solar & Battery Co" --contact "Sam" --suburb "Penrith" --trade "solar and battery" --tier capture
```

- `--business` (or `--client`): the business name.
- `--contact`: first name for the greeting.
- `--suburb`: their suburb.
- `--trade`: short trade description.
- `--tier`: `overhaul`, `capture` or `pipeline`.
- `--out`: optional output path.

3. **Output**: `ops/onboarding/out/<slug>-onboarding.pdf` (gitignored).

4. **Open the PDF** and check the name, suburb and tier at a glance.

5. **Attach it** to the Zoho welcome email, with the walkthrough video links: `[NEED: video links]` (owner to supply; not in the repo).

## Rules

- Never commit anything in `ops/onboarding/out/`. The PDFs carry real client names and the repo is public.
- The PDF asks clients to invite help@ as Manager (Google) or user (website), and never to send passwords. If a client sends a password anyway, don't use it. Ask them to change it and send an invite instead.
- Nothing goes live without the client's written approval of the exact wording (Terms clause 3).

## Changing the copy

1. Edit `ops/onboarding/TEMPLATE.md` first.
2. Mirror the change in `ops/onboarding/template.html` (`{{TOKENS}}` and `data-tiers` blocks).
3. Run `npm run onboarding:check`. It enforces:
   - 400 to 550 words per tier.
   - The `lib/claims.ts` claims rules.
   - The required no-password and approval wording.
   - Tier filtering, and exactly 2 pages (needs `pdfinfo` from poppler-utils).

The page 2 title "10-Minute Setup Checklist" is allowlisted in `lib/claims.ts` ALLOWED_PHRASES (owner decision). Other timing wording fails the check.

## Platform menus

Checked 10 Dec 2026 against summaries of each vendor's help page; the full pages could not be opened from the build environment. Vendors move menus, so re-check every few months.

- Google: "Manage your Business Profile owners & managers".
- WordPress.com: "Invite Users to Your WordPress Site".
- Wix: "Roles & Permissions: Inviting People to Collaborate on Your Site".
- Squarespace: "Invite a contributor" (Basic plan: one contributor only).

## Requirements

- Node dependencies (`npm ci`) and Playwright Chromium.
- If `chromium.launch()` fails, the script falls back to `/opt/pw-browsers/chromium`. Otherwise run `npx playwright install chromium`.
