# Model routing for client work

- **Status:** first version, 12 Dec 2026. Owner: Basem.
- **Scope:** client work. That means review replies, Business Profile posts, local pages and monthly report text.
- **Not in scope:** outbound email. WS4 builds the same ladder in code for outbound (`plans/2027-launch/ws4-outbound.md`). Its caps are separate from the caps below.

## Basem's decision (12 Dec 2026)

Claude Haiku 5.5 is the first model for anything that touches prospect or client data, or that sends anything. freellmapi is used only for work with no such data. Every item in scope here (review replies, posts, local pages, report text) carries client data, so client work starts at Haiku.

## The ladder

Move down the table only when a rung is stuck (see below).

| Rung | Model id | Used for |
|---|---|---|
| 1 | `claude-haiku-5-5` | First draft of every client item |
| 2 | `claude-sonnet-5-5` | Drafts that Haiku fails. Also the checker on every client item (see the gate) |
| 3 | `claude-opus-5-5` | Stuck items only. Needs a written reason in the incident log |
| 4 | `claude-fable-5-2` | Emergencies only. Never for routine items |

### freellmapi (outside the client ladder)

Use freellmapi only for tasks with no client or prospect data at all: for example a generic template, a summary of public industry news, or internal notes with no names. If you are unsure whether a task carries such data, it does: use Haiku.

- Pinned to `gemini-3.8-flash`. Never send `auto`. Setup is in `ops/vps/freellmapi/README.md`.
- The pin is strict. freellmapi will not fail over to another model. A 404 means the model is down, so the task moves to Haiku.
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
| Work with no client or prospect data (generic templates, public industry news) | Yes | freellmapi, then Haiku if it fails |
| Any client's or prospect's facts, even public ones (name, services, suburbs, website, reviews) | No | Rung 1 (Haiku) |
| Client customers' personal data from a CRM, job software or inbox (names, phone numbers, emails, addresses, enquiry text) | No | Rung 1 (Haiku), and send only what the task needs |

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
- For no-data tasks on freellmapi: freellmapi down for over 1 hour sends those tasks to Haiku.

## Caps (Basem sets these)

No cap numbers are set yet. Do not guess them.

| Model | Daily cap | Unit |
|---|---|---|
| freellmapi (no-data tasks only) | TODO(Basem) | requests per day |
| 1 Haiku | TODO(Basem) | US$ per day |
| 2 Sonnet | TODO(Basem) | US$ per day |
| 3 Opus | TODO(Basem) | US$ per day (each use needs a written reason) |
| 4 Fable | TODO(Basem) | US$ per day (emergencies only) |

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
