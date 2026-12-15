# Bar: industry pages (`/solar-and-battery`, `/hvac`)

Workstream: WS1. Phase A (preflight and teardown), 15 Dec 2026. Plan: `docs/plans/2026-12-transformation.md`.

## The bar

Uprise Digital, Sydney SEO page: https://uprisedigital.com.au/seo-sydney/ (path confirmed in its `page-sitemap.xml`; `robots.txt` disallows only `/wp-admin/` and form uploads). Read-only, no forms submitted. Screenshots at 390 and 1280 are kept in the WS1 scratchpad, never in the repo.

We borrow how the page works, not its words, look, images or name. Nothing on our pages names it.

## Preflight

| Measure | Bar | Ours `/solar-and-battery` | Ours `/hvac` |
|---|---|---|---|
| First CTA, y at 390 / 1280 | 426 / 640, in the hero, names the deliverable | 1,252 / 996, below the fold | 1,217 / 996, below the fold |
| H1 size at 390 / 1280 | 30 / 44px | 34 / 56px | 34 / 56px |
| H1 to body ratio at 390 / 1280 | not reliably measured | about 2.0 / 3.3 | about 2.0 / 3.3 |
| Figures with a dated source | none of its case figures | yes ("checked 12 December 2026") | yes |
| Limitation line | only in the FAQ ("no one controls Google's rankings") | yes, "nobody can promise a place" | yes |
| Flesch, copy only (our heuristic) | 54 core, 73 FAQ | 68.6 | 74.4 |
| you : we | 56 : 87 (we-led) | 5.8 : 1 | 9 : 1 |
| Local or trade-specific facts | 7 suburbs, 31 area mentions | 6 to 7 | 6 to 7 |
| Phone on mobile | hidden (footer only) | header call icon | header call icon |

What the bar does better: the CTA sits in the hero with the deliverable named, and the page reads as specific to its market. Most of the bar's other moves are ones we must not copy (below). On sourcing, honesty and you-led copy we already beat it, and the mechanisms keep that lead.

## Mechanisms (each is checkable on a rendered screenshot or the rendered HTML)

1. **CTA in the first screen.** The first "Get my free Scorecard" button, with its risk microcopy under it, is fully visible at 390x844 (bottom edge at most 844px) and at 1280x800 (at most 800px). It is the only Scorecard label on the page.
2. **Headline scale and keyword.** H1 font-size is at least 2.0x body at 390 and at least 3x body at 1280. The H1 wraps to at most 3 lines at 390 and carries the page's primary keyword ("solar installer leads", "ducted air conditioning leads").
3. **Answer first.** Directly under the H1 sits one paragraph of at most 60 words that answers who this is for, what the problem is and what the Scorecard shows, before any section heading.
4. **No naked figure.** Every number, price, percentage or date in the main content has either a named source with a "checked" date or an "illustrative" label inside the same block. A count of unlabelled figures on the rendered page is zero.
5. **One worked enquiry-value example.** Each page has one worked arithmetic block (for example: job value x close rate = value of one enquiry), labelled illustrative, using round numbers, never presented as a client result. The HVAC and solar examples use different inputs.
6. **Honest limit early.** One plain sentence saying what GrowVera cannot promise appears in the hero or the first two sections, not only in the FAQ, and matches `/terms`. Under the owner rule of 15 Dec 2026 (anything legal goes through the owner first), any new or changed guarantee or limitation wording is written as before and after text in `docs/design/transformation/legal-proposals/ws1.md` and built only after the owner says yes. Moving an existing, already-approved sentence higher on the page is a layout change.
7. **Specific, not templated.** Each page has at least three dated, sourced facts specific to its trade in Australia (solar: the 2027 battery discount steps; HVAC: seasonal demand and the NSW discount dates). There are no suburb lists and no area blocks that only swap names. The two pages share no paragraph (`scripts/landing-check.ts` similarity under 0.4), copy-only Flesch is at least 65, you : we is at least 3 : 1, and every FAQ answer is at most 60 words.

## Not copied (our rules forbid it)

- Testimonials, review badges or case figures from outside solar, battery or HVAC, or any invented proof.
- Templated city or suburb pages, or suburb name lists.
- Ranking timelines, client-result stats or guarantees.
- Hiding the phone on mobile.

## What may go blind

- The bar first rendered cleanly (four loads). A later reload returned a bot check ("Checking your browser before accessing"), which we did not retry or bypass. The craft critic compares against the screenshots taken on the first render; if a fresh render is needed, that critic goes blind on the bar side.
- The bar's body font size could not be measured reliably, so mechanism 2 is set from our own design-system targets rather than the bar.
- Our pages rendered with `next dev --webpack` from `origin/main` at 390 and 1280. No blocker on our side.
