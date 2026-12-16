# Onboarding welcome PDF

## Purpose

Makes the 2-page welcome PDF for each paying client.

## After a payment clears (about 30 seconds)

1. **Find the tier id** on the Stripe payment or plan.

<!-- TODO(WS2): names from WS2 PR; src/lib/plans.ts wins once merged -->

| Tier id | Plan |
|---|---|
| `overhaul` | the one-off fix: see `src/lib/plans.ts` [Stop the Leaks] |
| `capture` | the smaller monthly plan: see `src/lib/plans.ts` [Local Growth] |
| `pipeline` | the larger monthly plan: see `src/lib/plans.ts` [Full Pipeline] |

Names in `src/lib/plans.ts` (`PUBLIC_PLANS`) win. The names in brackets are WS2's and not merged yet. The ids never change because Stripe uses them, so this table stays right through a rename.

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

## Client-owned tools

The client owns and pays for each of these. We get access they can remove, and the pack says so on page 1 ("Tools stay yours").

- **Missed-call text-back tool** (overhaul, capture): set up in the client's name; we send the steps.
- **Job software** (capture, pipeline): ServiceM8, Tradify, Simpro or AroFlo. We get a user account only.
- **Search Console** (capture, pipeline, if in scope): read access, used for the monthly report's AI clicks.
- **Google Business Profile** and **website**: the Manager and user invites on page 2.

## On the first call: lead-source tags

Agree the fixed list of lead sources with the client and set one `src:` tag per source in their job software. Every new job gets one tag at creation. Example tags: `src:solarquotes`, `src:hipages`, `src:google-ads`, `src:meta-ads`, `src:website`, `src:phone`, `src:referral`, `src:repeat`. Method and gaps: `ops/delivery/job-software-triggers.md` (Lead source convention).

## Rules

- Never commit anything in `ops/onboarding/out/`. The PDFs carry real client names and the repo is public.
- The PDF asks clients to invite help@ as Manager (Google) or user (website), and never to send passwords. If a client sends a password anyway, don't use it. Ask them to change it and send an invite instead.
- Nothing goes live without the client's written approval of the exact wording (Terms clause 3).

## Changing the copy

1. Edit `ops/onboarding/TEMPLATE.md` first.
2. Mirror the change in `ops/onboarding/template.html` (`{{TOKENS}}` and `data-tiers` blocks).
3. Run `npm run onboarding:check`. It enforces:
   - 400 to 550 words per tier.
   - The `src/lib/claims.ts` claims rules.
   - The required no-password and approval wording.
   - Tier filtering, and exactly 2 pages (needs `pdfinfo` from poppler-utils).

The page 2 title "10-Minute Setup Checklist" is allowlisted in `src/lib/claims.ts` ALLOWED_PHRASES (owner decision). Other timing wording fails the check.

## Platform menus

Checked 10 Dec 2026 against each vendor's full help page (below). Vendors move menus, so re-check every few months.

- Google: "Manage your Business Profile owners & managers".
- WordPress.com: "Invite Users to Your WordPress Site".
- Wix: "Roles & Permissions: Inviting People to Collaborate on Your Site".
- Squarespace: "Invite a contributor" (Basic plan: one contributor besides the owner).

## Requirements

- Node dependencies (`npm ci`) and Playwright Chromium.
- If `chromium.launch()` fails, the script falls back to `/opt/pw-browsers/chromium`. Otherwise run `npx playwright install chromium`.
