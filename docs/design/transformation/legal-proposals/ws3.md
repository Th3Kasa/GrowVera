# WS3 proposal: legal hub block (for owner approval)

- Date: 15 Dec 2026
- Updated 15 Dec 2026, after design loop round 2
- Status: Proposal only. Not built: needs the owner's written yes on the exact text below.
- Owner decision: hub = block inside LegalDocument, not a /legal route (15 Dec 2026)

## What changes

One new block, "Legal documents", appears on all three legal pages (/terms, /privacy, /disclaimer). It is rendered by `LegalDocument.tsx`, so the three pages share one component.

- Placement: directly after the lede paragraph and before the "In plain English" box.
- No clause changes. No change to any "In plain English" summary (owner-approved in PR #99). No change to any other page text.
- The existing "Related documents" block at the bottom of each page and the footer links stay as they are.

## Before

There is no hub. A visitor on one legal page can reach the other two only through the "Related documents" block at the very end of the page, or through the site footer.

## After

Every new visible string, exactly:

| Element | Text |
| --- | --- |
| Nav aria-label (not visible) | Legal documents |
| Heading (h2) | Legal documents |
| Intro | These three documents apply to the free Scorecard and to paid plans. If they differ on a refund or cancellation, the Terms of Service apply. |
| Card 1 title | Terms of Service |
| Card 1 Covers | Covers: services, fees and payment, refunds and cancellation, limitation of liability, ending the engagement. |
| Card 1 action | Read the Terms of Service (links to /terms) |
| Card 2 title | Privacy Policy |
| Card 2 Covers | Covers: what we collect, how we use it, who we share it with, cookies and your browser, your rights. |
| Card 2 action | Read the Privacy Policy (links to /privacy) |
| Card 3 title | Disclaimer |
| Card 3 Covers | Covers: no guaranteed Google ranking, no guaranteed AI-answer placement, reports are snapshots, consumer rights. |
| Card 3 action | Read the Disclaimer (links to /disclaimer) |
| Date line on each card | Last updated <date>, taken from `LEGAL_UPDATED` (Terms 15 December 2026, Privacy 14 December 2026, Disclaimer 12 December 2026) |
| Current-page label | You are reading this document |

The card for the page being read has no link. It shows "You are reading this document" in an element with `aria-current="page"` instead of the action link.

Layout: Terms of Service is the first card and full width. Privacy Policy and Disclaimer are equal width, side by side from 768 px up, and everything stacks at 390 px. Card actions are outlined green secondary buttons (the site's `gv-btn gv-btn--ghost` style, no amber), each at least 44 px tall. The "Legal documents" heading uses the same style as the page's clause headings, and card titles are one step smaller. Card outlines use the existing border token. No amber, no CTA.

## Why each sentence is not new meaning

| New text | Restates |
| --- | --- |
| Intro: the documents apply to the free Scorecard and to paid plans | Terms clause 2 (Acceptance) |
| Intro: the Terms apply if the documents differ on a refund or cancellation | Terms clause 2 (Acceptance) |
| Terms: services | Terms clause 3 (Services) |
| Terms: fees and payment | Terms clause 5 (Fees and payment) |
| Terms: refunds and cancellation | Terms clause 6 (Refunds and cancellation) |
| Terms: limitation of liability | Terms clause 13 (Limitation of liability) |
| Terms: ending the engagement | Terms clause 16 (Ending the engagement) |
| Privacy: what we collect | Privacy clause 2 (What we collect) |
| Privacy: how we use it | Privacy clause 3 (How we use it) |
| Privacy: who we share it with | Privacy clause 5 (Who we share it with) |
| Privacy: cookies and your browser | Privacy clause 6 (Cookies and your browser) |
| Privacy: your rights | Privacy clause 8 (Your rights) |
| Disclaimer: no guaranteed Google ranking | Disclaimer clause 2 (No guaranteed Google ranking) |
| Disclaimer: no guaranteed AI-answer placement | Disclaimer clause 3 (No guaranteed AI-answer placement) |
| Disclaimer: reports are snapshots | Disclaimer clause 4 (Reports are snapshots) |
| Disclaimer: consumer rights | Disclaimer clause 7 (Consumer rights) |

## Screenshots

Rendered from a local prototype (`ws3-hub.patch`), at 390x844 and 1280x900. Left column is the first viewport, right is the hub block alone.

### Terms of Service

![Terms, 390 first viewport](ws3/terms-390-viewport.png)
![Terms, 390 hub](ws3/terms-390-hub.png)
![Terms, 1280 first viewport](ws3/terms-1280-viewport.png)
![Terms, 1280 hub](ws3/terms-1280-hub.png)

### Privacy Policy

![Privacy, 390 first viewport](ws3/privacy-390-viewport.png)
![Privacy, 390 hub](ws3/privacy-390-hub.png)
![Privacy, 1280 first viewport](ws3/privacy-1280-viewport.png)
![Privacy, 1280 hub](ws3/privacy-1280-hub.png)

### Disclaimer

![Disclaimer, 390 first viewport](ws3/disclaimer-390-viewport.png)
![Disclaimer, 390 hub](ws3/disclaimer-390-hub.png)
![Disclaimer, 1280 first viewport](ws3/disclaimer-1280-viewport.png)
![Disclaimer, 1280 hub](ws3/disclaimer-1280-hub.png)

## Measurements against the bar (bars/legal-hub.md)

Measured with Playwright on `next dev`, device scale factor 1.

| Page / width | Hub top (px) | Limit | Cards | Links | aria-current (with href) | scrollWidth | Min card action height | Body font |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| Terms / 390 | 349 | 1,266 | 3 | 2 | 1 (0) | 390 | 44 px | 17 px |
| Privacy / 390 | 419 | 1,266 | 3 | 2 | 1 (0) | 390 | 44 px | 17 px |
| Disclaimer / 390 | 419 | 1,266 | 3 | 2 | 1 (0) | 390 | 44 px | 17 px |
| Terms / 1280 | 350 | 1,350 | 3 | 2 | 1 (0) | 1280 | 44 px | 17.44 px |
| Privacy / 1280 | 385 | 1,350 | 3 | 2 | 1 (0) | 1280 | 44 px | 17.44 px |
| Disclaimer / 1280 | 385 | 1,350 | 3 | 2 | 1 (0) | 1280 | 44 px | 17.44 px |

Card boxes (left, width in px): at 1280 the Terms card is 768 wide (full block width) and the other two are 378 wide each on one row; at 390 all three are 358 wide at left 16, stacked.

| Mechanism | Result |
| --- | --- |
| M1 hub on every page, 3 cards, current not a link, top within limit | Pass |
| M2 Terms first and full width; the other two equal and side by side at 1280, stacked at 390 | Pass |
| M3 title, Covers line, Last updated from `LEGAL_UPDATED`, one action per card | Pass (Covers topics mapped to clauses above) |
| M4 H1 unchanged; intro is 27 words and restates Terms clause 2 | Pass |
| M5 "In plain English" unchanged and still before clause 1 | Pass (not touched) |
| M6 no CTA or links to /audit, /book, /pricing; no badges; `seo:check` | Pass (`seo:check` passed). Note: the site header, outside the main content, has its own Scorecard button; it is not part of this change |
| M7 no horizontal scroll at 390; action height 44 px; body 17 px; `nav` with label and `ul` | Pass |

## Design loop

Round 1: brief PASS, craft PASS, system FAIL. Biggest gap: card actions were underlined text links, not the design system's outlined secondary buttons, and the block heading was no larger than the card titles. Fix applied.

Round 2 (fresh critics, screenshots only): brief PASS, system PASS, craft PASS (labels stripped, judged better than the bar).

Rounds: 2.

Remaining notes from the critics, not blocking:

- The block heading is about 20 px, below the site's H2 scale. It is kept to match the legal pages' clause headings.
- "Covers:" lines use clause names such as "limitation of liability" because every topic must be an existing clause heading (no new meaning).
- The site header's "Get my free Scorecard" button shows on legal pages. It is outside WS3's files (Navbar is the coordinator's) and has been raised with the coordinator for the owner.

## Also for the owner: one Terms wording fix (meaning unchanged)

Terms clause 6(d), "Cancelling" bullet, currently says: "We do not charge you after that, and there is no cancellation or exit fee." The next bullet keeps the rest of Never Miss a Job's minimum term payable.

Proposed: replace that sentence with "We do not charge you after that. After any minimum term, there is no cancellation or exit fee."

This restates the existing clause more clearly. It changes no right. Not built: the owner's yes is needed.

## Not in this proposal

- No /legal route (owner decision above).
- No clause changes and no change to any "In plain English" summary.
- No CTA, badge, rating or any link to /audit, /book or /pricing.
- No change to the bottom "Related documents" block or the footer.

## To build after approval

Apply `ws3-hub.patch` (`git apply docs/design/transformation/legal-proposals/ws3-hub.patch`), then run typecheck (`npx tsc --noEmit -p .`), `npm run seo:check`, `next build`, and `seo-html-check`.
