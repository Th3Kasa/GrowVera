# Hot-day HVAC ads: process (Booked Plus)

Not sold until Basem approves this file. Written 16 Dec 2026. Package scope is `docs/plans/2026-12-lead-offer-pivot.md` §2.2 and the signed scope. Pipeline stages are in `ops/delivery/service-pipelines.md` §5 (P6).

**What it is.** A paused ad set in the client's own Meta ad account, built at set-up with ready-made hot-day ads, switched on by hand when the Bureau of Meteorology (BOM) forecast crosses a threshold the client has agreed in writing. Nothing switches on by itself. HVAC clients only.

**Rules**
- Work only from the written scope. The client approves the exact ad wording, the threshold and the budget cap in writing before the ad set exists (Terms clause 3).
- The ad money is the client's, paid to Meta from their own account. It never passes through us (Terms 20(d)).
- A person switches the ad set on and off, in the client's account, by invited access. No bot does it, and no native connector.
- No promise of visits, jobs or revenue. No urgency or countdown wording in the ads.
- Run `findBannedClaims` on every ad before it goes to the client.

## Stages

| # | Stage | Done when | Owner |
|---|---|---|---|
| H0 | Agree the trigger | Written and signed by the client: the forecast location, the threshold, the number of days, the season dates and the daily budget cap (below) | Basem, client |
| H1 | Build the paused ad set | The ad set exists in the client's account, set to paused, with the approved ads, the agreed area and the cap as its budget | Basem |
| H2 | Test | Meta shows the ads approved. Switch on and off once in a quiet hour with the budget at the lowest value Meta allows, confirm it delivers and the booking link works, then pause. Log it | Basem |
| H3 | Run the season | Daily check, switch on, switch off and log, as below | Basem |
| H4 | Close the season | Spend against the cap, days switched on and visits booked from the ad set written in the season's report; ad set paused and left in the account | Basem |

## H0: the trigger the client agrees

Write these in the scope, with the client's reply by email:

| Field | Rule |
|---|---|
| Forecast location | The BOM forecast location nearest the middle of the client's service area. One location per area. |
| Threshold | A forecast maximum temperature, in degrees Celsius, for that location. The client picks it. This file sets no default and no benchmark. Basem can suggest a starting figure from the client's own busiest weeks, and the client changes or accepts it. |
| Days | How many of the next 3 forecast days must be at or above the threshold (for example 1, or 2 in a row). The client picks it. |
| Season | The start and end dates between which the ad set can be switched on at all. |
| Budget cap | The most the ad set may spend in a day, and the most it may spend in the season, in dollars. The client approves both in writing. The cap is set in the ad set itself, so Meta stops delivery at the figure. |
| Capacity | The most extra visits a day the client can take on. If the client says "pause", it is paused the same day. |
| Contact | Who at the client's business we tell on switch-on and switch-off. |

## H3: the daily check

- **Who.** Basem, or a person he names in writing. Not a bot.
- **When.** Once each morning in the season, after the BOM forecast for the location has been updated, and on a Friday for the weekend. BOM's update times are unverified here: look them up on the BOM site before fixing the check time.
- **How.** Open the BOM forecast page for the location by hand. Don't scrape it. BOM's terms for automated use of forecast data are unverified: use none until they are checked.
- **Switch on when** the forecast meets the threshold and days agreed in H0, the date is inside the season, the season cap is not reached, and the client hasn't asked to pause.
- **Switch off when** the forecast no longer meets the threshold for the agreed days, the day after the last qualifying day at the latest, or when the season cap is reached, or the client asks.
- **Tell the client** by email on every switch-on and switch-off, through the agent API (`email.send`, `ops/skills/client-comms.md`).
- **No BOM warning is used as a trigger.** BOM publishes a heatwave service and severity levels. Their definitions are unverified here, so the trigger is the forecast maximum only.

## The log

One row per check that changes anything, in the private tracker (it can name clients; this repo can't):

date · time · client · forecast location · forecast max for the next 3 days · rule met (yes/no) · action (on, off, no change) · daily cap · spend to date in the season · who · reason if the client asked

Spend figures are read from the client's own Ads Manager.

## Checks

- Every switch-on and switch-off has a log row and a client email.
- Spend never passed the cap. If it did, that is a process issue (`service-pipelines.md` §8) and the client is told in writing.
- The ads and the booking page are checked on a phone before each season starts.
- The ad set is paused whenever the season is not running.

## What is manual

All of it. There is no tool in this repo that reads the forecast or switches an ad set.

## Unverified

- BOM forecast update times, and whether a location forecast always shows 7 days of maximums.
- BOM's terms for automated use of forecast data, and whether it offers a notification service for a forecast maximum.
- BOM's heatwave service definitions.
- Meta's current behaviour for a cap on a paused ad set and whether delivery stops exactly at the cap. Check in Ads Manager on the first client.

## Owner and WS3 to approve

- The ad wording rules (no urgency, no price or savings claims) and a standard hot-day ad template.
- The written threshold and cap agreement, and the line that the client alone decides the ad money.
- The wording of the switch-on email to the client.
