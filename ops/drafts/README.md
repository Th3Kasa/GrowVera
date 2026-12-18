# Outreach drafts: format and pre-send lint

**Current cold sequence: `sequence-v3.md` (16 Dec 2026).** `sequence-v2.md` is superseded. The v1 cold, consented email, follow-up and partner examples (`examples/cold.md`, `examples/email.md`, `followup-1.md`, `followup-2.md`, `partner.md`) are legacy, kept for reference only; their AI-answers wording is not current.

Every letter, consented email, follow-up, partner email and call card the bots
draft is a file in this format, and every batch passes `npm run outreach:lint`
before anything is posted, rung or sent. The linter is `scripts/outreach-lint.ts`
(rules in `src/lib/outreachLint.ts`). Examples that pass, one per kind:
`ops/drafts/examples/`. Fixtures that fail, one per rule:
`scripts/fixtures/outreach-lint/`.

## The rules this enforces (owner decisions, 11 Nov 2026)

- **First contact (owner decision 10 Dec 2026, replacing "no cold email" of
  11 Nov).** One `cold` email to an address copied by hand from, or found by the
  collector on, the installer's own website, under inferred consent (Spam Act Sch 2 cl 4(2); see
  `docs/growth/law-check.md` and the `kind: cold` section below). Every other
  email kind still needs express consent: the form's marketing box, a clear yes
  on the phone, or a reply, recorded on their Leads row (`ConsentMarketing`,
  `ConsentAt`, `ConsentText`). Letters and permission calls are optional.
- **Spam Act 2003.** Every commercial email identifies the sender accurately and
  has a working unsubscribe. The law allows 5 business days to act on it; we
  remove you within 2 business days, and say so.
- **Truthful copy.** The banned phrases in `src/lib/claims.ts` apply: no loss or
  causal claims about the reader's business, no guarantee (except the Australian
  Consumer Law wording), no urgency, no timing or result promises, and a rival
  is only ever "named", never better. Name an AI assistant only if
  `PUBLIC_ENGINES` lists it; otherwise "Assistant A", "Assistant B".

## Where drafts live

Real batches contain names and email addresses, so they do not go in git. Keep
them outside the repo, or in `ops/drafts/batches/` (git-ignored). One folder =
one batch = one template version.

## File format

Markdown or plain text (`.md` or `.txt`) with a front-matter block:

```
---
kind: email                 # letter | email | followup | partner | callcard
template: 2026-11-v1        # template version; one version per batch
to: owner@example.com.au    # required for email, followup, partner
leadId: web-1a2b3c4d5e6f    # optional; with --crm its Leads email is checked against Suppression
findingDate: 2026-11-10     # YYYY-MM-DD of the audit quoted; required for letter, email, followup, callcard
subject: The AI answers we talked about on the phone   # required for email and followup
step: 1                     # followup only: 1 = day +3, 2 = day +8; there is no third
dncWashedAt: 2026-11-09     # callcard only: date of the Do Not Call Register wash
---
```

Values are plain text on one line. Quotes are optional (use them when a value
contains a colon).

### Sender block

Letters, emails, follow-ups and partner emails end with labelled lines (list
markers and bold are fine):

```
Name: <who is writing>
Legal name: <the legal name on the ABN record>
ABN: 50 329 139 726
Phone: <an Australian number>
Email: help@growvera.com.au        (letters; any growvera.com.au address)
Postal address: <PO Box or street, suburb, STATE postcode>   (optional)
```

The ABN must be GrowVera's (`SITE.abn` in `src/lib/site.ts`). Once the owner records
the legal name in `SENDER` (`src/lib/sender.ts`) and the phone in `SENDER_PHONE` (never in the repo), the
linter requires those exact values; until then it checks their shape and warns. The postal
address line is optional: a block without it passes, a block with it needs a state and
postcode, and once `SENDER_POSTAL_ADDRESS` is set every block must carry that exact address.
The examples use sample details (Sam Citizen, 02 5550 1234, an ACMA number
range reserved for fiction). They fail anywhere outside the examples and the
fixtures, so a copied example cannot go out with them.

