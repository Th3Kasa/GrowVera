# Monthly short video ad from client footage: process (Booked Ultra)

Not sold until Basem approves this file. Written 16 Dec 2026. Stages are in `ops/delivery/service-pipelines.md` §6 (U6).

**What it is.** One short video ad a month, cut from footage the installer already has of their own jobs. No shoot. The client approves it before it runs.

**Rules**
- The client supplies the footage and owns it. We use it only for the client's own ads.
- Anyone who can be identified in the footage (the homeowner, the crew, a neighbour, a passer-by) has given written consent for use in paid ads, or is removed, cropped or blurred. A house number, a street sign and a number plate are blurred.
- Nothing invented. Every on-screen word, caption, voice-over and ad line uses only facts the client gave us and can show: business name, licence number, service area, the trade, the brands they install. No before and after numbers, savings, ratings, install counts, awards or testimonials unless the client shows the source, and then only as a plain, dated fact.
- The client approves the finished video and the ad wording in writing before it runs (Terms clause 3). Run `findBannedClaims` on every caption, voice-over and ad line first.
- No promise of visits, jobs or revenue. No urgency wording.

## Stages (each month)

| # | Stage | Done when | Time box | Owner |
|---|---|---|---|---|
| V0 | Consent on file | For the footage in use: written consent from each identifiable person, or confirmation that none is identifiable. Consent covers paid ads on Facebook and Instagram, and who may ask for removal | Before any editing | Client |
| V1 | Footage in | The client sends clips by a link or a shared folder of their own, not by email attachment, and not into this repo. The shot list is agreed: what each clip shows | Week 2 start | Client |
| V2 | Cut and caption | A short vertical cut with plain captions. Specs for placement come from Meta's current requirements in Ads Manager (unverified here). Music only if it is cleared for ads, otherwise none | Week 2 | Basem |
| V3 | Claims check | `findBannedClaims` returns 0 hits on all text. Every fact on screen traced to something the client gave | Before it goes to the client | Basem |
| V4 | Approval | The client approves the video and the ad wording in writing, by email | Before it runs | Client |
| V5 | Live and logged | Loaded in the client's ad account and set live. Date, version and approval date in the tracker | Week 3 | Basem |

If consent or approval is missing, the video doesn't run that month. It is logged as "client approval pending" with the date asked, and the month's other new ads still go.

## Footage and data

- Footage is the client's. We keep working copies only as long as needed for the month's cut and for any re-cut the client asks for, in storage outside this repo, then delete them unless the client asks us to keep them in writing.
- Never put footage, stills or client names in this repo.

## Checks

- Written consent on file for everyone identifiable.
- Written approval of the final cut before it ran.
- 0 `findBannedClaims` hits.
- Withdrawal: if a person asks to be taken out, the ad is paused the same day and re-cut or removed.

## What is manual

All of it: the cut, the captions, the checks and the upload.

## Owner and WS3 to approve

- The consent form for people shown in footage (wording, scope, length of use, withdrawal). The case-study consent in `ops/onboarding/founding-offer/video-consent.md` is a different document and doesn't cover this.
- Whether footage that shows a customer's home needs any further consent or notice.
- Terms wording for ads made from client footage.
