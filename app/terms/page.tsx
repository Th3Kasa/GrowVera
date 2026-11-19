import Link from "next/link";
import { formatEngineList, publicEngines } from "@/lib/answerEngines";
import { pageMetadata } from "@/lib/site";
import { LegalDocument, LegalSection, P, Ul } from "@/components/LegalDocument";
import { LEGAL_PARTY_LINE } from "@/lib/legalParty";

export const metadata = pageMetadata({
  path: "/terms",
  title: "Terms of Service",
  description: "Terms for the GrowVera free check and Top 3 Work, paid only on a result, including payments and Australian Consumer Law.",
});

export default function TermsPage() {
  const named = publicEngines();
  const assistants = named.length ? `${formatEngineList(named)} or any other AI assistant` : "any AI assistant";
  return (
    <LegalDocument
      page="terms"
      title="Terms of Service"
      lede="These Terms cover the free AI Visibility Check and Top 3 Work, which is paid only once an agreed result is shown. Prices are in Australian dollars (AUD). GrowVera is not registered for GST, and no GST is added."
    >
      <LegalSection title="1. Parties">
        <P>
          These Terms are between you and {LEGAL_PARTY_LINE} (ABN 50 329 139 726), a sole trader based in Sydney, New South Wales, Australia (&quot;GrowVera&quot;, &quot;we&quot;, &quot;us&quot;). GrowVera is a trading name, not a separate company.
        </P>
        <P>
          &quot;You&quot; means the person or business that requests a check or pays for a service. Our services are for businesses. You must be 18 or older and acting for a business, not for personal, domestic or household use. If you accept for a business, you confirm you have authority to bind it.
        </P>
        <P>
          Contact for these Terms: <a href="mailto:help@growvera.com.au">help@growvera.com.au</a>. Privacy requests can also be sent to <a href="mailto:admin@growvera.com.au">admin@growvera.com.au</a>.
        </P>
      </LegalSection>

      <LegalSection title="2. Acceptance">
        <P>
          You accept these Terms when you send the free-check form, pay at Stripe Checkout, or ask us to start a paid audit. The free-check form links these Terms and the Privacy Policy next to its send button. When the paid audit is offered on the site, its button sends you to Checkout. These Terms, the Privacy Policy and the Disclaimer are linked from every page of the website.
        </P>
        <P>
          The <Link href="/privacy">Privacy Policy</Link> and the <Link href="/disclaimer">Disclaimer</Link> form part of these Terms. If they conflict with these Terms about a refund or cancellation, these Terms prevail. Nothing in the Disclaimer removes a right the Australian Consumer Law does not allow us to remove.
        </P>
      </LegalSection>

      <LegalSection title="3. Services">
        <P>The services described here are:</P>
        <P>
          (a) Free AI Visibility Check. A short report of answers that selected assistants gave to customer-style questions, including whether the business was named. There is no charge. It is not a promise that an assistant will recommend the business. The public form collects your trade, suburb, email and website, and your business name if you give it. No logins are required for the check.
        </P>
        <P>
          (b) Full AI Visibility Audit. A one-off report of observations and suggestions about how configured assistants currently answer questions about the business. It is not a promise of a ranking, of being named or cited in an AI answer, of crawler access, of traffic, of enquiries, or of revenue. These Terms do not set a delivery time.
        </P>
        <P>
          The Full AI Visibility Audit is not currently offered on the website. Clause 3(b) applies only to an audit you have already paid for.
        </P>
        <P>
          (c) Top 3 Work. Work on the public information about your business, such as your website, listings and profiles, under a written agreement that we both accept before any work starts. The written agreement sets out: the customer-style questions and the AI assistants that count; the price, in AUD; and the period of the work. It is not sold through Checkout.
        </P>
        <P>
          The result that triggers payment is a dated screenshot showing your business among the first 3 businesses named in an answer from an agreed AI assistant to an agreed question, made during the agreed period (the &quot;Top 3 result&quot;). When we have a Top 3 result, we send you the screenshot with our invoice. If there is no Top 3 result within the agreed period, you owe us nothing for that work, unless the written agreement says otherwise for a cost you approved in advance in writing.
        </P>
        <P>
          A screenshot records one answer at one moment. The same question can get a different answer later, on another device or in another account. The price is earned by the Top 3 result shown in the screenshot. It does not depend on the answer staying the same afterwards, unless the written agreement says otherwise.
        </P>
        <P>
          There is no ongoing retainer unless a written agreement sets one. Other work is provided only under a separate written proposal that we both agree.
        </P>
        <P>
          We publish nothing on your website, listings or profiles, and send nothing to your customers, unless you have approved the exact wording in writing first. You remain the advertiser of your own business, including under any industry advertising rules that apply to you.
        </P>
      </LegalSection>

      <LegalSection title="4. No guaranteed ranking or AI placement">
        <P>
          GrowVera does not guarantee a Google ranking, a place in Google&apos;s results, a number of enquiries, or revenue. GrowVera does not guarantee that {assistants} will name, cite or recommend your business. Clause 6 does not add an outcome promise. A refund, if one is later agreed, is not a promise that a measurement will be met.
        </P>
        <P>
          AI answers change between runs and over time. A report is a dated snapshot of answers we recorded. You are responsible for the business decisions you make from it. Read the <Link href="/disclaimer">Disclaimer</Link>.
        </P>
        <P>
          For Top 3 Work, payment depends on a Top 3 result (clause 3(c)). That is a term about when you pay. It is not a promise that a Top 3 result will happen, or that it will last.
        </P>
        <P>
          A sentence on the website, in an email, or in a report does not add a refund or a result that these Terms do not promise.
        </P>
      </LegalSection>

      <LegalSection title="5. Fees and Stripe">
        <P>
          All prices and all payments are in Australian dollars (AUD). The price you pay is the price shown in your report and at Stripe Checkout at the time you pay. Stripe charges that price in AUD. Paid audits are payable in full up front by card through Stripe. GrowVera does not store your card number or CVC. Stripe does. We keep the payment status, the amount in AUD, the Stripe customer id and the payment intent id.
        </P>
        <P>
          Prices are GST-free. GrowVera is not registered for GST, and Checkout does not add GST. If the law later requires GrowVera to register, GST will be added to new purchases as the law requires, and it will not be added to a service you have already paid for.
        </P>
        <P>
          A promotion code entered at Checkout can reduce or remove the AUD charge. If the amount paid is zero, there is nothing to refund. A code works only if Stripe accepts it at the time you pay.
        </P>
        <P>We may change prices for new purchases. A change does not change the AUD price of a service you have already paid for. Stripe&apos;s receipt is the payment record for a Checkout payment.</P>
        <P>
          Top 3 Work is invoiced, not paid at Checkout. Nothing is payable for it before a Top 3 result. The invoice states the agreed AUD price and the payment terms set in the written agreement. A price agreed in writing for Top 3 Work does not change during the agreed period.
        </P>
      </LegalSection>

      <LegalSection title="6. Refunds and cancellation">
        <P>
          These Terms do not promise a result, a ranking, or a share of AI answers. They do not promise a refund because a result was missed. Your rights under the Australian Consumer Law sit alongside anything in this clause and are not replaced by it. See clause 12.
        </P>
        <P>
          If a refund is required, it is in Australian dollars (AUD), through Stripe, to the original payment method, and it cannot exceed the amount you actually paid for that service. Checkout does not add GST, and GST is not added to a refund. If a promotion code made the amount paid zero, there is nothing to refund.
        </P>
        <P>(a) Free check. There is no charge. You can ask us to stop emailing you. Stopping contact does not delete every record. See the Privacy Policy.</P>
        <P>
          (b) Paid audit. Our services come with guarantees that cannot be excluded under the Australian Consumer Law. If you have a problem with a service, contact us at <a href="mailto:help@growvera.com.au">help@growvera.com.au</a>. These Terms do not promise a refund within a set number of days, a refund because you are not happy, or a refund because of how often an assistant names you.
        </P>
        <P>
          (c) Later measurements. A later measurement on the same questions is a report of what the assistants answered. It is not a promise that your share of AI answers will improve or reach any percentage, and it does not by itself create a refund.
        </P>
        <P>
          (d) Retainers. No ongoing retainer is currently offered.
        </P>
        <P>
          (e) Top 3 Work. You can end Top 3 Work by email at <a href="mailto:help@growvera.com.au">help@growvera.com.au</a> at any time, with no exit fee. If you end it before a Top 3 result, you owe us nothing for that work. If a Top 3 result was made before you ended it, the agreed price for that result is still payable.
        </P>
        <P>
          Nothing in this clause removes a cooling-off right that applies to you. How long a card issuer takes to show a Stripe refund depends on the issuer.
        </P>
      </LegalSection>

      <LegalSection title="7. What we need from you">
        <P>You agree to give accurate business details. You do not need to give us any login to receive a check or an audit.</P>
        <P>
          We do not control AI assistants, search engines, directories or review platforms. We do not promise a ranking, a share of AI answers, a volume of leads, or revenue.
        </P>
        <P>
          We will not post fake reviews or ask for reviews in breach of a platform&apos;s rules or the Australian Consumer Law. A review campaign, if one is agreed, contacts genuine customers only, using details you provide and are allowed to share. See the Privacy Policy.
        </P>
        <P>You are responsible for claims you make in your own marketing, including claims about being recommended by an AI assistant.</P>
      </LegalSection>

      <LegalSection title="8. Intellectual property">
        <P>We keep our software, methodology, question library, templates and agent systems. You keep the business information you give us.</P>
        <P>
          You may use your report inside your business. Pages, structured data and other content we publish for you under a written proposal belong to you once paid for, and stay yours if the engagement ends. We do not assign third-party material we do not own, such as someone else&apos;s photo, directory copy or trademark. You do not receive our tools.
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
          Those consumer guarantees are stated, and they are not excluded. If we fail to meet a consumer guarantee, you may have rights to a remedy (for example resupply, or a refund) which we cannot take away.
        </P>
        <P>
          Where the law allows a limit, and the service is not of a kind ordinarily acquired for personal, domestic or household use, our liability for failure to comply with a consumer guarantee can be limited, at our option, to supplying the service again or paying the cost of having the service supplied again. That limit applies only to the extent the Australian Consumer Law permits it. It does not apply where it would not be fair or reasonable to apply it.
        </P>
        <P>
          Nothing in these Terms excludes or limits liability that cannot be excluded, including liability for misleading or deceptive conduct, or a consumer guarantee that the law does not let us limit.
        </P>
      </LegalSection>

      <LegalSection title="13. Limitation of liability">
        <P>To the extent the law allows, and subject always to clause 12:</P>
        <Ul>
          <li>each party&apos;s total liability to the other for a claim about a service is limited to the fees paid for that service;</li>
          <li>neither party is liable for indirect or consequential loss, including loss of profit, revenue, goodwill or data, or business interruption;</li>
          <li>we are not liable for loss caused by a change made by an AI assistant, search engine, directory or review platform, by a third-party outage, by you withholding information we asked for under clause 7, or by a business decision you make from a report.</li>
        </Ul>
        <P>
          If a court finds a limit in this clause unenforceable, the limit is read down or severed to the minimum extent needed, and the rest stands. The limit never applies to liability the Australian Consumer Law, or any other law, says we cannot limit.
        </P>
      </LegalSection>

      <LegalSection title="14. Responsibility for third-party claims">
        <P>
          You will be responsible for loss we suffer from a third-party claim to the extent it is caused by information or customer data you gave us without the right to share it, or by content you instructed us to publish that infringes someone else&apos;s rights. This does not make you responsible for our negligence, our breach of these Terms, or our breach of the Australian Consumer Law.
        </P>
        <P>
          We will be responsible for loss you suffer from a third-party claim to the extent it is caused by material we supplied that infringes someone else&apos;s rights, or by our mishandling of personal information you gave us. This does not make us responsible for your negligence, your breach of these Terms, or content you approved after we told you about a problem with it.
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
        <P>Work already published to your website or profiles remains yours if clause 8 says it does. Where a refund is required, it is paid through Stripe when the original payment was by card.</P>
      </LegalSection>

      <LegalSection title="17. Changes to these Terms">
        <P>
          We may update these Terms by posting a new version on this page and changing the date. For a material change, we will email active clients at least 30 days before the change applies to a new purchase. A change does not reduce the price, refund rights or consumer guarantees of a service you have already paid for, unless the law requires the change or you agree. Silence is not acceptance of a change that reduces a right you already have.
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
          <li>You may not assign these Terms without our written consent. We may assign them to a buyer of the business.</li>
          <li>Notices: email admin@growvera.com.au, or the email we hold for you.</li>
        </Ul>
      </LegalSection>
    </LegalDocument>
  );
}
