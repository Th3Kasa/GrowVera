# LinkedIn: how GrowVera posts

Owner: Basem. WS5 wrote the first calendar (`calendar-2027-q1.md`, 12 Dec 2026). Research behind it: `docs/research/2026-12-ws5-linkedin.md`.

## Rules

- **Basem posts by hand** from his personal profile. The GrowVera company page reshares. No scheduling, automation, engagement pods or auto-comment tools (LinkedIn's terms, and the brief).
- **Edit every draft into your own words** before posting. LinkedIn says views of posts it labels low-quality AI content fell sharply in 2026; a pasted draft reads like one.
- **Every figure has a source and a date** in the first comment or the post. No invented numbers, results, client counts or testimonials. Scorecard patterns are posted only once there are real, anonymised Scorecards behind them.
- **Nothing identifiable.** No business name, suburb plus trade combination, screenshot, logo, URL or review text that could point to one installer. Before posting anything drawn from a Scorecard, run the identifiability check below.
- **No pitching in comments** on other people's posts. Answer the question; the profile link does the rest.
- Every post's text passes `src/lib/claims.ts` (no guarantees, no "missed calls" loss framing, no urgency wording, no "minutes").

## Identifiability check (before any post drawn from a Scorecard or the study)

1. Could the installer recognise their own business from the post? If yes, cut the detail or don't post.
2. Is any count based on fewer than 5 businesses? If yes, don't post it.
3. Is the trade plus area narrow enough to point at one business (e.g. "the only ducted installer in X")? If yes, widen it or cut it.
4. Run the text past a second model or person with the question "could this identify a business?" and keep the answer with the draft.

## Cadence

3 posts a week (Tue, Wed, Thu mornings AEST). Pick from the calendar, skip any that no longer hold, and move a post if its date passed or its fact changed.