A call card needs the ABN too, so the caller can give it when asked.

### Placeholders

Nothing in `[square brackets]` or `{{curly braces}}` may be left, and no
`TODO`, `TBC`, `XXX` or `?c=CODE`. Markdown links `[text](url)` are fine.

The one allowed token is `{{unsubscribe_url}}`, in email kinds only, exactly
once. The sender does not fill it by hand: `sendClientEmail` in
`src/lib/clientMail.ts` replaces it with the recipient's signed unsubscribe link
and adds the `List-Unsubscribe` headers. A draft that carries the token brings
its own sender block, so no second footer is added.

## Templates

**Letter** (`kind: letter`)
1. A dated headline: `# 10 November 2026: what two AI assistants said ...`
2. A small table: the 5 questions, and who each assistant named.
3. One sentence: how many of the N answers named the recipient.
4. Method and caveat. It must say this is a **snapshot**, **not a ranking**
   (answers change between runs).
5. The offer: the free check at `growvera.com.au/audit?c=<their code>`, or phone.
6. Who is writing: the sender block above, with `Email:`.
7. The opt-out line, word for word: *Don't want mail from me? Tell me and I won't write again.*

**Consented email** (`kind: email`)
- `subject:` refers to the call or the form.
- Line 1 (after an optional "Hi Pat,"): *You asked me to send this when we spoke
  on 11 November.* (or *when you filled in the form on <date>.*). The date is
  required.
- The table, then ONE link (the free check), then the sender block (no `Email:` needed).
- *Reply STOP and I'll remove you within 2 business days.* and `{{unsubscribe_url}}`.
- At most 130 words, not counting the table, the sender block or the unsubscribe line.

**Follow-ups** (`kind: followup`, `step: 1` at day +3, `step: 2` at day +8, then
no more). Same rules as the email: one link, 130 words, sender block, STOP line
and `{{unsubscribe_url}}`. Only to people who consented.

**Partner email** (`kind: partner`), to a business that could refer clients:
sender block, the STOP line and `{{unsubscribe_url}}`. It is still a commercial
email, so with `--crm` the partner needs a Leads row with `ConsentMarketing`.

**Call card** (`kind: callcard`): the script for a permission call. The number
must have been washed against the Do Not Call Register in the last 30 days
(`dncWashedAt`). Calling hours: 9am to 8pm on weekdays, 9am to 5pm on Saturday,
never on Sunday or a national public holiday. The ask is permission to email; record a yes
in `ConsentText` with the date and their words, then tick `ConsentMarketing`.

## First-contact email (`kind: cold`), owner decision 10 Dec 2026

First contact is now one email to an address Basem copied **by hand** from the
installer's own website, under inferred consent (Spam Act 2003 Sch 2 cl 4(2)).
The law and how each rule is enforced: `docs/growth/law-check.md`. Generated by
`npm run leads -- emails`. Example: `ops/drafts/site-examples/cold/cold-v3.md` (lint it with `--today 2026-12-16`); `examples/cold.md` is the legacy v1 example.

- Front-matter: `kind: cold`, `findingType: site`, `to:`, `subject:`, `step: 0`
  (first email), `1` (day +3) or `2` (day +8). There is no step 3.
- The line *I found this address on your website's contact page on <date>.*
  (rule `cold-source`): where the address came from (Sch 2 cl 4(2)(b); APP 5).
- Never says or implies they asked (rule `cold-opening`).
- One dated site finding with "checked on" and "snapshot"; one link (the
  Scorecard); 130 words at most; the sender block with the ABN; the STOP line;
  `{{unsubscribe_url}}` once.
- `--crm` checks suppression for cold emails but not `ConsentMarketing`, because
  the consent is inferred, not given on the form.

