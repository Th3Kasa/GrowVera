# Bar: legal hub (WS3)

Purpose: turn GrowVera's three separate legal pages into a terms hub, so a visitor on any one of them can see and reach all three documents in one click.
The bar is the structure of the reference, never its words, look or terms.

- Date: 15 Dec 2026
- Owner: WS3
- WS3 owns `src/components/LegalDocument.tsx`, `src/components/LegalIdentity.tsx` and `src/app/{privacy,terms,disclaimer}/*`.
- The bar: an AU trade-marketing agency's terms hub, screenshots in the WS3 session scratchpad, not in the repo. It is not named, quoted or linked here.
- Every label quoted in this file ("Legal documents", "Read the <document title>", "Covers:", "In plain English") is GrowVera's own wording; none is taken from the bar.

## Preflight

| Item | Status |
| --- | --- |
| Bar rendered at 390 and 1280 px | yes |
| Ours rendered via `next dev` + Playwright at 390 and 1280 px (all three pages, HTTP 200) | yes |
| Critics blind | none |

Our page heights at 1280 px: terms 10,729 px, privacy 10,891 px, disclaimer 3,834 px.
Our page heights at 390 px: terms 18,075 px, privacy 18,954 px, disclaimer 6,104 px.

## Mechanisms (each is pass/fail on a rendered screenshot or the page's DOM)

**M1. Hub block on every legal page.**
Check: a "Legal documents" block lists all three documents (Terms, Privacy, Disclaimer) as cards, each one click away, with the current page's card marked as current (not a link). Its top edge is within 1.5 viewport heights (at most 1,266 px at 390x844; at most 1,350 px at 1280x900).
How to measure: Playwright at both sizes; read the block's `getBoundingClientRect().top` plus scroll offset; count cards (3), links (2 per page) and one element with `aria-current="page"` and no `href`.

**M2. One primary card.**
Check: Terms of Service is the first and largest card (full width at 1280). Privacy and Disclaimer are equal secondary cards, side by side at 1280 and stacked at 390.
How to measure: compare card bounding boxes at 1280 (Terms width equals the block width; the other two widths are equal and share one row) and at 390 (all three share the same left edge and widths, stacked).

**M3. Card content.**
Check: each card has the document title, a one-sentence "Covers:" line naming 3 to 6 topics, the document's "Last updated" date (same value as `LEGAL_UPDATED` in `LegalDocument.tsx`), and exactly one action labelled "Read the <document title>". Every "Covers:" topic is the heading of a clause that exists in that document (no new meaning).
How to measure: DOM query per card for the title, the "Covers:" text, the date string and the action count and label; compare the date to `LEGAL_UPDATED`; match each topic to a clause heading in the document's source.

**M4. Intro.**
Check: the H1 stays each page's own title (keeps its keyword). The hub block has one intro sentence of at most 40 words saying the documents apply to the free Scorecard and paid plans and that the Terms prevail on refunds and cancellation (restating Terms clause 2, not new).
How to measure: read the H1 text on each page; count words in the intro sentence; compare its wording to Terms clause 2 and confirm it adds no new meaning.

**M5. Plain-English summary, then contents.**
Check: "In plain English" (at most 6 bullets) comes before clause 1, and every bullet links to the clause anchor it summarises (`#clause-N`). No bullet states anything its clause does not.
How to measure: DOM order (summary heading precedes the first clause), bullet count, each bullet's `href` resolves to an existing `#clause-N` id, and a line-by-line read of each bullet against its clause.

**M6. No marketing on legal pages.**
Check: zero CTA buttons or links to `/audit`, `/book`, `/pricing` or the Scorecard in the main content. No badges, ratings, testimonials, logos or script fonts. The only contact is help@growvera.com.au. `npm run seo:check` (claims gate) passes on the rendered pages.
How to measure: DOM query for `main a[href]` against the blocked paths; scan computed `font-family` for script faces; grep rendered text for email addresses; run `npm run seo:check`.

**M7. Mobile and accessibility.**
Check: at 390 wide there is no horizontal scroll. Every card action and contents link has a tap target at least 44 px tall. Body text is at least 16 px. The hub block is a `<nav aria-label="Legal documents">` containing a list of links.
How to measure: at 390, `document.documentElement.scrollWidth <= 390`; bounding-box heights of card actions and contents links; computed `font-size` of body paragraphs; DOM query for the nav, its label and the `ul` inside it.

## What we deliberately do not take from the bar

- Marketing on a legal page: award badges, a testimonial or proof strip, enquiry and strategy-call CTA buttons, a script-font tagline.
- Its words, look or visual styling. We borrow the structure only.
- Vendor-favourable terms: interest on overdue fees, site suspension, agency-owned accounts. None of these enter our documents.
- Its gaps, which we close instead: no "last updated" date on any card, and no plain-English summary of key terms.
- Any change to clause meaning. Lawyer review is deferred until 7 monthly clients (owner decision, 13 Dec 2026), so every summary or "Covers:" line restates an existing clause and never adds or changes one.

## Open question for the owner

Should we also add a standalone `/legal` hub route? It would need a sitemap entry (owned by WS5) and a new route outside WS3's files. Or should the hub stay a block inside `LegalDocument.tsx` on the three existing pages?
WS3's recommendation: the block, no new route.
