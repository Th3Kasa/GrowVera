# Model routing for client work

- **Status:** first version, 12 Dec 2026. Updated 12 Dec 2026 for Basem's model-role decision. Owner: Basem.
- **Scope:** all build, ops and client work (the role table below). The ladder, data rule, gate and caps cover client work: review replies, Business Profile posts, local pages and monthly report text.
- **Not in scope:** outbound email ladder. WS4 builds the same ladder in code for outbound (`plans/2027-launch/ws4-outbound.md`). Its caps are separate from the caps below.

## Who does what (from 12 Dec 2026)

This applies to build and ops work and to client work.

| Role | Model id | Does | Never does |
|---|---|---|---|
| Instructs, decides, final check | `claude-opus-5-5` | Gives the instructions, makes the decisions and does the final check. May resolve merge conflicts | Writes or edits anything else itself |
| All writing work | `claude-sonnet-5-5` | Legal wording, page copy, outreach and email copy, research write-ups, PR bodies and client-facing drafts (review replies, posts, local pages, report text). Also any code task a Haiku builder fails or that needs judgement. In Claude Code it runs as the `builder` agent with the model override `sonnet` | Final check |
| Small mechanical work | `claude-haiku-5-5` | Small, mechanical code and file tasks, and all checker grading, until freellmapi is connected | Writing work |
| Mechanical public-data work | freellmapi (`gemini-3.8-flash` pinned, `ops/vps/freellmapi/`) | Now live at https://llm.growvera.com.au. Mechanical tasks that use public data only | Anything with prospect or client data |
| Emergencies | `claude-fable-5-2` | Emergencies only | Routine work |

The data rule below stays: anything touching prospect or client data goes to Haiku first (or Sonnet for writing), never to freellmapi.

## freellmapi is live (12 Dec 2026)

**Endpoint now.** `https://llm.growvera.com.au/v1`. It is served from Basem's PC through a Cloudflare Tunnel that routes only `/v1`. The VPS deploy in `ops/vps/freellmapi/` replaces it later.

**Auth.** In cloud sessions the network proxy injects the unified key for that host. Clients send a placeholder key, `proxy-injected`. Never put the real key in a file, a command or chat.

**What it is for.** Mechanical, public-data-only edits and tasks (formatting, renames, boilerplate), in place of a Haiku builder. Writing work (legal, copy, outreach) stays with Sonnet. Anything with prospect or client data (CRM exports, lead batches, real addresses or emails) stays Haiku-first and never goes to freellmapi.

**How sessions use it for repo edits.** The coordinator's `fl-build` wrapper runs aider against the OpenAI-compatible base URL above. The model comes from `FL_MODEL`. It never auto-commits. The wrapper has this shape, with no real key:

```bash
OPENAI_API_BASE=https://llm.growvera.com.au/v1 OPENAI_API_KEY=proxy-injected aider --model "openai/${FL_MODEL:-glm-5.3-flash}" --no-auto-commits --yes-always --message "<one scoped task with its definition of done>" <files>
```

Installing aider may need the session owner's permission in some sessions.

**Models tested on 12 Dec 2026.** `glm-5.3-flash` (default), `qwen3.8-27b` and `auto` work. Use `deepseek-v4-pro` for harder code. `gemini-3.8-flash` returned 502 that day. The pinned model for the outbound pipeline needs re-testing before WS4 relies on it.

**Rules.**

- The lead reads `git diff` and runs the relevant checks before any commit.
- A checker still grades. That is the Haiku checker, or the lead's final check plus the CI list when Haiku is unavailable.
- On 502, 530 or a timeout, retry once with `FL_MODEL=auto`. Then fall back to Haiku or Sonnet.

**Pin rule versus `auto`.** The strict pin rule elsewhere in this file (pin `gemini-3.8-flash`, never `auto`) applies to the outbound pipeline's drafting calls. `auto` is allowed only for these build-assist edits, which carry no prospect or client data.

## Basem's decision (12 Dec 2026)

Claude Haiku 5.5 is the first model for mechanical work on prospect or client data, and Sonnet 5.5 for writing on it. freellmapi is used only for work with no such data. Every item in scope here (review replies, posts, local pages, report text) carries client data, so none of it goes to freellmapi.

## The ladder

Sonnet drafts every client item, because client-facing writing is writing work. Haiku does the mechanical steps (formatting data, filling templates) and the checker pass. Opus does the final check. Move down the table only when a rung is stuck (see below).

| Rung | Model id | Used for |
|---|---|---|
| 1 | `claude-haiku-5-5` | Mechanical steps on client items (formatting data, filling templates). Also the checker pass on every client item (see the gate) |
| 2 | `claude-sonnet-5-5` | Drafts every client item. Also any code task Haiku fails |
| 3 | `claude-opus-5-5` | Final check on every client item. Also stuck items, which need a written reason in the incident log |
| 4 | `claude-fable-5-2` | Emergencies only. Never for routine items |

### freellmapi (outside the client ladder)

Use freellmapi only for tasks with no client or prospect data at all: for example a generic template, a summary of public industry news, or internal notes with no names. If you are unsure whether a task carries such data, it does: use Haiku.

- Pinned to `gemini-3.8-flash`. Never send `auto`. Setup is in `ops/vps/freellmapi/README.md`.
- The pin is strict. freellmapi will not fail over to another model. A 404 means the model is down, so the task moves to Haiku.
- Mechanical, public-data-only tasks only, once https://llm.growvera.com.au is live.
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
| Any client's or prospect's facts, even public ones (name, services, suburbs, website, reviews) | No | Rung 1 (Haiku), or rung 2 (Sonnet) for writing |
| Client customers' personal data from a CRM, job software or inbox (names, phone numbers, emails, addresses, enquiry text) | No | Rung 1 (Haiku), or rung 2 (Sonnet) for writing, and send only what the task needs |

- Send each task only the facts it needs.
- Whether a sole trader's name counts as personal information is a WS3 and legal question. Until it is answered, treat it as personal information.

## Gate before anything goes out

1. Every client-facing item is checked against the client's facts, Terms clause 3 and `findBannedClaims`. Haiku 5.5 does the checker pass. Opus 5.5 does the final check. A failed check counts as stuck.
2. The client approves the exact wording before it is published.
3. Nothing publishes automatically.

## Stuck: move one rung up

Two tries per rung. Fable gets one try, then Basem.

- A call times out or returns 5xx twice.
- A call is rate-limited.
- `X-Routed-Via` does not name the pinned model. Treat it as a failure.
- Output fails its format check twice.
- The check fails twice (Haiku's checker pass or Opus's final check).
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
