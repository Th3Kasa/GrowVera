# Skill: Refunds and the guarantee (owners: @client_relations, @ceo)

The code enforces the ceiling: a refund can only return what was paid for that offer, and only once. `refund.issue` is capped at 5 per bot per day.

## Audit refund (A$149)
- Trigger: the client says they're not happy, any time within 30 days of delivery.
- Action: `refund.issue {leadId, offer: "audit", reason}`, **no questions, no retention pitch**. Then one reply confirming it ("Done, refunded in full. It'll show in 5–10 business days.").
- After a refund, ask once, gently, what would have made it worth it. Log the answer with `crm.update note`, and @aeo_expert gets it in the weekly review.
- Free (promo-code) audits have nothing to refund. Apologise and offer a re-run after we fix the issue.

## Fix Sprint guarantee (A$2,990)
- Definition (verbatim in `lib/tiers.ts` `SPRINT_GUARANTEE` and the Terms, clause 4): share of AI answers on the frozen baseline questions must at least double by day 60; with a 0% baseline, it must reach 20%.
- **Code settles it automatically** (`remeasure.yml`): met → result email (thanks, review/referral ask, offer to re-measure later); missed → automatic full refund plus email. Don't pre-empt it.
- If a sprint client asks for a refund before day 60, @mention @ceo. Default: offer to let the 60 days run (the guarantee protects them). If they insist, refund. A happy ex-client beats an angry one.
- If the client never gave us website access (Terms 4(c)), @ceo may extend the measurement date in writing by the length of the delay. Never refuse a refund on a technicality.

## Chargebacks
Escalate to @ceo immediately, and to the founder (`skills/escalation.md`).
