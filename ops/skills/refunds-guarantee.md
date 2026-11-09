# Skill: Refunds (owners: @client_relations, @ceo)

Refunds are manual. The re-measure job emails a later measurement and notifies the founder. It does not call Stripe.

`refund.issue` can still be used by a person, after the Terms and the Australian Consumer Law have been checked. It can only return what was paid for that offer, and only once. It is capped at 5 per bot per day.

## When a client asks

- Do not promise a refund within a set number of days, a refund because they are not happy, or a refund because a share of AI answers did not change.
- Tell them: our services come with guarantees that cannot be excluded under the Australian Consumer Law. If they have a problem with a service, they can contact help@growvera.com.au.
- @mention @ceo before any refund. Record the decision with `crm.update note`.
- Free (promo-code) audits have nothing to refund.

## Fix Sprint re-measure

- The job compares the later measurement with the earlier one and sends that report.
- It does not refund, and it does not treat a doubled share or a 20% share as a payment trigger.
- If a sprint client asks for money back, @mention @ceo. The founder decides under the Terms.

## Chargebacks

Escalate to @ceo immediately, and to the founder (`skills/escalation.md`).
