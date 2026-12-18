import Link from "next/link";
import { publicEngines } from "@/lib/answerEngines";
import { pageMetadata } from "@/lib/site";
import { LegalDocument, LegalSection, P } from "@/components/LegalDocument";

export const metadata = pageMetadata({
  path: "/disclaimer",
  title: "Disclaimer",
  description: "GrowVera does not guarantee Google rankings or AI-answer placement. Reports are dated snapshots.",
});

export default function DisclaimerPage() {
  const named = publicEngines();
  const assistants = named.length ? `${named.join(", ")}, Google, or any other assistant` : "Google or any AI assistant";
  return (
    <LegalDocument
      page="disclaimer"
      summary={[
        { text: "This page is general information, not legal, financial or marketing advice for your business.", clause: "1" },
        { text: "There is no guarantee of a Google ranking or Map pack placement.", clause: "2" },
        { text: "There is no guarantee that an AI assistant will name or recommend your business.", clause: "3" },
        { text: "A report is a dated snapshot. Asking the same question again can give a different answer.", clause: "4" },
        { text: "You remain responsible for your own business decisions and marketing claims.", clause: "6" },
        { text: "Your consumer rights under the Australian Consumer Law are not taken away.", clause: "7" },
      ]}
      title="Disclaimer"
      lede="Read this with the Terms of Service and the Privacy Policy. It explains the limits of the free Scorecard and paid work. It does not take away a right the Australian Consumer Law requires us to give you."
    >
      <LegalSection title="1. What this disclaimer is">
        <P>
          GrowVera (ABN 50 329 139 726), Sydney, New South Wales, Australia, publishes the free Enquiry &amp; Visibility Scorecard and, where you buy a paid plan, the work set out in its written scope. The services are delivered largely by software supervised by GrowVera&apos;s founder. This page is general information about those services. It is not legal, financial, taxation or marketing advice for your business.
        </P>
      </LegalSection>

      <LegalSection title="2. No guaranteed Google ranking">
        <P>
          There is no guarantee of a Google ranking, a position in organic search, a Google Map pack placement, or a result in Google&apos;s own AI features. A check may look at a public Google Business Profile and at whether your website can be fetched. That is a snapshot of public signals. It is not a ranking promise and it is not a search-engine optimisation promise.
        </P>
      </LegalSection>

      <LegalSection title="3. No guaranteed AI-answer placement">
        <P>
          There is no guarantee that {assistants} will name, cite, recommend or prefer your business. Those products are run by other companies. They change their models, their browsing and their answers without notice. We do not control them. These pages do not promise that a share of AI answers will rise or reach any percentage.
        </P>
      </LegalSection>

      <LegalSection title="4. Reports are snapshots">
        <P>
          We ask questions a homeowner would ask, with web search where the engine supports it, and we store the answers we received. Asking the same question again can produce a different answer. A report is evidence of what was returned at that time, on the engines that were configured and responded. It is not a prediction.
        </P>
        <P>
          The free Scorecard is a short run, and the monthly plans include a monthly search and AI visibility check. Neither covers every question a customer might ask. These pages do not promise a delivery time.
        </P>
        <P>
          Names extracted from an answer can be wrong. A model does that extraction, with a simple fallback if no model is configured. You should read the quoted answers, not only the score.
        </P>
      </LegalSection>

      <LegalSection title="5. What the work can and cannot do">
        <P>
          Work on your public information happens only if we agree it in a written scope or proposal. Doing that work can make public information more consistent. It cannot force an assistant to recommend you, and it is not a promise that a share of answers will change. A measurement changing or staying the same does not, by itself, give a right to a refund.
        </P>
        <P>
          Review requests, if they are agreed, go only to genuine customers (clause 7 of the Terms), from your own systems (clause 10 of the Terms). We will not post fake reviews.
        </P>
        <P>
          The Founding Offer (Terms clause 20) sets when our fee starts. It is not a promise of any number of quote visits, jobs or revenue.
        </P>
      </LegalSection>

      <LegalSection title="6. Your decisions">
        <P>
          You remain responsible for how you spend money, how you describe your business, and whether you act on a report. Examples on the site (such as a solar installer in Penrith) are illustrations, not findings about a real business. If a case-study video is published, it says that the work was free while we proved the offer.
        </P>
      </LegalSection>

      <LegalSection title="7. Consumer rights">
        <P>
          Prices are in Australian dollars (AUD). GrowVera is not registered for GST, so no GST is included in or added to its prices. Our services come with guarantees that cannot be excluded under the Australian Consumer Law. If a service fails one of those consumer guarantees, you keep your right to a remedy, including a refund where the Australian Consumer Law provides one. Nothing on this page changes that right.
        </P>
        <P>
          If you have a problem with a service, contact us at <a href="mailto:help@growvera.com.au">help@growvera.com.au</a>. Clause 12 of the <Link href="/terms">Terms of Service</Link> sets out those consumer rights, clause 6 sets out the refunds and cancellation terms for paid plans, and clause 6(b) says how to raise a problem. Apart from those, this page does not promise a refund within a set number of days, a refund because you are not happy, or a refund because of how often an assistant names you.
        </P>
      </LegalSection>

      <LegalSection title="8. Contact">
        <P>
          Questions about this disclaimer: <a href="mailto:help@growvera.com.au">help@growvera.com.au</a>.
        </P>
      </LegalSection>
    </LegalDocument>
  );
}
