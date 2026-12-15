# Brand proposals, December 2026

Status: proposal only. The owner decides. Nothing here is wired into the site. `Logo.tsx`, the live logo and the colour tokens in `src/app/globals.css` are unchanged.

Source: `docs/research/2026-12-competitor-website-teardown.md`, sections 5 (typography), 7 (colour, branding, logos).

## Where our green sits (teardown section 7)

Peer palettes fall into two clusters:

- **Dark plus one loud accent** (StudioHawk, JBE, DM Tradies, Uprise): reads as "tech agency".
- **Navy plus a warm trade accent** (Solar BPO, Webco): reads as "trade professional" and is closest to installers.

Forest green (#0F5132 / #056741) on off-white (#FAFAF7) fits neither cluster. Solara (forest green #2E4C3D, sand) is the only near neighbour, and it is a serif, sand-toned look. Green on off-white is distinct, and green already says "energy and growth" to a solar buyer. The gap is not the colour. It is that we have no warm "trade" signal and no photos of real people, which the teardown names as the bigger gap.

## Options

Contrast ratios are WCAG 2.x relative luminance, computed for this doc. AA needs 4.5:1 for normal text and 3:1 for large text and UI shapes.

### Option A: keep as-is

| Pair | Ratio |
|---|---|
| Green #0F5132 text or link on #FAFAF7 | 8.95:1 |
| Green #056741 text on #FAFAF7 | 6.64:1 |
| White on green #0F5132 button | 9.36:1 |
| White on green #056741 button | 6.95:1 |
| Body #404040 on #FAFAF7 | 9.92:1 |
| Muted #5C6663 on #FAFAF7 | 5.68:1 |

Cost: nothing. Risk: the site stays all green, so primary and secondary actions look alike.

### Option B: keep green, add one warm amber for CTAs only

Amber #FFB020 as a button fill, with dark ink text. Green stays for headings, links and nav.

| Pair | Ratio | Use |
|---|---|---|
| Ink #141A18 on amber #FFB020 | 9.64:1 | CTA button text (pass) |
| Amber #FFB020 on green #0F5132 | 5.12:1 | accent on a dark green band (pass) |
| Amber #FFB020 on ink #141A18 | 9.64:1 | accent on a dark footer (pass) |
| Dark amber #8A4B00 on #FAFAF7 | 6.51:1 | amber-toned text (pass) |
| White on amber #FFB020 | 1.83:1 | **fails. Never use.** DM Tradies' white on amber is about 1.9:1 (teardown section 5) |
| Amber #FFB020 on #FAFAF7 | 1.75:1 | **fails for text.** Needs a border or a dark fill to be seen as a shape |

Reads closest to the "navy plus warm trade accent" cluster while keeping our own green. Rule: amber is a fill with dark text, never text on light.

### Option C: keep green, add one terracotta (#C2410C)

| Pair | Ratio | Use |
|---|---|---|
| White on terracotta #C2410C | 5.18:1 | CTA button (pass AA, below 7:1) |
| Terracotta #C2410C on #FAFAF7 | 4.95:1 | text or sun mark (pass AA) |
| Green #0F5132 on sand #F3E9D2 | 7.76:1 | warm sand section band (pass) |

Warmer and more earthy than amber, and white text works. It sits close to the red CTA at Marketing Eye, so check it does not read as an error or urgency colour.

### Recommendation

B or C over A, because one warm accent gives the main CTA ("Get my free Scorecard") its own colour. B has the stronger contrast. C keeps white button text, which the current buttons use. Either needs the owner's eye on real screens before anything changes. The three logo concepts use C's terracotta so they read on both light and dark.

## Typography notes (teardown section 5)

- Peers set body copy at 17 to 18px. We were at about 16px for the base step and 15.2px for the hero copy, set inline.
- Pairing: keep the display face for headings (the site already uses DM Sans for the wordmark and a custom display face at weight 700). Pair it with a calm, open-spaced sans for body. DM Sans, Source Sans 3 and Plus Jakarta Sans all pair well and appear among peers.
- Keep headings tight (weight 700, slight negative tracking) and body at normal tracking, line height 1.6 to 1.75.
- Legal pages use the same body size, with a 68ch line length.
- This branch tested `--step-2` at about 17px (see the PR notes for the numbers).

## Logo concepts

Each is a simple SVG wordmark with one trade cue. The font is a system fallback stack, so outline the letters before any production use. None copies a peer: Solar BPO's mark is a sun in a lowercase "o", Webco's is a chain-link "o", Solara's is a sunburst "o". Concept 1 uses a sun, which is nearest to Solar BPO and Solara, so it is the weakest on distinctiveness.

| File | Idea | Cue |
|---|---|---|
| `concept-1-sun-o.svg` | "Grow" with the "o" as a terracotta sun | Solar |
| `concept-2-airflow-v.svg` | The "V" is a green chevron with two wavy flow lines | Ducted air |
| `concept-3-roofline.svg` | A roof pitch above the "V" with a small sun beside it | Roof, solar |

Recommended order for originality: 3, then 2, then 1.