## Site-finding letters and call cards (`findingType: site`)

The lead system (`npm run leads`, `pipeline/leadgen/`) writes letters about a
dated check of the installer's OWN website, instead of AI answers. Add
`findingType: site` to the front-matter. The rules are the same as for a letter
above, except the caveat: say when it was **"checked on"** and that it is a
**snapshot** of that day (sites change). "Not a ranking" is only for AI answers.

- One finding per letter, the strongest quotable one: no tap-to-call link, or no
  enquiry form or booking link. A broken or wrong website on the listing is
  scoring-only and is never quoted (a firewall or a bad hour looks the same).
- It names their own domain, their trade and corridor, and the number shown on
  their page, so it reads as written for them.
- The QR code goes to `/audit?c=CODE` tagged `utm_medium=letter`.
- Name and postal address come from their own website, never from Google
  Places. No name or no postal address on the site: the letter is held for the
  owner.
- A letter is approved only after Basem opens their site on a phone and
  confirms the finding is still true (`--confirmed`), and only on a draft that
  passed `outreach:lint` as a real batch (the sample sender fails there).

Passing examples, one batch per kind: `ops/drafts/site-examples/letter/` and
`ops/drafts/site-examples/callcard/` (lint them with `--today 2026-11-12`).

## Running it

```
npm run outreach:lint -- ops/drafts/batches/2026-11-14        # a folder (recursive; README.md skipped)
npm run outreach:lint -- a.md b.md                            # files; all named files are one batch
npm run outreach:lint -- <folder> --crm                       # also check consent + suppression (read-only)
npm run outreach:lint -- ops/drafts/examples --today 2026-11-12   # the examples are dated; pin the day
```

`--crm` needs `AIRTABLE_API_KEY` and `AIRTABLE_BASE_ID` and only reads: every
email recipient must have `ConsentMarketing = true` on a Leads row (the same
`marketingBlocked` check `sendClientEmail` uses) and must not be on
`Suppression`; a `leadId` whose Leads email is suppressed also fails. Without
`--crm` the report warns that consent was not checked. Run it with `--crm`
before every send.

Exit 0 means every rule passed. Exit 1 means at least one failed; the report
lists each file with `[rule] reason`. Exit 2 is a usage error.

| Rule | Fails when |
|---|---|
| `front-matter` | no front-matter, unknown `kind`, no `template`, email kind without `to`, email or follow-up without `subject` |
| `placeholder` | `[...]`, `{{...}}` (other than `{{unsubscribe_url}}` in an email kind), `TODO`/`TBC`/`XXX`, `?c=CODE` |
| `sender-block` | ABN missing or not GrowVera's; name, legal name, phone or postal address missing or malformed (letters also need a growvera.com.au email); sample values outside the examples |
| `opt-out` | the kind's opt-out line is missing |
| `unsubscribe-link` | email kind without `{{unsubscribe_url}}`, or with it more than once |
| `template-versions` | more than one `template` in the batch |
| `banned-claim` | anything `src/lib/claims.ts` bans, in the subject or body |
| `stale-finding` | `findingDate` missing (where required), malformed, in the future, or 14 or more days old |
| `word-count` | email or follow-up over 130 words (table, sender block and unsubscribe line excluded) |
| `links` | email or follow-up with more than one link (email addresses and the unsubscribe token excluded) |
| `email-opening` | email line 1 is not "You asked me to send this when ... on <date>." |
| `letter-date` | letter's first line has no date |
| `caveat` | letter without "snapshot" and "not a ranking" |
| `followup-step` | follow-up without `step`, or step 3 or more |
| `cold-source` | cold email without "I found this address on your website's ... page on <date>." |
| `cold-opening` | cold email that says or implies they asked for it |
| `dnc-wash` | call card without `dncWashedAt`, or the wash is over 30 days old |
| `consent`, `suppression` | (`--crm`) no recorded consent, or on Suppression |
| `crm` | `--crm` without Airtable keys |
