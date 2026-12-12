# Model routing for client work

- **Status:** first version, 12 Dec 2026. Owner: Basem.
- **Scope:** client work. That means review replies, Business Profile posts, local pages and monthly report text.
- **Not in scope:** outbound email. WS4 builds the same ladder in code for outbound (`plans/2027-launch/ws4-outbound.md`). Its caps are separate from the caps below.

## The ladder

Move down the table only when a rung is stuck (see below).

| Rung | Model id | Used for |
|---|---|---|
| 1 | freellmapi, model `gemini-3.8-flash` | First draft, public facts only |
| 2 | `claude-haiku-5-5` | Fallback draft. Start point for any item with client data |
| 3 | `claude-sonnet-5-5` | Drafts that Haiku fails. Also the checker (see the gate) |
| 4 | `claude-opus-5-5` | Stuck items only. Needs a written reason in the incident log |
| 5 | `claude-fable-5-2` | Emergencies only. Never for routine items |

### freellmapi (rung 1)

- Pinned to `gemini-3.8-flash`. Never send `auto`. Setup is in `ops/vps/freellmapi/README.md`.
- The pin is strict. freellmapi will not fail over to another model. A 404 means the model is down, so the item moves to Haiku.
- Free-tier capacity: community reports say about 20 requests a day per Google project. Check the real limit in Google AI Studio before relying on any number.
- Do not add more Google projects to multiply the quota. That may breach Google's terms.

### Kimi is not a rung

- Kimi K2.6 is free only through rate-limited aggregators.
- It is not in freellmapi's bundled catalogue, and the strict pin will not reach it.
- Treat Kimi as best-effort, outside the ladder. Haiku is the real fallback.

## Data rule

freellmapi runs on Google's free tier. Under Google's unpaid terms, Google may use the content and human reviewers may read it. Google also says not to submit personal information to unpaid services.

| Input | On freellmapi? | Start at |
|---|---|---|
| The business's own public facts (name, services, suburbs served, public web content) | Yes | Rung 1 |
| Public reviews, with the reviewer's name and any other identifying detail removed | Yes | Rung 1 |
| Client customers' personal data from a CRM, job software or inbox (names, phone numbers, emails, addresses, enquiry text) | No | Rung 2 (Haiku) |

- Send each task only the facts it needs.
- Whether a sole trader's name counts as personal information is a WS3 and legal question. Until it is answered, treat it as personal information.

## Gate before anything goes out

1. Sonnet 5.5 checks every client-facing item against the client's facts, Terms clause 3 and `findBannedClaims`. A failed check counts as stuck.
2. The client approves the exact wording before it is published.
3. Nothing publishes automatically.

## Stuck: move one rung up

Two tries per rung. Fable gets one try, then Basem.

- A call times out or returns 5xx twice.
- A call is rate-limited.
- `X-Routed-Via` does not name the pinned model. Treat it as a failure.
- Output fails its format check twice.
- Sonnet's check fails twice.
- A task runs past its time box. TODO(Basem): time box for each item type.
- freellmapi is down for over 1 hour. Send the whole queue to Haiku.

## Caps (Basem sets these)

No cap numbers are set yet. Do not guess them.

| Rung | Daily cap | Unit |
|---|---|---|
| 1 freellmapi | TODO(Basem) | requests per day |
| 2 Haiku | TODO(Basem) | US$ per day |
| 3 Sonnet | TODO(Basem) | US$ per day |
| 4 Opus | TODO(Basem) | US$ per day (each use needs a written reason) |
| 5 Fable | TODO(Basem) | US$ per day (emergencies only) |

## Alerts

Alerts go to Basem by the existing alert path when:

- freellmapi is down for over 1 hour.
- A cap is hit.
- A rung is skipped twice in a day.

A cap hit or any Fable use also goes to the founder as escalation item 6 (`ops/skills/escalation.md`).

## Pins

- freellmapi is pinned by image digest. Update it monthly, or for security fixes. Keep autoupdate off.
- The model pin is `gemini-3.8-flash`. Changing it is a change to this doc and needs the monthly review date updated.

## Incident log

The incident log is kept privately, not in this repo. Use this table format:

| Date | Item type | Rung reached | Reason | Cost | Outcome |
|---|---|---|---|---|---|

## Monthly review

Once a month, check:

- Cost per rung.
- Share of items per rung.
- Failures per rung.
- Changes to pins.

Then update this doc with the review date and any changes.

- **Last review:** none yet.
