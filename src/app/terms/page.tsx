import Link from "next/link";
import { formatEngineList, publicEngines } from "@/lib/answerEngines";
import { pageMetadata } from "@/lib/site";
import { LegalDocument, LegalSection, P, Ul } from "@/components/LegalDocument";
import { LEGAL_PARTY_LINE } from "@/lib/legalParty";

export const metadata = pageMetadata({
  path: "/terms",
  title: "Terms of Service",
  description: "Terms for the free GrowVera Scorecard and paid plans, including payments, refunds and Australian Consumer Law.",
});

export default function TermsPage() {
  const named = publicEngines();
  const assistants = named.length ? `${formatEngineList(named)} or any other AI assistant` : "any AI assistant";
  return (
    <LegalDocument
      page="terms"
      summary={[
        { text: "The Scorecard is free.", clause: "3" },
        { text: "Paid plans are priced in Australian dollars, with no GST added.", clause: "5" },
        { text: "Local Growth has a 3-month minimum term, then runs month to month. Full Pipeline and Custom plans have no minimum term.", clause: "6", label: "Clause 6(d)" },
        { text: "You can cancel at any time by email. Cancelling takes effect at the end of the month you have paid for. If you cancel Local Growth inside its minimum term, the fees for the rest of that term stay payable, except in the cases listed.", clause: "6", label: "Clause 6(d)" },
        { text: "Pages and content we publish for you under a written scope become yours once paid for, and stay yours if the engagement ends. Our software, methods and templates stay ours, and we cannot give you third-party material we do not own.", clause: "8" },
        { text: "We do not guarantee a Google ranking, AI placement, enquiries or revenue. Nothing on the website, in an email or in a report adds a promise these Terms do not make.", clause: "4" },
        { text: "To the extent the law allows, each party's liability for a claim about a service is limited to the fees paid for it, and neither party is liable for indirect loss such as lost profit.", clause: "13" },
        { text: "Messages we set up for you go to your customers, in your name. You confirm you have a lawful basis to contact them.", clause: "10" },
        { text: "Your rights under the Australian Consumer Law stay in place.", clause: "12" },
        { text: "The Founding Offer: no GrowVera fee until you have 10 booked quote visits from the ads we run for you, within 60 days. Ad spend is yours, paid to Meta. We do not guarantee any number of visits.", clause: "20" },
      ]}
      title="Terms of Service"
      lede="These Terms cover the free Enquiry & Visibility Scorecard and the paid plans. Prices are in Australian dollars (AUD), and no GST is added."
    >
      <LegalSection title="1. Parties">
        <P>
          These Terms are between you and {LEGAL_PARTY_LINE} (ABN 50 329 139 726), based in Sydney, New South Wales, Australia (&quot;GrowVera&quot;, &quot;we&quot;, &quot;us&quot;). GrowVera is a trading name, not a separate company.
        </P>
        <P>
          &quot;You&quot; means the person or business that requests a check or pays for a service. Our services are for businesses. You must be 18 or older and acting for a business, not for personal, domestic or household use. If you accept for a business, you confirm you have authority to bind it.
        </P>
        <P>
          Contact for these Terms: <a href="mailto:help@growvera.com.au">help@growvera.com.au</a>.
        </P>
      </LegalSection>

      <LegalSection title="2. Acceptance">
        <P>
          You accept these Terms when you send the free Scorecard form, or when you agree a written scope for a paid plan. The free Scorecard form links these Terms and the Privacy Policy below its send button. These Terms, the Privacy Policy and the Disclaimer are linked from the website footer. The booking page has a shorter footer that links these Terms and the Privacy Policy. A report or preview we send you as a link is a standalone page without the footer.
        </P>
        <P>
          The <Link href="/privacy">Privacy Policy</Link> and the <Link href="/disclaimer">Disclaimer</Link> form part of these Terms. If they conflict with these Terms about a refund or cancellation, these Terms prevail. Nothing in the Disclaimer removes a right the Australian Consumer Law does not allow us to remove.
        </P>
      </LegalSection>

      <LegalSection title="3. Services">
        <P>The services described here are:</P>
        <P>
          (a) Free Scorecard. A short report on your website&apos;s enquiry path, your Google reviews next to nearby installers and, as a bonus, answers that selected AI assistants gave to questions a homeowner would ask, including whether the business was named. There is no charge. It is not a promise that an assistant will recommend the business. The form asks for your trade, business name, suburb, your name and your email, and has an optional, unticked box for marketing email. After you send it, you can add your website and mobile number and answer five short questions about the business, or skip them. No logins are required for the check.
        </P>
        {/* Plan names and prices follow WS2's ladder (src/lib/plans.ts, branch claude/ws2-offer-scorecard). Keep them in step. */}
        <P>
          (b) Paid plans. Stop the Leaks (our Enquiry Fix) is A$990 one-off. Local Growth is from A$1,350 a month. Full Pipeline is from A$2,450 a month. A Custom plan, for several regions or brands, is quoted in writing. The monthly price for your plan is the one in your written scope. No GST is added to these prices. The monthly plans renew automatically each month, and Stripe charges your card each month until the plan is cancelled. Local Growth has a 3-month minimum term. Full Pipeline and Custom plans have no minimum term. Clause 6(d) sets out renewal reminders, the minimum term and how to cancel. The Stop the Leaks price is credited to your first month if a monthly plan starts within 14 days of paying for it.
        </P>
        <P>
          Each paid plan is supplied under the written scope you agree before you pay. These Terms apply alongside that scope.
        </P>
        <P>
          (c) Founding Offer. A limited offer for the first 3 businesses we accept, set out in clause 20.
        </P>
        <P>
          The monthly plans in clause 3(b) are ongoing until cancelled under clause 6(d).
        </P>
        <P>Other work, such as changes to your website or listings, is provided only under a separate written proposal that we both agree.</P>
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
          A sentence on the website, in an email, or in a report does not add a refund or a result that these Terms do not promise.
        </P>
      </LegalSection>

      <LegalSection title="5. Fees and payment">
        <P>
          All prices and all payments are in Australian dollars (AUD). The price you pay is the price in the written scope you agree. We send you a Stripe payment link and Stripe charges that price by card in AUD: Stop the Leaks once, before the work starts, and a monthly plan each month. GrowVera does not store your card number or CVC. Stripe does. We keep the payment status, the amount in AUD, Stripe's payment references and the contact details Stripe returns.
        </P>
        <P>
          Prices are GST-free. No GST is added to our prices, and Stripe does not add GST. If the law later requires GrowVera to register, GST will be added to new purchases as the law requires, and it will not be added to a service you have already paid for.
        </P>
        <P>
          A promotion code, if Stripe accepts it when you pay, can reduce or remove the AUD charge. If the amount paid is zero, there is nothing to refund.
        </P>
        <P>We may change prices for new purchases. A change does not change the AUD price of a service you have already paid for. Stripe&apos;s receipt is the payment record.</P>
      </LegalSection>

      <LegalSection title="6. Refunds and cancellation">
        <P>
          These Terms do not promise a result, a ranking, or a share of AI answers. They do not promise a refund because a result was missed. Your rights under the Australian Consumer Law sit alongside anything in this clause and are not replaced by it. See clause 12.
        </P>
        <P>
          If a refund is required, it is in Australian dollars (AUD), through Stripe, to the original payment method, and it cannot exceed the amount you actually paid for that service. No GST is added to a refund. If a promotion code made the amount paid zero, there is nothing to refund.
        </P>
        <P>(a) Free Scorecard. There is no charge. You can ask us to stop emailing you. Stopping contact does not delete every record. See the Privacy Policy.</P>
        <P>
          (b) Paid plans. Our services come with guarantees that cannot be excluded under the Australian Consumer Law. If you have a problem with a service, contact us at <a href="mailto:help@growvera.com.au">help@growvera.com.au</a>. These Terms do not promise a refund within a set number of days, a refund because you are not happy, or a refund because of how often an assistant names you.
        </P>
        <P>
          (c) Later measurements. A later measurement on the same questions is a report of what the assistants answered. It is not a promise that your share of AI answers will improve or reach any percentage, and it does not by itself create a refund.
        </P>
        <P>(d) Monthly plans.</P>
        <Ul>
          <li><strong>Renewal reminder.</strong> We email you at least 7 days before each monthly charge, at the email address we hold for you. The email gives the plan, the amount in AUD, the charge date and how to cancel.</li>
          <li><strong>Minimum term.</strong> Local Growth has a minimum term of 3 months from the first monthly payment. After that, it runs month to month. Full Pipeline and Custom plans have no minimum term: they run month to month from the first monthly payment.</li>
          <li><strong>Cancelling.</strong> You can cancel at any time by emailing <a href="mailto:help@growvera.com.au">help@growvera.com.au</a> or replying to any of our emails. Cancellation takes effect at the end of the month you have paid for. We do not charge you after that, and there is no cancellation or exit fee.</li>
          <li><strong>Cancelling inside the minimum term.</strong> If you cancel Local Growth before its minimum term ends, the monthly fees for the rest of the minimum term remain payable, except in the three cases below.</li>
          <li><strong>Leaving in month 1.</strong> If we do not deliver the work the written scope sets for the first month by the date it gives, and the delay is not caused by you, you can leave at the end of that month by telling us by email before your second monthly charge. There is then no minimum term and no exit fee.</li>
          <li><strong>If we breach these Terms.</strong> If you end a plan under clause 16 because of our material breach, the rest of the minimum term is not payable, and we refund any fee you paid for a period after the date the plan ends.</li>
          <li><strong>If we change these Terms.</strong> If a change to these Terms would be to your detriment, clause 17 lets you end the plan before the change applies, with no exit fee, and the rest of the minimum term is not payable.</li>
        </Ul>
        <P>
          (e) Stop the Leaks delivery. We deliver the agreed work list in the written scope within 7 days of scope sign-off, once you have given us the access it lists. If an item is late and the delay is not caused by you, we refund the late part: the part of the fee the written scope gives for that item. This is in addition to your rights under the Australian Consumer Law.
        </P>
        <P>
          Nothing in this clause removes a cooling-off right that applies to you. How long a card issuer takes to show a Stripe refund depends on the issuer.
        </P>
      </LegalSection>

      <LegalSection title="7. What we need from you">
        <P>You agree to give accurate business details. You do not need to give us any login to receive a Scorecard.</P>
        <P>
          We do not control AI assistants, search engines, directories or review platforms. We do not promise a ranking, a share of AI answers, a volume of leads, or revenue.
        </P>
        <P>
          We will not post fake reviews or ask for reviews in breach of a platform&apos;s rules or the Australian Consumer Law. A review campaign, if one is agreed, contacts genuine customers only, from your own systems as clause 10 says.
        </P>
        <P>You are responsible for claims you make in your own marketing, including claims about being recommended by an AI assistant.</P>
      </LegalSection>

      <LegalSection title="8. Intellectual property">
        <P>We keep our software, methodology, question library, templates and agent systems. You keep the business information you give us.</P>
        <P>
          You may use your report inside your business. Pages, structured data and other content we publish for you under a written scope or proposal belong to you once paid for, and stay yours if the engagement ends. We do not assign third-party material we do not own, such as someone else&apos;s photo, directory copy or trademark. You do not receive our tools.
        </P>
        <P>We may use de-identified, aggregated measurements to improve the method. We do not sell your report.</P>
      </LegalSection>

      <LegalSection title="9. Confidentiality">
        <P>
          Each party will keep the other&apos;s non-public information confidential and will use it only to perform these Terms, unless the law requires disclosure or the information is already public through no fault of that party. AI providers who receive a question or an answer are service providers under the Privacy Policy, not a licence for us to publish your non-public information.
        </P>
      </LegalSection>

      <LegalSection title="10. Privacy">
        <P>
          We handle personal information as described in the <Link href="/privacy">Privacy Policy</Link> and the Privacy Act 1988 (Cth).
        </P>
        <P>
          Your customer data. You control the personal information of your customers. Where our work needs it, we access it only inside systems you own, using access you give us and can remove at any time, and only to deliver the agreed work. We do not copy it into our own systems or use it for any other purpose. If we become aware of unauthorised access to it through our account, we will tell you promptly so you can meet your own obligations. When the work ends, you remove our access.
        </P>
        <P>
          Follow-up and review-request messages we set up are sent from your systems, to your customers, in your name. You confirm you have a lawful basis to contact those customers and that doing so complies with the Spam Act 2003 (Cth) and the Privacy Act.
        </P>
      </LegalSection>

      <LegalSection title="11. Care and skill">
        <P>We will perform the services with due care and skill. Work we publish for you will not knowingly infringe a third party&apos;s rights.</P>
        <P>
          Consumer guarantees under the Australian Consumer Law apply where the law says they apply. We do not exclude them. Clause 13 limits liability only to the extent the law allows. We do not warrant a ranking, a share of AI answers, or any other business outcome.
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
        <P>
          Ending the engagement does not change what you have already paid for. If you end it because of our breach, clause 6(d) applies and the rest of any minimum term is not payable. If we end it for a reason other than your breach, the rest of any minimum term is not payable either.
        </P>
      </LegalSection>

      <LegalSection title="17. Changes to these Terms">
        <P>
          We may update these Terms by posting a new version on this page and changing the date. If a change affects a plan you already have, we email you at least 30 days before it applies to you.
        </P>
        <P>
          A change that is to your detriment does not apply to a plan you already have during its minimum term unless you agree in writing. After the minimum term, it applies from your first monthly renewal at least 30 days after our email, and you can end the plan before then with no exit fee (clause 6(d)). A change never reduces the price, refund rights or consumer guarantees of a service you have already paid for, unless the law requires it or you agree. Silence is not agreement to a change that reduces a right you already have.
        </P>
      </LegalSection>

      <LegalSection title="18. Law and disputes">
        <P>
          These Terms are governed by the laws of New South Wales, Australia. Either party may refer a dispute to mediation in New South Wales before starting court proceedings, unless urgent relief is needed. The courts of New South Wales have non-exclusive jurisdiction. This clause does not stop you from complaining to the OAIC, the ACCC, or a fair-trading agency.
        </P>
      </LegalSection>

      <LegalSection title="19. General">
        <Ul>
          <li>These Terms, the written scope you agree, the Privacy Policy and the Disclaimer are the agreement about the services. They replace earlier representations about the same subject, except a representation the Australian Consumer Law does not allow us to exclude.</li>
          <li>If a provision is invalid, it is read down or removed to the minimum extent needed. The rest continues.</li>
          <li>A delay in enforcing a provision is not a waiver.</li>
          <li>You may not assign these Terms without our written consent. We may assign them to a buyer of the business.</li>
          <li>Notices: email help@growvera.com.au, or the email we hold for you.</li>
        </Ul>
      </LegalSection>

      <LegalSection title="20. Founding Offer">
        <P>
          (a) What it is. The Founding Offer is a limited offer for the first 3 businesses we accept in writing. We may decline an application. The offer closes when 3 places are taken. The written scope you sign before any ads run sets out the details below.
        </P>
        <P>
          (b) Booked quote visit. A booked quote visit is a booking by a homeowner who responds to the Facebook or Instagram ads we run for you, for a time for you to visit their property to quote, using the booking set-up we install, for a service and area named in the written scope. These do not count: a repeat booking for the same person or property, a booking outside the trade or area in the scope, and a booking you show us is fake.
        </P>
        <P>
          A booking counts once it is made and not cancelled by the homeowner before the visit. A homeowner who does not turn up still counts.
        </P>
        <P>
          We keep a count you can see at any time. It lists each counted booking by date, booking reference and suburb.
        </P>
        <P>
          (c) The 60 days. The 60 days start on the day your first ad goes live, after the scope is signed, the price is agreed and we have the access in (j). They end at midnight Sydney time on day 60. Days when the ads are off at your request, because your ad account or payment method is paused, or because you removed our access, do not count towards the 60. We tell you in writing when that happens.
        </P>
        <P>
          (d) Ad spend. The daily or monthly ad budget is agreed in the scope. You pay it directly to Meta from your own ad account. It never passes through us, we do not mark it up, and it is owed to Meta whatever the result. It is not part of our fee.
        </P>
        <P>
          (e) Our price. At our first meeting, and before any ad runs, we agree in writing which plan you move to (Local Growth or Full Pipeline) and its monthly price. It is recorded in the scope.
        </P>
        <P>
          (f) Reaching 10. When the 10th booked quote visit is counted within the 60 days, we email you the count. From then you are a client on the plan and price agreed in (e). These Terms apply to that plan as they do to any client, including clause 6(d). For Local Growth, the 3-month minimum term runs from your first monthly payment. Your first monthly payment is due 7 days after our email.
        </P>
        <P>
          (g) Not reaching 10. If fewer than 10 booked quote visits are counted by the end of the 60 days, the Founding Offer finishes and you owe us nothing for our work. The ad spend paid to Meta stays yours to bear. What we set up in your accounts stays yours. We remove our access unless you ask us to continue on a paid plan by a new written agreement.
        </P>
        <P>
          (h) No promise of results. We do not guarantee that you will get 10 booked quote visits, any number of visits, any jobs or any revenue. The Founding Offer only sets when our fee starts. Clause 4 and the Disclaimer apply.
        </P>
        <P>
          (i) The case-study video. We will ask you for an honest video about working with us. It is your choice, and saying no does not affect the offer. We record and publish one only with your written consent. You say what you think in your own words, and we do not script results. If we publish it, it says that GrowVera did the work free while it proved the offer. You can withdraw your consent before we publish. After publication you can ask us to take it down. We remove it from our website and our own channels within 14 days. We cannot recall copies others have made.
        </P>
        <P>
          (j) Your accounts. We work through user or partner access you give us to your Meta Business account, ad account, Facebook page, Instagram account, calendar and booking tool. They stay yours. You can remove our access at any time. If you remove it during the 60 days, the work stops and (c) applies. Bookings and homeowner details stay in your systems.
        </P>
        <P>
          (k) Leads. Leads and bookings from your ads are yours. We never buy, sell or share them.
        </P>
        <P>
          (l) Your rights. Nothing in this clause limits your rights under the Australian Consumer Law (clause 12).
        </P>
      </LegalSection>
    </LegalDocument>
  );
}
