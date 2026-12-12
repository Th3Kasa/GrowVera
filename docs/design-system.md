# GrowVera design system: the cast and motion

This sits on top of the tokens in `src/app/globals.css` and the decisions in `docs/ui-cro-audit.md`. It covers the illustration style, the character cast and how things move. The system critic judges the site against this file.

## 1. The cast

Five characters made from the things an installer sells, plus the enquiry and the review that win the job. They are objects with a little life in them, not people.

| Working name | Object | Body | Signature action |
|---|---|---|---|
| Sunny | Rooftop solar panel | Forest green cells `#0F5132`, mint grid lines and frame `#BFF1D3` | Tilts toward the light, then settles |
| Volt | Home battery | White body, mint charge bar | Charge bar fills and glows |
| Breeze | Air-con outdoor unit | White body, mint fan grille | Fan turns, a soft mint ribbon of air drifts out |
| Ping | Phone (the enquiry) | Forest green body, mint screen with a blank speech bubble on it | A small happy wiggle, and a second blank bubble pops up beside it, as if a message just arrived |
| Starla | Review star | Warm yellow `#F2B544` | Squash-and-stretch pop |

Rules that never bend:
- **Faces:** two small glossy black dot eyes only, which close to short lines for a blink. Ping's eyes sit on its screen; nothing else appears there except its blank speech bubble. The bubble that pops up beside Ping is blank too. No mouths, noses, eyebrows, hands, arms or human proportions. No antennas, metal joints or anything robotic.
- **Words and marks:** no text, numbers, logos, brand names or real product designs on any character. A speech bubble drawn in the page (`gv-said`) may hold one short line of page copy beside a chip; it is HTML text next to the character, never baked into the art.
- **Not evidence:** characters never stand in for a client, a result, a review score or Basem. The star is a review prompt, never a rating.
- **Copy:** copy about the cast is ungendered (it, they).

## 2. Look

- **Finish:** soft matte clay, rounded toy-like forms, slightly squashed proportions, stub feet.
- **Light:** soft studio key from the top left, gentle contact shadow below. Glow marks energy and nothing else:
  - Volt's bar, which warms from mint to a pale glow when full;
  - a short mint spark that lands on the solar panel and runs down its cable to Volt;
  - Sunny's sunlit sheen as it tilts toward the sun.

  No rim lights or lens flares anywhere else.
- **Ground:** plain paper `#F6F5F1` or white, so a character sits on the page rather than in a scene. Chips on the dark green band are paper discs with a thin mint ring (`gv-chip-ring`), so the character keeps its own colours.
- **Palette:** forest green, mint, white and warm yellow only. Warm yellow belongs to the sun and to Starla. Use one yellow object per character moment at most, and never on interface chrome such as buttons or links.
- **Scale:**
  - In loops, the cast fills 40–70% of the frame height once cropped to its motion.
  - Chips are 48–64px.
  - Inline stills are up to 160px.
- **Source model:** keyframes from gpt-image-2. It won the pilot against nano-banana-pro and seedream-v4.5 on palette accuracy, a consistent finish and a clean background. Later poses are edits of the approved lineup, so the cast stays the same characters.

## 3. Motion

| Property | Rule |
|---|---|
| Loop length | 5s per video loop. The first and last frames are identical (Seedance first-last-frame mode), so there is no visible seam. |
| Still idle | Chips and stills bob 2.4–3.2s, ease-in-out, infinite. Grouped chips use equal negative delays so no two move in step. Blinks happen only in the video loops. |
| Accents | A soft scale-in on reveal (560ms, the site ease). |
| Direction | Within a section, everything moves in one direction: up for reveals, left to right for a sequence. |
| Minimum | Nothing animates for under 300ms, except hover feedback at 160ms. |
| Concurrency | At most one video loop plays per viewport. Loops pause off-screen. |
| Never animated | The H1, prices, form fields and legal text. |
| Reduced motion | No video plays (the poster shows) and CSS idles stop. Reveal content is visible at once. |
| No JavaScript | The poster image shows; nothing is hidden. |

## 4. Placement

- **One character moment per section, at most.** A loop or a still sits next to the copy it belongs to: beside the heading, or directly under the copy in the same column. Never behind it or on top of it, and never pushed to the far edge of the row.
- **The hero loop** stands on the top edge of the form card, the one ask, and never pushes the submit button below the first screen at 1280×800. It stays smaller than the H1 so it is never the largest paint.
- **Accessibility:** loops are decorative (`aria-hidden`), with no caption. They never use `figcaption[data-sample-label]`, which is kept for the illustrative mockups only.
- **Photos:** the editorial photos keep their single 11px caption.

## 5. Delivery

- **Source:** Seedance 2 (`seedance-2-first-last-frame`), 720p, 5s.
- **Video files:** transcoded with ffmpeg to WebM (VP9) and MP4 (H.264), no audio track, about 1 MB or less each.
- **Poster:** a WebP of the first frame. It can count as the largest paint, so it stays small and light, and the hero layout keeps the H1 as the largest element.
- **Location:** files live in `public/motion/`. Each `<video>` sits in a fixed aspect-ratio box with `preload="none"`, `muted`, `loop` and `playsinline`.
- **Playback:** the inline motion script attaches the source and plays the video when it nears the viewport, and pauses it when it leaves.
