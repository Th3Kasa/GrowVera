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
      title="Disclaimer"
      lede="Read this with the Terms of Service and the Privacy Policy. It explains the limits of a check and an audit. It does not take away a right the Australian Consumer Law requires us to give you."
    >
      <LegalSection title="1. What this disclaimer is">
        <P>
          GrowVera (ABN 50 329 139 726), Sydney, New South Wales, Australia, publishes AI visibility checks and offers Top 3 Work, which is paid only once an agreed result is shown. The services are delivered largely by software supervised by GrowVera&apos;s founder. This page is general information about those services. It is not legal, financial, taxation or marketing advice for your business.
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
        <P>
          Top 3 Work is paid only once a dated screenshot shows your business among the first 3 businesses an agreed AI assistant names for an agreed question (clause 3(c) of the <Link href="/terms">Terms</Link>). That sets when you pay. It is not a promise that your business will reach the top 3, or that it will stay there after the screenshot. A screenshot records one answer at one moment.
        </P>
        <P>
          Prices are in Australian dollars (AUD). GrowVera is not registered for GST, and no GST is added. Our services come with guarantees that cannot be excluded under the Australian Consumer Law. If you have a problem with a service, contact us at <a href="mailto:help@growvera.com.au">help@growvera.com.au</a>. See the <Link href="/terms">Terms of Service</Link>.
        </P>
      </LegalSection>

      <LegalSection title="4. Reports are snapshots">
        <P>
          We ask customer-style questions, with web search where the engine supports it, and we store the answers we received. Asking the same question again can produce a different answer. A report is evidence of what was returned at that time, on the engines that were configured and responded. It is not a prediction.
        </P>
        <P>
          The free check is a short run. Neither it nor a Top 3 screenshot is a full picture. No run covers every question a customer might ask. These pages do not promise a delivery time.
        </P>
        <P>
          Names extracted from an answer can be wrong. A model does that extraction, with a simple fallback if no model is configured. You should read the quoted answers, not only the score.
        </P>
      </LegalSection>

      <LegalSection title="5. What the work can and cannot do">
        <P>
          Work on your public information happens only if we agree it in writing, as Top 3 Work or under a written proposal. Doing that work can make public information more consistent. It cannot force an assistant to recommend you, and it is not a promise that a share of answers will change. It is not a promise of a refund if a measurement changes or stays the same.
        </P>
        <P>
          Review generation, if it is agreed, will only contact genuine customers using details you are allowed to share. We will not post fake reviews.
        </P>
      </LegalSection>

      <LegalSection title="6. Your decisions">
        <P>
          You remain responsible for how you spend money, how you describe your business, and whether you act on a report. Examples on the site (such as a plumber in Cronulla) are illustrations, not findings about a real business.
        </P>
      </LegalSection>

      <LegalSection title="7. Consumer rights">
        <P>
          Our services come with guarantees that cannot be excluded under the Australian Consumer Law. If you have a problem with a service, contact us at <a href="mailto:help@growvera.com.au">help@growvera.com.au</a>. Clause 12 of the Terms sets that out. This page does not promise a refund within a set number of days, a refund because you are not happy, or a refund because of how often an assistant names you.
        </P>
      </LegalSection>

      <LegalSection title="8. Contact">
        <P>
          Questions about this disclaimer: <a href="mailto:admin@growvera.com.au">admin@growvera.com.au</a>. The website also publishes <a href="mailto:help@growvera.com.au">help@growvera.com.au</a>.
        </P>
      </LegalSection>
    </LegalDocument>
  );
}
