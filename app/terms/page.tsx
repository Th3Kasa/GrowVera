import Link from "next/link";
import { pageMetadata } from "@/lib/site";
import { LegalDocument, LegalSection, P, Ul } from "@/components/LegalDocument";

export const metadata = pageMetadata({
  path: "/terms",
  title: "Terms of Service",
  description: "Terms for GrowVera audits and Fix Sprints, including refunds, Stripe payments and Australian Consumer Law.",
});

export default function TermsPage() {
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
          The <Link href="/privacy">Privacy Policy</Link> and the <Link href="/disclaimer">Disclaimer</Link> form part of these Terms. If they conflict with these Terms about a refund or cancellation, these Terms prevail. Nothing in the Disclaimer removes a right the Australian Consumer Law does not allow us to remove.
        </P>
      </LegalSection>

      <LegalSection title="3. Services">
        <P>The services described here are:</P>
        <P>
          (a) Free AI Visibility Check. A short report of answers that selected assistants gave to customer-style questions about a trade and suburb, including whether the business was named. There is no charge. It is not a promise that an assistant will recommend the business. The public form collects business name, trade, suburb and email, and an optional website. No logins are required for the check.
        </P>
        <P>
          (b) Full AI Visibility Audit. A one-off report of observations and suggestions about how configured assistants currently answer questions about the business. It is not a promise of a ranking, of being named or cited in an AI answer, of crawler access, of traffic, of enquiries, or of revenue. [TO CONFIRM by owner and lawyer] the delivery timing. These Terms do not set an hour count and do not treat a timing target as a promise.
        </P>
        <P>
          (c) AEO Fix Sprint. A one-off engagement to carry out work agreed from an audit, such as public-page content, structured data and listing corrections. [TO CONFIRM by owner and lawyer] the scope, the length, and whether a later report of what changed is included. These Terms do not promise that a share of AI answers will rise, double, or reach any percentage, and they do not promise that an assistant will name, cite or recommend the business.
        </P>
        <P>
          There is no ongoing retainer in the current offer list. The database still has legacy status labels &quot;retainer&quot; and &quot;churned&quot;, and payment code can record a Stripe subscription event if one arrives. [TO CONFIRM] whether any client is still on a retainer, what they were charged, and what cancellation terms were agreed. This draft sets no retainer fee, notice period or retainer refund, because none is published in the offer configuration.
        </P>
        <P>Other work, such as a new website, is provided only if we agree it in writing. The public site sells the free check. Paid offers are presented in the private report and at Checkout.</P>
      </LegalSection>

      <LegalSection title="4. No guaranteed ranking or AI placement">
        <P>
          GrowVera does not guarantee a Google ranking, a place in Google&apos;s results, a number of enquiries, or revenue. GrowVera does not guarantee that ChatGPT, Grok, Perplexity, Gemini or any other assistant will name, cite or recommend your business. Clause 6 does not add an outcome promise. A refund, if one is later agreed, is not a promise that a measurement will be met.
        </P>
        <P>
          AI answers change between runs and over time. A report is a dated snapshot of answers we recorded. You are responsible for the business decisions you make from it. Read the <Link href="/disclaimer">Disclaimer</Link>.
        </P>
        <P>
          Some other pages, emails and the offer configuration still use older results and refund sentences. Section 6 of the Disclaimer names them. [TO CONFIRM by owner and lawyer] those sentences before they are treated as part of an offer. This draft does not adopt them, and it does not rewrite those other pages.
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
        <P>
          These Terms do not promise a result, a ranking, or a share of AI answers. They do not promise a refund because a result was missed. Your rights under the Australian Consumer Law sit alongside anything in this clause and are not replaced by it. See clause 12.
        </P>
        <P>
          If a refund is paid, it is in Australian dollars (AUD), through Stripe, to the original payment method, and it cannot exceed the amount you actually paid for that service. GST is not included in the price and is not added to a refund. If a promotion code made the amount paid zero, there is nothing to refund.
        </P>
        <P>(a) Free check. There is no charge. You can ask us to stop emailing you. Stopping contact does not delete every record. See the Privacy Policy.</P>
        <P>
          (b) Paid audit. The audit is the delivered report. It is not a results guarantee. A goodwill refund of the audit fee, if GrowVera offers one, is in addition to your Australian Consumer Law rights and does not replace them. It is not tied to rankings, AI-answer inclusion, traffic or revenue. A request would say what was unsatisfactory about the delivered report. GrowVera may ask questions about that delivered scope only.
        </P>
        <P>
          [TO CONFIRM by owner and lawyer] whether a goodwill refund is offered, how many days after delivery you have to ask, whether it is limited to the audit fee paid in AUD, how delivery is shown (for example a report link), and which email address receives the request. Until that is decided, these Terms do not promise a refund within 30 days, a refund because you are not happy, or a refund because of how often an assistant names you.
        </P>
        <P>
          (c) Fix Sprint. These Terms do not promise that your share of AI answers will improve, double, or reach any percentage, and they do not promise a refund if a measurement is missed. [TO CONFIRM by owner and lawyer] whether any voluntary refund applies, whether it would be full, partial or pro-rata, in AUD, and what cancellation is allowed after payment. No such refund is promised here.
        </P>
        <P>
          (d) Access. If a Fix Sprint goes ahead, you agree to give the access reasonably needed for the agreed work. [TO CONFIRM by owner and lawyer] any deadline for that access. These Terms do not move a results date, because they do not set a results test.
        </P>
        <P>
          (e) Retainers. No ongoing retainer is currently offered. [TO CONFIRM by owner and lawyer] cancellation and refund terms for any legacy retainer still on foot. The &quot;Manage billing&quot; button on the payment-success page calls a route that requires an admin session. It is not a customer cancellation channel.
        </P>
        <P>
          There is no general statutory cooling-off period for this kind of online service. A cooling-off right can exist for an unsolicited consumer agreement. [TO CONFIRM by owner and lawyer] that sales are not unsolicited consumer agreements. Nothing in this clause removes a cooling-off right that does apply.
        </P>
        <P>How long a Stripe refund takes to appear depends on the card issuer. [TO CONFIRM by owner and lawyer] any number of business days stated in an email.</P>
      </LegalSection>

      <LegalSection title="7. What we need from you">
        <P>You agree to give accurate business details. For a Fix Sprint you agree to give timely website access and, if you want us to touch your Google Business Profile, the access the welcome email describes. The welcome email asks for website access and, optionally, manager access to the profile. It says you do not need to do anything to receive the audit itself.</P>
        <P>
          We do not control AI assistants, search engines, directories or review platforms. We do not promise a ranking, a share of AI answers, a volume of leads, or revenue.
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
          Consumer guarantees under the Australian Consumer Law apply where the law says they apply. We do not exclude them. Clause 13 limits other warranties only to the extent the law allows. We do not warrant a ranking, a share of AI answers, or any other business outcome.
        </P>
      </LegalSection>

      <LegalSection title="12. Australian Consumer Law">
        <P>
          The Australian Consumer Law (Schedule 2 to the Competition and Consumer Act 2010 (Cth)) gives guarantees that cannot be excluded, restricted or modified, including that services are provided with due care and skill, are fit for a purpose you made known and that we agreed, and are supplied within a reasonable time.
        </P>
        <P>
          Those guarantees are stated, and they are not excluded. Any goodwill refund that is later agreed under clause 6 would be in addition to them, not a substitute. If we fail to meet a consumer guarantee, you may have rights to a remedy (for example resupply, or a refund) which we cannot take away.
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
          Delivery depends on AI assistants, Google, directories, review sites, Stripe and email. We are not those providers. Their availability, policies and prices can change. A change of that kind can change what an assistant answers. It does not create a promise that an assistant will name you.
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
