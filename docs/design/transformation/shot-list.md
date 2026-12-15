# Shot list: founder video and job photos (WS6)

For Basem, on a phone. Real footage only. Nothing staged as client work. The pages show nothing until you fill the two slots, so nothing breaks while assets are missing.

## 1. Founder video (60 to 90 seconds)

### Script outline (say it in your own words)

| Beat | Seconds | What you cover |
|---|---|---|
| 1. Who | 0-10 | Your name, GrowVera, Sydney. Who it is for: Australian solar, battery and ducted-HVAC installers. |
| 2. Why | 10-30 | The financial advice practice, answering client questions. Why the first moment a homeowner looks you up matters. |
| 3. What you do | 30-50 | The free Scorecard: website on a phone, Google reviews beside nearby installers, bonus AI check. You read it before it is emailed. |
| 4. The honest bit | 50-65 | GrowVera is new. No client results to show yet. That is why the Scorecard comes first. |
| 5. Who it is not for | 65-78 | The three "not for" items from /about. |
| 6. Next step | 78-90 | Ask for the Scorecard, or book a short call. |

Do not state prices, turnaround times, results, guarantees or terms in the video.

### Setup

- Orientation: portrait (9:16) for phone viewing; landscape (16:9) also works. Pick one and keep it. The page scales either.
- Light: face a window, soft daylight. No sun behind you. No harsh overhead light.
- Sound: quiet room, phone about 40 cm away or a lapel mic. Do a 5 second test first and listen back with headphones.
- Framing: head and shoulders, eyes near the top third, phone at eye level on a stand or stack of books. Plain background.
- Captions: make an English WebVTT file named `basem-intro.en.vtt`. Check every line against what you say.
- Poster frame: export one clear frame where you are smiling and mid-sentence, as `basem-intro-poster.webp`, about 1280 px wide.
- Video format: MP4 (H.264), under 25 MB.

### Where it goes

| Asset | Path under `public/` | Used in |
|---|---|---|
| Video | `public/founder/basem-intro.mp4` | `FOUNDER_VIDEO.src` = `/founder/basem-intro.mp4` |
| Captions | `public/founder/basem-intro.en.vtt` | `FOUNDER_VIDEO.captions` |
| Poster | `public/founder/basem-intro-poster.webp` | `FOUNDER_VIDEO.poster` |
| Length | n/a | `FOUNDER_VIDEO.durationSec` (whole seconds) |

The constant is in `src/components/trust/FounderVideo.tsx`. It shows on /about and /how-we-check.

## 2. Job photos (6 to 10)

Real jobs only. Take photos of work you actually did, with the owner's permission (see consent below). Do not photograph anything as if it were a client result.

| # | What | Where | Framing |
|---|---|---|---|
| 1 | Your Scorecard on a laptop, real data from one of your own checks | Your desk | Over the shoulder, screen readable, no client names |
| 2 | A website you built or fixed, on a phone, showing the tap-to-call button | Your desk | Phone held in hand, screen filling the frame |
| 3 | A before and after of one page you fixed | Screen | Two screenshots side by side, same crop |
| 4 | The plain-English guide you hand over | Your desk | Printed or on screen, flat on a table |
| 5 | A Google Business Profile you set up | Screen | Screenshot, business details visible |
| 6 | You working through a check | Your desk | Side-on, natural light |
| 7 | A community or charity project you built automation for | Where permission allows | Only with written OK |
| 8 | Your notes or whiteboard from a call prep | Your desk | Wide, readable |
| 9 | Your setup: phone, laptop, notebook | Your desk | Flat lay, tidy |
| 10 | Optional: you at an installer event, if one happens | Event | Only people who agree |

Each photo needs: a real description for alt text, and a one-line caption that says what it is and the month.

### Where they go

| Asset | Path under `public/` | Used in |
|---|---|---|
| Photos | `public/jobs/<short-name>.webp` (about 1600 px wide, under 300 KB) | one entry each in `JOB_PHOTOS` in `src/components/trust/JobPhotos.tsx`: `{ src: "/jobs/<short-name>.webp", alt: "...", caption: "..." }` |

Shows on /about and /how-we-check.

## 3. Missing assets (all of them, today)

- Founder video (MP4)
- Video captions (VTT)
- Video poster (WebP)
- 6 to 10 job photos (WebP)
- Written permission for anyone who appears (see below)

## 4. Consent

See legal-proposals/ws6.md, pending owner.
