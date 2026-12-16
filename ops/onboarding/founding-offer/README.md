# Founding Offer: onboarding documents

Working documents for the Founding Offer (5 places (pending the Terms clause 20 update; until it is live, the Terms' current number applies), 10 booked quote visits in 60 days, solar, battery and ducted HVAC together). The free trial runs at the Booked level of service. After the 10 counted visits the client picks Booked from $990 a month, Booked Plus from $1,650 a month or Booked Ultra from $2,950 a month. All three are month to month, with no minimum term, no setup fee and no fee per kW, lead or visit. The source of truth is the live Terms page (src/app/terms/page.tsx, clause 20) once WS3's PR #107 merges. Until then it is docs/design/transformation/legal-proposals/ws3-founding.md. These files quote the clause. If a clause changes, change the quote here the same day.

Owner choice recorded: clause 20(b) Option 1 (booked). A booking counts once it is made and not cancelled by the homeowner before the visit. A homeowner who does not turn up still counts.

Package names, prices and terms follow the pivot of 16 Dec 2026 and src/lib/plans.ts (WS2 updates it). Check against src/lib/plans.ts before each use. The booking system is WS6's (docs/delivery/founding-offer-system.md): confirm with WS6 before use. Confirmations and reminders come from the client's Cal.com (default email text on Free). No SMS to homeowners (owner-gated). Quotes of Terms clauses 20(e) and 20(f) in these files are the current clause text and still name the old plans and a 3-month minimum until WS3's Terms update ships and Basem approves it.

## What each file is for

| File | Use |
|---|---|
| first-meeting-price.md | Checklist and short script for the first meeting. Agree the package, price and ad budget. |
| scope-template.md | The written scope to fill and sign before any ad runs (Terms clause 20(a)). |
| video-consent.md | Optional consent form for the case-study video (Terms clause 20(i)). |
| onboarding-checklist.md | Steps after signing, the WS6 hand-off, pauses and the two email templates. |

## Order of use

1. first-meeting-price.md at the first meeting.
2. scope-template.md filled and signed in the same meeting.
3. onboarding-checklist.md from signing to day 60.
4. video-consent.md only if the client wants to do the video.

These are templates. Keep filled copies, with real names and details, outside the repo.

## Owner approval needed

Every line that states a term, a price, consent or ownership. Line numbers are in the report that came with these files. Each pointer is to the clause in ws3-founding.md.

| File | What it states | Clause |
|---|---|---|
| scope-template.md | Package names, prices, no minimum term | 20(e) and src/lib/plans.ts |
| scope-template.md | Ad budget paid to Meta | 20(d) |
| scope-template.md | What counts as a booked quote visit, Option 1 | 20(b) |
| scope-template.md | The 60 days and pauses | 20(c) |
| scope-template.md | Access list, access stays the client's | 20(j) |
| scope-template.md | Reaching 10, 7-day payment, 3-month minimum | 20(f) |
| scope-template.md | Not reaching 10, nothing owed, access removed | 20(g) |
| scope-template.md | No promise of results | 20(h) |
| scope-template.md | Leads are the client's | 20(k) |
| scope-template.md | Consumer law rights | 20(l) |
| first-meeting-price.md | Script lines restating fee, ad spend and visit counting | 20(b), 20(c), 20(f), 20(g), 20(h) |
| first-meeting-price.md | Package table | 20(e) and src/lib/plans.ts |
| video-consent.md | Whole consent text, 14-day take-down, what we keep | 20(i), Privacy |
| onboarding-checklist.md | Access list and "no passwords" | 20(j) |
| onboarding-checklist.md | Counting rules | 20(b) |
| onboarding-checklist.md | Pause notice | 20(c) |
| onboarding-checklist.md | Both email templates (payment due 7 days, 3-month minimum, nothing owed, access removal, ownership of set-up) | 20(f), 20(g) |
| onboarding-checklist.md | Leads never bought, sold or shared | 20(k) |
| onboarding-checklist.md and scope-template.md | Homeowner details stay in the client's Cal.com | 20(j) |
