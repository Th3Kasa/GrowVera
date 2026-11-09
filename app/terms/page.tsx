import Link from "next/link";
import { pageMetadata } from "@/lib/site";
import { LegalDocument, LegalSection, P, Ul } from "@/components/LegalDocument";
import { SPRINT_GUARANTEE, getOffer } from "@/lib/tiers";

export const metadata = pageMetadata({
  path: "/terms",
  title: "Terms of Service",
  description: "Terms for GrowVera audits and Fix Sprints, including refunds, Stripe payments and Australian Consumer Law.",
});

export default function TermsPage() {
  const mini = getOffer("mini")!;
  const audit = getOffer("audit")!;
  const sprint = getOffer("sprint")!;

  return (
    <LegalDocument
      title="Terms of Service"
      lede="These Terms cover the free AI Visibility Check, the paid Full AI Visibility Audit and the AEO Fix Sprint. Prices are shown in your report and at Stripe Checkout, in Australian dollars (AUD). They are not repeated here. GST is not included."
    >
      <LegalSection title="1. Parties">
        <P>
          These Terms are between you and GrowVera, ABN 50 329 139 726, trading from Sydney, New South Wales, Australia (&quot;GrowVera&quot;, &quot;we&quot;, &quot;us&quot;). The footer describes GrowVera as a trading name. [TO CONFIRM] the legal name on the Australian Business Register for that ABN, and any street or postal address for serving notices. This draft does not invent either.
        </P>
        <P>
          &quot;You&quot; means the person or business that requests a check or pays for a service. If you accept for a business, you confirm you have authority to bind it.
        </P>
        <P>
          Contact for these Terms: <a href="mailto:admin@growvera.com.au">admin@growvera.com.au</a>. The website also publishes <a href="mailto:help@growvera.com.au">help@growvera.com.au</a>. [TO CONFIRM] which inbox should receive formal notices.
        </P>
      </LegalSection>

      <LegalSection title="2. Acceptance">
        <P>
          You accept these Terms when you submit the free-check form, pay at Stripe Checkout, or ask us to start a paid audit or Fix Sprint. [TO CONFIRM] Stripe Checkout, as the code creates it, does not display a link to these Terms. That link should be shown before payment, at Checkout or on the page that sends you there. Do not treat this draft as already accepted by a customer. Checkout code is unchanged in this draft.
        </P>
        <P>
          The <Link href="/privacy">Privacy Policy</Link> and the <Link href="/disclaimer">Disclaimer</Link> form part of these Terms. If they conflict with these Terms about a refund or the Fix Sprint guarantee, these Terms and the guarantee wording in clause 6 prevail. Nothing in the Disclaimer removes a right the Australian Consumer Law does not allow us to remove.
        </P>
      </LegalSection>

      <LegalSection title="3. Services">
        <P>The services configured on the site are:</P>
        <P>
          (a) {mini.name}. {mini.desc} {mini.outcome} Turnaround stated on the offer: {mini.turnaround}. {mini.guarantee} The public form collects business name, trade, suburb and email, and an optional website. No logins are required for the check. The check asks a short set of customer-style questions of up to three AI assistants, preferring ChatGPT, Grok and Perplexity, and emails a short report.
        </P>
        <P>
          (b) {audit.name}. {audit.desc} Turnaround stated on the offer: {audit.turnaround}. It is a one-off report: a larger question set, run more than once, across each configured assistant (the offer names ChatGPT, Grok, Perplexity and Gemini), with competitor comparison, cited sources, website and Google Business Profile checks, and a prioritised fix plan. The question set and the measured share of answers are the baseline for a later Fix Sprint.
        </P>
        <P>
          (c) {sprint.name}. {sprint.desc} Turnaround stated on the offer: {sprint.turnaround}. It is a one-off engagement. We carry out the fixes from your audit (the offer lists answer-ready pages and FAQs, structured data, AI-crawler access, directory listings, a review-generation campaign, Google Business Profile guidance, a weekly progress note and a re-measure at day {SPRINT_GUARANTEE.days}). An assistant is queried only when its key and model are configured. The report lists the assistants that answered.
        </P>
        <P>
          There is no ongoing retainer in the current offer list. The database still has legacy status labels &quot;retainer&quot; and &quot;churned&quot;, and payment code can record a Stripe subscription event if one arrives. [TO CONFIRM] whether any client is still on a retainer, what they were charged, and what cancellation terms were agreed. This draft sets no retainer fee, notice period or retainer refund, because none is published in the offer configuration.
        </P>
        <P>Other work, such as a new website, is provided only if we agree it in writing. The public site sells the free check. Paid offers are presented in the private report and at Checkout.</P>
      </LegalSection>

      <LegalSection title="4. No guaranteed ranking or AI placement">
        <P>
          GrowVera does not guarantee a Google ranking, a place in Google&apos;s results, a number of enquiries, or revenue. GrowVera does not guarantee that ChatGPT, Grok, Perplexity, Gemini or any other assistant will name your business, except to the extent of the Fix Sprint refund promise in clause 6. That promise is a promise to refund if a stated measurement is missed. It is not a promise that a platform will recommend you.
        </P>
        <P>
          AI answers change between runs and over time. A report is a dated snapshot of answers we recorded. You are responsible for the business decisions you make from it. Read the <Link href="/disclaimer">Disclaimer</Link>.
        </P>
        <P>
          Some on-site sentences are broader than this clause. Section 6 of the Disclaimer quotes them. [TO CONFIRM] those sentences before launch. This draft does not treat them as guarantees, and it does not rewrite them.
        </P>
      </LegalSection>

      <LegalSection title="5. Fees and Stripe">
        <P>
          All prices and all payments are in Australian dollars (AUD). The price you pay is the price shown in your report and at Stripe Checkout at the time you pay. Stripe charges that price in AUD. Audits and Fix Sprints are payable in full up front by card through Stripe. GrowVera does not store your card number or CVC. Stripe does. We keep the payment status, the amount in AUD, the Stripe customer id and the payment intent id.
        </P>
        <P>
          GST is not included. The offer configuration states that GrowVera is not registered for GST and that prices are GST-free, so Checkout does not add GST. If the law later requires GrowVera to register, GST will be added to new purchases as the law requires, and it will not be added to a service you have already paid for.
        </P>
        <P>
          A promotion code entered at Checkout can reduce or remove the AUD charge. If the amount paid is zero, there is nothing to refund. [TO CONFIRM] whether any founding free-audit promotion is still open. The code supports promotion codes. It does not, by itself, decide that a particular code is still valid.
        </P>
        <P>We may change prices for new purchases. A change does not change the AUD price of a service you have already paid for. [TO CONFIRM] whether Stripe receipts are the only invoice you receive.</P>
      </LegalSection>

      <LegalSection title="6. Refunds and cancellation">
        <P>These refund rules sit alongside your rights under the Australian Consumer Law. They do not replace those rights. See clause 12. Every refund is in Australian dollars (AUD), of the amount actually paid for that service. GST is not added to a refund, because GST was not charged.</P>
        <P>
          (a) Free check. There is no charge. {mini.guarantee} You can ask us to stop emailing you. Stopping contact does not delete every record. See the Privacy Policy.
        </P>
        <P>
          (b) Paid audit. The offer states: &quot;{audit.guarantee}&quot; In these Terms, that means: reply to the delivery email within 30 days of delivery and say you are not happy, and we will refund the amount you actually paid for that audit, in AUD. You do not have to give a reason. We may still confirm that the request comes from the payer so the refund goes to the right payment. A refund is made once, through Stripe, to the original payment method, and it cannot exceed the AUD amount paid. If a promotion code made the audit free, there is nothing to refund.
        </P>
        <P>
          The delivery email currently says we will refund the audit if you reply, and it does not repeat the 30-day limit. [TO CONFIRM] that the 30-day limit in the offer is the rule, and whether a reply after 30 days to that email must also be refunded so the email is not misleading. Until that is confirmed, do not rely on a refund outside 30 days as a contractual right. The refund code does not itself enforce the 30-day cut-off.
        </P>
        <P>
          The audit turnaround on the offer is short, so there is little time to cancel before delivery. [TO CONFIRM] whether a refund is available if you tell us to stop after payment and before the report is sent, including where model cost has already been incurred. This draft does not invent a separate pre-delivery cancellation right. The 30-day reply right above still applies once the report is sent.
        </P>
        <P>
          (c) Fix Sprint guarantee. The offer states, and these Terms use the same words: &quot;{SPRINT_GUARANTEE.text}&quot; Your baseline share is the proportion of AI answers that named your business in the audit used to start the sprint, on that audit&apos;s frozen questions. Around day {SPRINT_GUARANTEE.days} after payment we ask the same questions of the same assistants. The guarantee is met if your share is at least {SPRINT_GUARANTEE.multiplier} times the baseline. If the baseline share was 0%, the guarantee is met if you are named in at least {Math.round(SPRINT_GUARANTEE.zeroBaselineFloor * 100)}% of answers (the offer&apos;s &quot;1 in 5&quot;). If it is not met, we refund the amount you actually paid for the sprint, in full, in AUD, through Stripe, to the original payment method. The refund cannot exceed that AUD amount. GST is not added. Measurement asks each question more than once because answers vary. The published method in your report is the method we use.
        </P>
        <P>
          (d) Access condition already in the previous terms. The guarantee assumes you give us the access we reasonably need to do the fixes (for example, the ability to edit your website, or to have it edited) within 14 days of our request. If you do not, we will tell you in writing and we may move the measurement date by the length of the delay. The short guarantee sentence on the offer does not mention this 14-day condition. [TO CONFIRM] that the condition remains, and that the offer sentence is updated so the two do not conflict. This draft does not delete the condition, and it does not rewrite the offer.
        </P>
        <P>
          (e) Cancelling a Fix Sprint. You may cancel within 7 days of payment for a full refund, in AUD, of the amount paid if no fixes have been published. [TO CONFIRM] what &quot;published&quot; means (for example a page live on your site, a directory profile, or a review request already sent). After that 7 days, the remedy in the guarantee is the contractual remedy. Internal operating notes say that if a client insists on a refund before day {SPRINT_GUARANTEE.days}, GrowVera may still refund. [TO CONFIRM] whether that discretion should be a right. This draft does not turn it into a right, and it does not take the discretion away.
        </P>
        <P>
          (f) Retainers. No ongoing retainer is currently offered. [TO CONFIRM] cancellation and refund terms for any legacy retainer still on foot. The &quot;Manage billing&quot; button on the payment-success page calls a route that requires an admin session, so it is not a customer cancellation channel.
        </P>
        <P>
          There is no general statutory cooling-off period for this kind of online service. A cooling-off right can exist for an unsolicited consumer agreement. [TO CONFIRM] that sales are not unsolicited consumer agreements. Nothing in this clause removes a cooling-off right that does apply.
        </P>
        <P>Client emails about a missed guarantee say a Stripe refund should appear in 5 to 10 business days. How long it takes depends on the card issuer. [TO CONFIRM] that the 5 to 10 business day sentence stays accurate.</P>
      </LegalSection>

      <LegalSection title="7. What we need from you">
        <P>You agree to give accurate business details. For a Fix Sprint you agree to give timely website access and, if you want us to touch your Google Business Profile, the access the welcome email describes. The welcome email asks for website access and, optionally, manager access to the profile. It says you do not need to do anything to receive the audit itself.</P>
        <P>
          We do not control AI assistants, search engines, directories or review platforms. Apart from clause 6, we do not promise a ranking, a volume of leads, or revenue.
        </P>
        <P>
          We will not post fake reviews or ask for reviews in breach of a platform&apos;s rules or the Australian Consumer Law. A review campaign contacts genuine customers only, using details you provide and are allowed to share. The code does not yet store or email those customers. [TO CONFIRM] the operational process before a campaign runs. See the Privacy Policy.
        </P>
        <P>You are responsible for claims you make in your own marketing, including claims about being recommended by an AI assistant.</P>
      </LegalSection>

      <LegalSection title="8. Intellectual property">
        <P>We keep our software, methodology, question library, templates and agent systems. You keep the business information you give us.</P>
        <P>
          You may use your report inside your business. Pages, structured data and other content we publish for you during a paid Fix Sprint belong to you once paid for, and stay yours if the engagement ends. [TO CONFIRM] any third-party material (photos, directory copy, trademarks) that we are not able to assign. You do not receive our tools.
        </P>
        <P>We may use de-identified, aggregated measurements to improve the method. We do not sell your report.</P>
      </LegalSection>

      <LegalSection title="9. Confidentiality">
        <P>
          Each party will keep the other&apos;s non-public information confidential and will use it only to perform these Terms, unless the law requires disclosure or the information is already public through no fault of that party. AI providers who receive a question or an answer are processors under the Privacy Policy, not a licence for us to publish your non-public information.
        </P>
      </LegalSection>

      <LegalSection title="10. Privacy">
        <P>
          We handle personal information as described in the <Link href="/privacy">Privacy Policy</Link> and the Privacy Act 1988 (Cth). If you give us your customers&apos; contact details, you confirm you have a lawful basis to do so and that contacting them complies with the Spam Act 2003 (Cth) and the Privacy Act.
        </P>
      </LegalSection>

      <LegalSection title="11. Care and skill">
        <P>We will perform the services with due care and skill. Work we publish for you will not knowingly infringe a third party&apos;s rights.</P>
        <P>
          Consumer guarantees under the Australian Consumer Law apply where the law says they apply. We do not exclude them. Clause 13 limits other warranties only to the extent the law allows. We do not warrant an outcome beyond the refund promise in clause 6.
        </P>
      </LegalSection>

      <LegalSection title="12. Australian Consumer Law">
        <P>
          The Australian Consumer Law (Schedule 2 to the Competition and Consumer Act 2010 (Cth)) gives guarantees that cannot be excluded, restricted or modified, including that services are provided with due care and skill, are fit for a purpose you made known and that we agreed, and are supplied within a reasonable time.
        </P>
        <P>
          Those guarantees are stated, and they are not excluded. Our refund promise is in addition to them, not a substitute, where they apply. If we fail to meet a guarantee, you may have rights to a remedy (for example repair, resupply, or a refund) which we cannot take away.
        </P>
        <P>
          Where the law allows a limit, and the service is not of a kind ordinarily acquired for personal, domestic or household use, our liability for failure to comply with a consumer guarantee can be limited, at our option, to supplying the service again or paying the cost of having the service supplied again. That limit applies only to the extent the Australian Consumer Law permits it. It does not apply where it would not be fair or reasonable to apply it.
        </P>
        <P>
          Nothing in these Terms excludes or limits liability that cannot be excluded, including liability for misleading or deceptive conduct, or a guarantee that the law does not let us limit.
        </P>
      </LegalSection>

      <LegalSection title="13. Limitation of liability">
        <P>To the extent the law allows, and subject always to clause 12:</P>
        <Ul>
          <li>our total liability for a claim about a service is limited to the fees you paid us for that service;</li>
          <li>we are not liable for indirect or consequential loss, including loss of profit, revenue, goodwill or data, or business interruption;</li>
          <li>we are not liable for loss caused by a change made by an AI assistant, search engine, directory or review platform, by a third-party outage, by you withholding the access in clause 6, or by a business decision you make from a report.</li>
        </Ul>
        <P>
          If a court finds a limit in this clause unenforceable, the limit is read down or severed to the minimum extent needed, and the rest stands. The limit never applies to liability the Australian Consumer Law, or any other law, says we cannot limit.
        </P>
      </LegalSection>

      <LegalSection title="14. Your responsibility for what you give us">
        <P>
          You will be responsible for loss we suffer from a third-party claim to the extent it is caused by information or customer data you gave us without the right to share it, by content you instructed us to publish that infringes someone else&apos;s rights, or by your own marketing claims. This does not make you responsible for our negligence, our breach of these Terms, or our breach of the Australian Consumer Law.
        </P>
      </LegalSection>

      <LegalSection title="15. Third-party services">
        <P>
          Delivery depends on AI assistants, Google, directories, review sites, Stripe and email. We are not those providers. Their availability, policies and prices can change. A change of that kind can affect a measurement. It does not cancel the refund promise in clause 6 where the measured share misses the stated threshold.
        </P>
      </LegalSection>

      <LegalSection title="16. Ending the engagement">
        <P>
          Either party may end the engagement by written notice if the other party materially breaches these Terms and does not fix the breach within 14 days of notice, becomes insolvent, or engages in unlawful conduct that harms the other party.
        </P>
        <P>Work already published to your website or profiles remains yours if clause 8 says it does. Amounts to be refunded are refunded within 14 days of the amount being agreed or determined, through Stripe where the original payment was by card.</P>
      </LegalSection>

      <LegalSection title="17. Changes to these Terms">
        <P>
          We may update these Terms by posting a new version on this page and changing the date. For a material change, we will email active clients at least 30 days before the change applies to a new purchase. A change does not reduce the price, refund or guarantee of a service you have already paid for, unless the law requires the change or you agree. Silence is not acceptance of a change that reduces a right you already have.
        </P>
      </LegalSection>

      <LegalSection title="18. Law and disputes">
        <P>
          These Terms are governed by the laws of New South Wales, Australia. Either party may refer a dispute to mediation in New South Wales before starting court proceedings, unless urgent relief is needed. The courts of New South Wales have non-exclusive jurisdiction. This clause does not stop you from complaining to the OAIC, the ACCC, or a fair-trading agency.
        </P>
      </LegalSection>

      <LegalSection title="19. General">
        <Ul>
          <li>These Terms, the offer shown at Checkout, the Privacy Policy and the Disclaimer are the agreement about the services. They replace earlier representations about the same subject, except a representation the Australian Consumer Law does not allow us to exclude.</li>
          <li>If a provision is invalid, it is read down or removed to the minimum extent needed. The rest continues.</li>
          <li>A delay in enforcing a provision is not a waiver.</li>
          <li>You may not assign these Terms without our written consent. We may assign them to a related entity or a buyer of the business. [TO CONFIRM] there is no current related-entity structure in the site code.</li>
          <li>Notices: email admin@growvera.com.au, or the email we hold for you.</li>
        </Ul>
      </LegalSection>
    </LegalDocument>
  );
}
