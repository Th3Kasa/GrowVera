# Bar: trust pages (/about, /how-we-check, /book)

## 1. Goal

Trust pages that show a real founder, one honest limitation, who GrowVera is not for, and what happens next.
A cautious installer should finish a page ready to book a call or request a Scorecard.

## 2. Bar

Reference: TradieMate .au About page, https://www.tradiemate.au/about/ (robots.txt allows all; read-only, no forms). Measured 15 Dec 2026.

| Measure | 390px | 1280px |
|---|---|---|
| H1 size | 32px | 62.4px |
| Body text | 12px | 12px |
| Photos | 17 (real people, many empty alt) | 26 |
| Videos, tel links | 0, 0 | 0, 0 |
| Words | 518 | 589 |
| Page height | 6408px | 4525px |
| First CTA | y=1908 | in nav, y=98 |

Other facts: an explicit Upside/Downside pair; the nav carries "Book a strategy call".

Does well: real faces, a published downside.
We beat it on: legible body text, alt text, a CTA in the first screen on mobile, honest limits without stock badges.
Do not reuse its wording or name it in site copy.

## 3. Ours at preflight (localhost dev, 15 Dec 2026)

- /about: H1 "Meet Basem, the founder behind GrowVera" 34px / 55.7px. Body 20px. 605 words. Height 5209px at 390. Founder avatar ~64px only; 0 photos, 0 video. First CTA y=4160 at 390. Has "What can GrowVera not show you yet?" but no Upside/Downside pair and no disqualifier list. 4 tel links.
- /how-we-check: H1 34 / 55.7px. Body 20px. ~850 words. Height 7199 at 390. First in-page CTA y=6062 at 390. 1 embedded media element. Dated method line ("Method v2. Last updated 9 December 2026"). 0 photos.
- /book: H1 "Talk to Basem". First CTA "Book a short call with Basem" y=744 at 390 (good). Some body text at 14px. Has "Built for" / "Not for" lists (2 not-for items). The A$60 figure has a dated source line. No numbered "what happens next" steps under the button. 0 photos, 0 video.

## 4. Mechanisms

Shared rules: no testimonials, counts, logos, ratings or guarantees (GrowVera has no clients). Phone only via SITE.phone. Prices only from src/lib/plans.ts / tiers.ts. The only Scorecard CTA label is "Get my free Scorecard". CTAs are amber #FFB020 with dark ink text, never white on amber. Tests are run on a rendered 390px or 1280px screenshot or DOM measurement.

Legal gate (owner rule, 15 Dec 2026): any wording about terms, cancellation, minimum terms, refunds, guarantees, lock-in, ownership, consent, privacy, data or liability (including M3's downside, M4's disqualifiers, M5's risk microcopy and founder-video consent) is proposed as before and after text in `docs/design/transformation/legal-proposals/ws6.md` and built only after the owner's yes.

**M1 Real founder face**
- What: a real photo of Basem, no stock. Source: `public/founder/basem-2026-12-v2.webp` (1000x1000, `PROOF.founderPhoto`, already used by FounderNote).
- Where: /about; also near the final CTA on /about and /book.
- Pass: an img of Basem is at least 160px wide at 390, its top is within 844px of page top, and its alt describes the person and setting (not empty, not "photo"). A second founder photo sits within one screen of the final CTA on /about and /book.

**M2 First action in first screen**
- What: a primary CTA visible without scrolling on a phone.
- Where: /about and /how-we-check (amber, dark ink, label "Get my free Scorecard"); /book keeps its booking button.
- Pass: at 390, the CTA's top is within 844px on all three pages; computed background is #FFB020 and text colour is ink #141A18 (tokens owned by Phase 0, `docs/design/transformation/design-system.md`); label matches the rule.

**M3 Upside and downside**
- What: one Upside/Downside pair stating one true limitation (for example: new business, no client results yet), in plain words.
- Where: /about, as two headings or a two-column block.
- Pass: exactly one pair exists, the downside names a real limitation in one or two sentences, and it uses no badge or stock icon.

**M4 Not right for you if**
- What: exactly three disqualifiers.
- Where: /about and /book (/book currently has two).
- Pass: a list headed "not right for you" (or equivalent) has exactly three items on each page.

**M5 What happens next**
- What: a numbered 3-step list, one sentence per step, plus risk microcopy only where true (free, no obligation, no logins).
- Where: directly under the /book primary button and under the final /about CTA.
- Pass: an ol with 3 li follows the button with no other block between; each li is one sentence; each microcopy claim is true of the actual flow.

**M6 Media slots that fail closed**
- What: a founder video slot (60 to 90s, captions track, poster image, preload none) and a real job photo slot.
- Where: /about and /how-we-check.
- Pass, files absent: DOM count of video and figure for each slot = 0 and there is no layout gap (no empty margin or placeholder box).
- Pass, test files present: the video has a track kind="captions", a poster, and preload="none"; the figure has non-empty alt.

**M7 Legibility and sourcing**
- What: readable text and sourced numbers.
- Where: all three pages.
- Pass: at 390, every paragraph computes to at least 17px (no 14px paragraphs); H1 font size is at least 1.6x body; every number on the page has a dated source line directly beneath it.

## 5. Out of scope and blind spots

- The bar rendered fine at both widths, so no critic is blind.
- The founder photo exists (`public/founder/basem-2026-12-v2.webp`, 1000x1000), so M1 can pass now. The founder video and job photos do not exist yet; M6 "with files" checks use placeholder test files locally, never committed as real proof.
- The shot list (docs/design/transformation/shot-list.md) is Phase B.
- No screenshots live in the repo; they stay in the scratchpad.

## 6. Next

STOP for owner go. Then run the builder, with the brief, system and craft critics reviewing rendered screenshots.
