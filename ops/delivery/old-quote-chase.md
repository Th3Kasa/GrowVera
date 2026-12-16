# Old quotes chased at 14, 30 and 60 days: process (Booked Ultra)

Not sold until Basem approves this file. Written 16 Dec 2026. Stages are in `ops/delivery/service-pipelines.md` §6 (U3). Folded in from the retired Full Pipeline checklist (item 2). Per-tool detail is in `ops/delivery/job-software-triggers.md`.

**What it is.** Each quote the client sends gets a follow-up at day 14, 30 and 60 after it was sent, until it is marked won or lost. Email and phone only. Messages go from the client's system, in the client's name.

**Rules**
- Email and phone only. No SMS to homeowners until Basem approves it. Where a tool's built-in follow-up can text, switch the text off, or don't use that built-in follow-up.
- Written scope first. The client approves the exact wording of each message in writing before any is sent (Terms clause 3).
- Customer data stays in the client's tool (Terms clause 10, 20(j)). Any integration reads status, dates and the source tag only, never names or numbers. Reports carry totals.
- The client confirms the customer asked for the quote. WS3 to confirm that is a sufficient basis for the follow-up.
- No pressure or urgency wording, no price or savings claims. For battery quotes, one plain line pointing to the official rebate dates may be added only once those dates are confirmed (`rebate-requote-sprint.md`).
- Run `findBannedClaims` on every message.

## Stages

| # | Stage | Done when | Time box | Owner |
|---|---|---|---|---|
| Q0 | Rules agreed | The client says in writing when a quote counts as won or lost, and who phones | At set-up | Basem, client |
| Q1 | Messages approved | Three messages drafted and approved in writing: day 14 email; day 30 email, plus a phone task for the client's team; day 60 email, plus a phone call. Each names the job, offers to answer questions and gives one way to reply | Before the first quote under the package | Basem, client |
| Q2 | Set up in the client's tool | Triggers set as in `job-software-triggers.md` (trigger map, row "Quote sent: follow-up at 14, 30 and 60 days"). Anything the tool can't do is a manual task for the client's team. Follow-up stops when the quote is won or lost | 5 business days from Q1 | Basem |
| Q3 | Test | One labelled test quote in the client's tool goes through the steps, or the tasks appear on the right days. Test data deleted | Before go-live | Basem |
| Q4 | Weekly sweep | The client's tool shows which quotes reached day 14, 30 or 60 this week; each got its step or a logged reason. Counts only | Weekly | Basem, installer |
| Q5 | Monthly counts | Quotes reaching each step, and quotes whose status changed after, read from the client's tool, in the report | Monthly | Basem |

## The set-up sweep

At go-live, quotes already open at day 14, 30 or 60 get the step they are due. Quotes older than 60 days are chased only if the written scope says so.

## Per tool

From `job-software-triggers.md` (check it before relying on this):
- ServiceM8: native quote follow-up, timing settable to 14, 30 and 60 days. Check whether its messages go by email, and set email.
- Tradify: native follow-up is fixed at 7 and 14 days, so days 30 and 60 are manual tasks.
- Simpro and AroFlo: not confirmed. Use webhook or poll as that file says, or tasks, and check before quoting an integration.

## Checks

- Every quote past day 14, 30 or 60 and still open got its step, or has a logged reason.
- Nothing was sent to a quote marked won or lost.
- No text message went out.
- Counts only in reports.

## What is manual

Drafting, set-up, the phone steps, the weekly sweep and the counts. Triggers that a tool can't do are manual tasks for the client's team.

## Owner and WS3 to approve

- The consent basis for follow-up emails and calls on a quote (see the rules above).
- The standard wording of the three messages.
- Any unsubscribe or stop line the follow-up emails need.
