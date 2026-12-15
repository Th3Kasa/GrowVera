# Legal proposals: cost article (WS5)

For owner approval. None of this text is in `src/app/installer-marketing-cost-australia/content.ts`; each gap is marked there by id. Plain-language drafts, not legal advice. Lawyer review stays deferred until 7 paying clients.

Prices in the GrowVera passage come from `PLAN_AMOUNTS` at build time; amounts below are written as placeholders.

## cost-provider-questions
Section "What should you ask any provider before you pay?" (adds to the six questions already in the article). Proposed questions:
7. Is there a minimum term, and what does it cost to leave early?
8. Can the price rise during the term, and how much notice do you give?
9. Who owns the website, ad accounts, Google Business Profile and phone numbers if we stop?
10. Is the price shown with or without GST?

## cost-ladder-gst
Caption addition for the cost ladder table: "Provider prices may be quoted with or without GST, so ask which. ABS earnings are before tax."

## cost-seller-questions
Table "A checklist to take to any lead seller" (from the folded shared-vs-exclusive guide), columns Question / Why it matters / Your note:
- How many installers receive each lead, and is it the same every time? (Tells you how many quotes the homeowner will compare.)
- Where do the leads come from: the seller's own site, paid ads, or bought from someone else? (Shows how much the homeowner knows they asked for a quote.)
- What is the credit policy for wrong numbers, out-of-area and duplicate leads, and how long do you have to claim? (Decides what a bad lead costs you.)
- Is there a minimum spend, a lock-in period or a territory fee? (Sets the least you pay in a quiet month.)
- Can you pause, or cap your weekly spend? (Lets you stop a source that is not working.)
- Can you see when each lead was created and when it was sent to you? (Shows the delay before you can call.)
Plus the line: "Ask for any credits you are owed, in writing, before you end the arrangement."

## cost-growvera-terms
Added under "What GrowVera charges", after the price table:
- "{Never Miss a Job} has a {3}-month minimum, then runs month to month. {Pipeline} and Custom run month to month from the first payment. A cancellation takes effect at the end of the month you have paid for, once any minimum term is over. There is no exit fee." (existing `MIN_TERM_LINE` in `src/lib/plans.ts`)
- "We do not guarantee more enquiries, more installs or a place in any search or AI answer." (existing `NO_OUTCOME_LINE`)
- "Prices are in Australian dollars with no GST added. GrowVera isn't registered for GST, so the price shown is what you pay." (existing `GST_LINE`)
- "Australian Consumer Law rights apply." (existing `ACL_LINE`)
No mention of the ACCC or unfair contract terms is proposed.
