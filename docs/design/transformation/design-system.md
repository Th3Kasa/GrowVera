# GrowVera design system (transformation, Phase 0 spec)

This is the source of truth for every workstream's **system critic**. Phase 0a (tokens, button, type scale, Barlow 800) is on branch `claude/phase0-design-system`. Owner decision: 15 Dec 2026, option B (green plus amber CTA). Contrast ratios come from `docs/design/2026-12-brand-proposals/README.md`.

## Colour

| Role | Token | Value | Rule |
|---|---|---|---|
| Brand, headings, links, dark bands | `--accent-brand` | #0F5132 | Text on paper is 8.95:1 |
| Primary CTA fill | `--cta` (new) | #FFB020 amber | **Ink text only** (#141A18, 9.64:1). Never white text (1.83:1). |
| CTA hover | `--cta-hover` (new) | #F29A00 | Ink text |
| Paper background | `--paper-50` | #FAFAF7 | |
| Ink text | `--ink-900` | #141A18 | |
| Body text | | #404040 | 9.92:1 |
| Muted text | | #5C6663 | 5.68:1, for 14px and up |

Rules:
- Amber goes **only** on the primary CTA button (`.gv-btn`). The header CTA and the in-page CTA are the same action, so at most 2 amber buttons per screen. The H1 underline (`.gv-mark`) is brand green (#0F5132, the same green as secondary buttons and frames), so amber never appears three times above the fold (changed in Phase 0, 15 Dec 2026).
- Live in `src/app/globals.css`: `--cta`, `--cta-hover`, `--cta-pressed`, `--cta-ink`. Buttons on dark bands use `.gv-btn--light`; secondary actions use `.gv-btn--ghost`.
- Amber is never used for text on paper (1.75:1).
- Secondary actions are outlined: green border with green text.
- No gradients and no third accent.
- Illustrations (the cast mascots in section heads) keep their own palette and do not count as accent uses, but the hero carries no illustration, so the first screen shows only green, ink and the amber CTA.
- The header is opaque once the page scrolls: no text shows through it.

## Type

- **Display:** Barlow (local woff2). Phase 0 adds the 800 weight.
  - H1: `clamp(2.25rem, 1.1rem + 3.4vw, 3.75rem)`, which is 36px at 390 and about 60px at 1280. Weight 800, letter-spacing -0.03em, line-height 1.02.
  - H2: `clamp(1.75rem, 1.3rem + 1.6vw, 2.75rem)`, weight 700, letter-spacing -0.02em.
  - H3: 1.25 to 1.375rem, weight 700.
- **Body:** DM Sans, `--step-2` = 17 to 18px (live since PR #91), line-height 1.65, max 66ch.
- **Scale:** no more than 4 type sizes in a hero copy column (H1, body, eyebrow, small). Components with their own internal scale (the Scorecard form card, the Scorecard preview card) are judged as one unit. The H1 is at least 3x body size on desktop.

## Space, shape, elevation

- Section padding is 4rem on mobile and 6rem from 768px. The container is 72rem.
- Radius: 1rem for cards, 999px for buttons and pills, 0.75rem for inner elements.
- One lifted (E2) element per view. Everything else is flat or bordered.
- Buttons are at least 44px tall. The primary button has 0.85rem by 1.4rem padding and weight 700.

## Components

- **Header:** a floating pill (rounded, inset 12px from the edges on desktop). It holds the logo, at most 5 links, the phone number as an outlined pill, and the amber primary CTA "Get my free Scorecard".
- **Hero:** eyebrow, H1 with one green underline, a lead of at most 3 lines, the amber CTA plus an outlined call button, and 4 ticked bullets. On desktop the form card sits on the right, inside a 6px brand-green frame; that framed card is the hero's one lifted (E2) element.
- **Pain card:** a quoted installer sentence in bold, then one line of consequence. No icons that suggest data.
- **Worked example:** a table with a visible "An example, not a promise" caption.
- **Objection block:** the H2 is the sceptic's question, followed by an answer of 2 lines or fewer.
- **Header on phones:** a full-width bar with the logo, a call icon button and the menu; the number itself is in the menu and in the hero's outlined call button.
- **Mobile bar:** stays as shipped. Its button turns amber.

## Logo

A wordmark in Barlow 700 with one trade cue, picked from `docs/design/2026-12-brand-proposals/concept-*.svg` through the Phase 0 design loop. The cue is in amber or green, never both, and the mark must read at 24px tall.

## Motion

Only transform and opacity animate, at 160 to 560ms. Everything respects `prefers-reduced-motion`. No auto-sliders, parallax or ticking numbers.
