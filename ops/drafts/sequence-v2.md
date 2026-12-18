> Superseded by `sequence-v3.md` (16 Dec 2026).

# Cold email sequence v2 (template `site-cold.v2`)

Written 12 Dec 2026 through the `growvera-copy` skill (the `cold-email` and `humanizer` base skills were not installed in the build session, so the overlay's rules were applied on their own). Basem approves the first 3 prospects' sequences before sending is automatic (`pipeline/leadgen/gates.ts`).

Rules every variant keeps:
- Plain text, from Basem, three emails over about 10 days (day 0, day +3, day +8 business-day schedule in `schedule.ts`).
- One checkable finding per email, filled by code from the stored check (`Lead.site.signals`, the AI check row when one exists). The model may only reword the lines marked *(model may reword)*; every date, domain, number and name it writes must already be in the stored data (`findingMatchesData`), or the draft is held.
- No link in the body. The only link is the unsubscribe link. The Scorecard or walk-through goes out on reply.
- Subject 2-4 words, lowercase, matches the body. No fake "re:".
- Footer: where the address was found, the sender block (name, legal name, ABN, phone; postal address only when set), and `Reply "no" and I'll stop emailing you, or unsubscribe: {{unsubscribe_url}}`.
- Never name a competitor unless a screenshot from that day is stored; otherwise "the top-rated installer near you". v2 names no competitor.
- No numbers about their business that we did not observe. No market statistics.

Placeholders: `{business}` (their site's own name), `{domain}`, `{date}` (the day of the check), `{seen}` (the day the address was seen), `{page}` (contact, home, about), `{phone}` (the number shown on their home page).

## Email 1 (step 0)

### Finding: no tap-to-call link (`no_tel_link`)

Subject: `{domain} on a phone`

```
Hi {business} team,

I checked {domain} on a phone on {date}. The number on the home page, {phone}, is plain text, not a tap-to-call link. Someone on a mobile has to copy it out to ring you.

It's a small fix, and it sits right where a homeowner decides to call for a quote. (model may reword)

Want me to send you a free Scorecard of your site, Google reviews and enquiry path? I check it by hand. Just reply "yes".
```

When no number is shown on the home page: "The home page has no tap-to-call link, so someone on a mobile can't ring you with one tap."

### Finding: no enquiry form (`no_enquiry_form`)

Subject: `{domain} quote form`

```
Hi {business} team,

I checked {domain} on {date} and couldn't find a quote or enquiry form on the home page. Someone browsing at night has to ring or hunt for an email address instead.

That's often where an after-hours enquiry goes quiet. (model may reword)

Want me to send you a free Scorecard of your site, Google reviews and enquiry path? I check it by hand. Just reply "yes".
```

### Tier A (hand-picked, 15-20 a week): replace the last paragraph

```
I recorded a 90-second walk-through of what I saw on {domain}. Want me to send it? Just reply "yes".
```

Only offer this once the recording exists for that prospect. The link goes in the reply, never in the cold email.

## Email 2 (step 1, day +3)

### If an AI-assistant check for their area is stored from the last 7 days

Subject: `asked {assistant}`

```
Hi {business} team,

One more from the same check. On {aiDate} I asked {assistant}: "{aiPrompt}". It named {aiNamedCount} installers. {business} wasn't one of them.

Those answers change from week to week, so it's a snapshot, not a ranking.

Happy to send the free Scorecard if it's useful. Just reply "yes".
```

### Else, a second stored site finding

Use the other finding's sentence from email 1 (same subject rule), opening with "One more thing from the same check on {date}."

### Else, a short bump

Subject: `{domain} on a phone` (same as email 1, so it reads as the same thread)

```
Hi {business} team,

A quick follow-up on my note about {domain}, checked on {date}. Sites change, so it may already be sorted.

If not, happy to send the free Scorecard. Just reply "yes".
```

## Email 3 (step 2, day +8): numbered breakup

Subject: `last one from me`

Solar and battery:

```
Hi {business} team,

Last email from me about {domain}. {rebateLine}

If you reply with a number, I'll take it from there:
1 - send me the free Scorecard
2 - not now, try me in a few months
3 - stop emailing me
```

`{rebateLine}` comes from `REBATE_LINES` in `pipeline/leadgen/sequence.ts`, only while its date is in the future and its source is recorded in `docs/research/2026-12-ws4-au-cold-email.md`. With no current line, the sentence is left out.

HVAC: same email with `{rebateLine}` empty unless a state upgrade-discount line for reverse-cycle or heat-pump systems is recorded with its source. No invented programme names.

Reply handling (`pipeline/leadgen/replies.ts`): "1" = yes (Basem sends the Scorecard within 2 business days), "2" = not now (sequence stops, no automatic re-contact), "3" or "no" = unsubscribe the same day. Anything unclear is treated as an opt-out and shown to Basem.

## Footer (every email)

```
I found this address on your website's {page} page on {seen}.

Name: Basem
Legal name: {legal name, src/lib/sender.ts}
ABN: 50 329 139 726
Phone: {SENDER_PHONE}
Reply "no" and I'll stop emailing you, or unsubscribe: {{unsubscribe_url}}
```

## Which finding each email uses, and where its evidence is

| Email | Finding | Evidence |
|---|---|---|
| 1 | `no_tel_link` or `no_enquiry_form` | `Lead.site.signals[].fetchedAt` and the page hash, CRM `ProspectLeads` row; mini-check screenshot when stage 3 runs |
| 2 | AI-assistant answer for their area, or the other site finding | AI check row (prompt, assistant, date, names) when stored; else as email 1 |
| 3 | none (breakup); rebate date | `REBATE_LINES` source URL |

## Checklist

- Facts: no prices, no client counts, no guarantees. ✓
- Proof: every claim is a stored, dated observation of their own site or a stored AI answer; nothing older than 7 days at send (`MAX_FINDING_AGE_DAYS` in the lint is 14; the sender re-checks the finding on the live site before upload). ✓
- Spam Act: inferred consent from a conspicuously published address (source line), sender block with ABN, reply "no" plus unsubscribe link, no consent-asking opener, subjects match the body. ✓
- Humanized: applied by hand (humanizer not installed). Basem's approval of the first 3 is the human read.
- Open: the skill file's plan prices are garbled ("Aemail,350", "Asequence,450"); these emails quote no prices, so nothing here depends on them. Flagged to Basem.
