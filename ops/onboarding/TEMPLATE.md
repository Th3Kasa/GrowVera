# Onboarding welcome PDF: blueprint and copy

Source copy for `ops/onboarding/template.html`. Change wording here first, then mirror it in the HTML and run `npm run onboarding:check`.

## Inputs

| Placeholder | From | Example |
|---|---|---|
| `[BUSINESS_NAME]` | `--business` (or `--client`) | Sample Solar & Battery Co |
| `[CONTACT]` | `--contact` | Sam |
| `[SUBURB]` | `--suburb` | Penrith |
| `[TRADE]` | `--trade` | solar and battery |
| `[TIER]` | `--tier`: `overhaul`, `capture` or `pipeline` | capture |

Filled from the codebase, never typed in:

| Token | Source |
|---|---|
| `[PLAN_NAME]` | `getPlan(tier).name`, `src/lib/plans.ts` |
| `[PLAN_PRICE]` | `planPriceLong(plan)`, `src/lib/plans.ts` |
| `[CREDIT_LINE]` | `OVERHAUL_CREDIT_LINE`, `src/lib/plans.ts` |
| `[MIN_TERM_LINE]` | `MIN_TERM_LINE`, `src/lib/plans.ts` |
| `[EMAIL]` | `SITE.email`, `src/lib/site.ts` |
| `[FOUNDER]` | `SITE.founderFirstName`, `src/lib/site.ts` |
| `[FOOTER]` | `INVOICE_FOOTER`, `src/lib/checkout.ts` (no-GST line and ABN) |

## Layout rules (Krug: don't make them think)

- Two A4 pages. Page 1 explains; page 2 is the to-do list.
- Paragraphs are 3 lines at most. Each bullet, card and checkbox starts with a bold lead-in.
- One idea per block. No maths, no jargon, no internal plan ids.
- Labels say what they mean: REQUIRED (we can't start without it) and IF IN SCOPE (only if your written scope includes it).
- The client sees only the blocks for their tier. They never read "if you're on plan X".
- Timeline cards are numbered 1, 2 and 3. They carry no day numbers, so nothing reads as a turnaround promise.
- Gates: 400 to 550 rendered words for each tier, `findBannedClaims` clean, no password request, approval wording from Terms clause 3.

## Tier matrix

| Block | overhaul | capture | pipeline |
|---|---|---|---|
| Credit reminder (`[CREDIT_LINE]`) | yes | no | no |
| Plan term (`[MIN_TERM_LINE]`) | no | yes | yes |
| Checklist 1: Google Business Profile | REQUIRED | REQUIRED | REQUIRED |
| Checklist 2: Website | REQUIRED | REQUIRED | REQUIRED |
| Checklist 3: Services and suburbs | REQUIRED | REQUIRED | REQUIRED |
| Checklist 4a: Logo and job photos | IF IN SCOPE | no | no |
| Checklist 4b: Main lead source and reviews | no | IF IN SCOPE | no |
| Checklist 4c: User access to every lead source | no | no | REQUIRED |
| Checklist 5: CRM, quoting-tool or job-software access | no | no | REQUIRED |
| Checklist 6: Missed-call text-back in your name | REQUIRED | REQUIRED | REQUIRED |
| Checklist 7: Job software user access | no | REQUIRED | no (in Checklist 5) |
| Checklist 8: Search Console read access | no | IF IN SCOPE | IF IN SCOPE |
| Callout: Tools stay yours (page 1) | yes | yes | yes |

---

## Page 1: How your first week works and safe access

**Eyebrow:** GrowVera welcome pack · [BUSINESS_NAME]

# Welcome aboard, [CONTACT].

Thanks for choosing the [PLAN_NAME] ([PLAN_PRICE]) for [BUSINESS_NAME], your [TRADE] business in [SUBURB]. Here's how the first week runs and what we need from you.

## How your first week works

1. **You send access.** Use the checklist on page 2. Invites only, no passwords.
2. **We draft, you approve.** We send each change as the exact wording. Nothing moves until you say yes in writing.
3. **Approved work goes live.** We make only the approved changes and tell you what changed.

*(overhaul only)* **Thinking about a monthly plan?** [CREDIT_LINE]

*(capture, pipeline)* **Your plan term.** [MIN_TERM_LINE]

**Tools stay yours.** They run in your name.

## Safe access: invites, never passwords

| Do this | Never do this |
|---|---|
| **Invite [EMAIL] as a Manager** on your Google Business Profile. | **No—never email or text us a password.** Not for Google, your website or anything else. |
| **Invite [EMAIL] as a user** on your website platform. | **Don't make us an owner.** Manager or editor access is enough. |
| **Keep your own login.** You can remove us any time from the same screen. | **Don't pass on login codes.** If Google or your website texts you a code, keep it to yourself. |

## Nothing goes live without your written OK

We publish nothing on your website, listings or profiles, and send nothing to your customers, unless you have approved the exact wording in writing first. (Terms, clause 3.) A reply email saying "approved" counts.

---

## Page 2: Your 10-Minute Setup Checklist

**REQUIRED** items let us start. **IF IN SCOPE** items apply only if your written scope includes them.

- [ ] `REQUIRED` **Add us to your Google Business Profile.** Search Google for your business name, then choose **More › Business Profile settings › People and access › Add**. Enter [EMAIL], pick **Manager** and send the invite. Only the profile owner sees this option.
- [ ] `REQUIRED` **Add us to your website.**
  - **WordPress:** Users › Add New User. Enter [EMAIL] and pick the role your scope names.
  - **Wix:** In your site's dashboard, Roles & Permissions › Invite Collaborators.
  - **Squarespace:** Permissions & Ownership › Invite Contributor, then switch on Website editor.
  - **Something else?** Reply with the platform name and we'll send the steps.
- [ ] `REQUIRED` **Confirm your services and suburbs.** Reply with the jobs you want more of and the suburbs you cover around [SUBURB].
- [ ] *(overhaul)* `IF IN SCOPE` **Send your logo and a few job photos.** Your own photos of real installs, with customer details and house numbers out of shot.
- [ ] *(capture)* `IF IN SCOPE` **Tell us your main lead source and how you ask for reviews now.** For example your web form, phone or a quote site, and who sends review requests. We draft any customer message for your approval first.
- [ ] *(pipeline)* `REQUIRED` **Add us to every lead source.** Invite [EMAIL] as a user on each one you use: SolarQuotes, Hipages, your Google and Meta ads accounts, web forms and phone or call tracking. Tell us who sends review requests.
- [ ] *(pipeline)* `REQUIRED` **Give us access to your CRM, quoting tool or job software.** Invite [EMAIL] as a user. We work inside it and copy nothing out. If you don't use one, tell us.
- [ ] *(overhaul, capture, pipeline)* `REQUIRED` **Set up missed-call text-back in your name.**
- [ ] *(capture)* `REQUIRED` **Add us as a user on your job software:** ServiceM8, Tradify, Simpro or AroFlo.
- [ ] *(capture, pipeline)* `IF IN SCOPE` **Give us read access to Search Console.**

## What happens next

- **Questions, or menus look different?** Email [EMAIL] or reply to the welcome email. [FOUNDER] looks after your account directly.

**Footer, page 1:** Prepared for [BUSINESS_NAME] · Page 1 of 2

**Footer, page 2:** [FOOTER] · Prepared for [BUSINESS_NAME] · Page 2 of 2
