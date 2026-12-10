# The bar: character loops

The critics judge GrowVera's cast and motion against this file. Each mechanism has a measured source and a check that can be run on rendered output.

## What the scrape found

- **Scope:** a Haiku agent opened the 20 most popular systems on styles.refero.design (sorted by popularity, 10 December 2026) at 1280×800. It sampled five scroll positions on each site, six frames per position. It read `document.getAnimations()`, video elements and canvas contexts.
- **Coverage:** 19 sites measured. AuthKit failed to load, and Apple iPhone Duo is partial.
- **Hero loops:** **0 of 19** play a looping video in the first viewport. Five sites have autoplaying muted loops further down: monopo, Auros, Steep, Slush and Awesomic.
- **Characters:** only **Notion** clearly uses them, as small agent avatars beside a product card. Checked against the frames, Awesomic's hero "faces" are photo headshots, so only its timing mechanism is borrowed.
- **Slush:** no timed loop was measured (it runs GSAP and Lenis). It is cited for composition only, from frames.
- **What that means:** the soft clay cast is your pick and goes beyond what the top 20 do. The bar supplies the mechanisms that make character motion look professional, rather than the look itself.

## Primary reference: Notion

Notion is the closest fit for a sceptical trade audience. It uses a calm white canvas, keeps product cards in front, and puts small characters beside the work, never on top of it.

What was measured:
- 36 infinite animations at peak, 25 distinct loops from 0.9s to 64s.
- Agent avatars ride beside the "Acme HQ" card on a 64s loop. Four instances are offset by equal phases of about 5.33s, so they never line up.
- The hero headline is static; only the caret blinks, at 900ms.

Frames the Craft critic sees: `13-notion/p2x-f1`, `p2x-f3` and `p2x-f6`.

## Borrowed features

| From | Feature | Measured |
|---|---|---|
| monopo, ORYZO, Steep | Small, muted, looping videos beside copy | monopo 233×233 at 8.04s and 4.84s; ORYZO 497×640 at 4–5s; Steep 360×310 at 6s |
| Awesomic | Staggered phase offsets on repeated loops | 9s cycle, instances at −3s, −6s, −9s |
| Notion | Character chips at avatar scale beside a card, with a speech bubble that pops from one | Avatars about 56px wide; bubble cards in `p2x-f3` to `f6` |
| Slush (frames only) | Props sit straight on the page with no frame; sections alternate graphic-left and copy-right | `17-slush/p0`, `p1x`, `p3x` |

## Mechanisms (all must hold; the critics check rendered pages)

1. **One character moment per section, beside the copy.**
   - Source: Notion's avatars sit outside the card's bounds; Slush alternates sides.
   - Check: each section has at most one cast element (one loop, or one group of chips). Its box never overlaps a text box. Across consecutive sections with a loop, the loop moves to the other side at least once.
2. **Loops are short, small, silent and seamless.**
   - Source: monopo, ORYZO and Steep loop for 4–8s at 233–640px.
   - Check: every loop is 5s or shorter and has no audio track. Each shows at 560 CSS px wide or less. The first and last frames differ by under 2/255 on average.
3. **One loop plays at a time.**
   - Source: none of the 19 plays a first-viewport loop, so the loops must not compete with the page.
   - Check: at three scroll positions on home, at most one `video` is playing. Off-screen loops are paused. Under reduced motion, zero play and the posters show.
4. **Chips never move in step.**
   - Source: Notion uses about 5.33s offsets on a 64s loop; Awesomic −3s steps on 9s.
   - Check: where three or more cast chips sit together, each idles on a 2.4–3.2s bob, and their delays differ by equal steps. No two share a phase.
5. **The same cast recurs, and only that cast.**
   - Source: Notion's agent avatar set recurs from the hero to `p4x`.
   - Check: every public page shows at least one of the five, and no other character appears anywhere.
6. **Characters sit on the page, not in boxes.**
   - Source: Notion avatars are cut-outs on white; Slush props sit straight on the type.
   - Check: no hard rectangle edge shows between a loop and its section. Pixels sampled either side of the loop edge differ by 4/255 or less, both on the poster and while playing.
7. **Calm where it matters.**
   - Source: Notion's headline is static, and its CTA does not move.
   - Check: the H1, prices, form fields and legal text never animate. The hero form stays above the fold at 1280×800, and its first field stays above the fold at 375×812.

## Copy rules (added 10 December 2026, at the owner's request)

These apply to every page except the legal pages. The Brief critic checks them on the rendered page.

1. **Don't make me think.** Each headline makes sense in a 10-second scan: plain words, a concrete picture, no jargon or puns.
2. **Name the pain first.** The hero and key sections go pain, then solution, then outcome, before any feature list.
3. **Specific or silent.** No invented figures, client counts or testimonials. Where proof is missing, the copy describes the mechanism instead, and the gap is listed in the PR, not on the page.
4. **One ask per screen.** Each screen-height section has one idea and at most one primary button, and the button says what happens on click.
5. **Under five minutes.** Rendered copy in `<main>` stays under 900 words per page (about four minutes of reading). Any section that doesn't help the decision or answer a real objection is cut.

## How the critics use this

- **Craft critic:** sees our screenshot or frame strip beside the Notion and Slush frames named above, labels stripped. It names which is better and the single biggest gap.
- **System critic:** checks `docs/design-system.md`.
- **Brief critic:** asks whether the page is alive, quirky and professional, with personality in every section, and whether it meets the five copy rules above.
