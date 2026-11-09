import Link from "next/link";
import { pageMetadata } from "@/lib/site";
import { LegalDocument, LegalSection, P, Ul } from "@/components/LegalDocument";
import { SPRINT_GUARANTEE, getOffer } from "@/lib/tiers";

export const metadata = pageMetadata({
  path: "/disclaimer",
  title: "Disclaimer",
  description: "GrowVera does not guarantee Google rankings or AI-answer placement. Reports are dated snapshots.",
});

export default function DisclaimerPage() {
  const mini = getOffer("mini")!;
  const audit = getOffer("audit")!;
  const sprint = getOffer("sprint")!;

  return (
    <LegalDocument
      title="Disclaimer"
      lede="Read this with the Terms of Service and the Privacy Policy. It explains the limits of a check, an audit and a Fix Sprint. It does not take away a right the Australian Consumer Law requires us to give you."
    >
      <LegalSection title="1. What this disclaimer is">
        <P>
          GrowVera (ABN 50 329 139 726), Sydney, New South Wales, Australia, publishes AI visibility checks and, where you buy them, a full audit and a Fix Sprint. The services are delivered largely by software supervised by GrowVera&apos;s founder. This page is general information about those services. It is not legal, financial, taxation or marketing advice for your business. [TO CONFIRM] the legal name for the ABN, which is not in the site code.
        </P>
      </LegalSection>

      <LegalSection title="2. No guaranteed Google ranking">
        <P>
          There is no guarantee of a Google ranking, a position in organic search, a Google Map pack placement, or a result in Google&apos;s own AI features. A check may look at a public Google Business Profile and at whether your website can be fetched. That is a snapshot of public signals. It is not a ranking promise and it is not a search-engine optimisation guarantee.
        </P>
      </LegalSection>

      <LegalSection title="3. No guaranteed AI-answer placement">
        <P>
          There is no guarantee that ChatGPT, Grok, Perplexity, Gemini, Google, or any other assistant will name, recommend or prefer your business. Those products are run by other companies. They change their models, their browsing and their answers without notice. We do not control them.
        </P>
        <P>
          The only placement-related promise configured on the site is the Fix Sprint refund promise. The offer states: &quot;{SPRINT_GUARANTEE.text}&quot; If the measured share of answers on the frozen questions does not meet that test by about day {SPRINT_GUARANTEE.days}, the remedy is a refund, in Australian dollars (AUD), of the amount you paid for the sprint, as set out in the <Link href="/terms">Terms of Service</Link>. GST is not included in the price and is not added to the refund. A refund promise is not a promise that an assistant will name you, and it is not a promise about Google.
        </P>
        <P>
          The paid audit has a separate satisfaction refund. The offer states: &quot;{audit.guarantee}&quot; That is a refund, in AUD, of the audit fee you paid. GST is not included. It is not a promise about rankings or about being named.
        </P>
      </LegalSection>

      <LegalSection title="4. Reports are snapshots">
        <P>
          We ask customer-style questions, with web search where the engine supports it, and we store the answers we received. Asking the same question again can produce a different answer. A report is evidence of what was returned at that time, on the engines that were configured and responded. It is not a prediction.
        </P>
        <P>
          The free check is a short run (the offer says {mini.turnaround.toLowerCase()}). The full audit is a longer run ({audit.turnaround.toLowerCase()}) and asks questions more than once. Neither run is every question a customer might ask.
        </P>
        <P>
          Names extracted from an answer can be wrong. A model does that extraction, with a simple fallback if no model is configured. You should read the quoted answers, not only the score.
        </P>
      </LegalSection>

      <LegalSection title="5. What the work can and cannot do">
        <P>
          A Fix Sprint, if you buy one, is the work listed on the offer: content and FAQs, structured data, crawler access, directory listings, review generation, Google Business Profile guidance, progress notes and a re-measure. {sprint?.desc} Doing that work can make it more likely that an assistant finds consistent public information. It cannot force an assistant to recommend you.
        </P>
        <P>
          Review generation, if it goes ahead, will only contact genuine customers using details you are allowed to share. We will not post fake reviews. [TO CONFIRM] the process, because the site code does not yet send those requests.
        </P>
      </LegalSection>

      <LegalSection title="6. Copy on the site that is easy to over-read">
        <P>
          The following sentences are already on the site or in the offer configuration. They are broader than clauses 2 and 3. This disclaimer does not adopt them as guarantees. [TO CONFIRM] with the owner, and align them before launch. They have not been rewritten in this draft.
        </P>
        <Ul>
          <li>The footer says we &quot;get you recommended&quot;.</li>
          <li>The homepage FAQ says answer engine optimisation &quot;gets those assistants to name your business&quot;.</li>
          <li>The Fix Sprint outcome line says we will &quot;prove it worked&quot;.</li>
          <li>The audit delivery email offers a refund if you reply, and does not repeat the 30-day limit that appears on the offer.</li>
          <li>The payment-success page speaks about walking through setup and approving work before it goes live. The current audit does not use that step. The sprint welcome email asks for website access by reply.</li>
        </Ul>
      </LegalSection>

      <LegalSection title="7. Your decisions">
        <P>
          You remain responsible for how you spend money, how you describe your business, and whether you act on a report. Examples on the site (such as a plumber in Cronulla) are illustrations, not findings about a real business.
        </P>
      </LegalSection>

      <LegalSection title="8. Consumer rights">
        <P>
          Where the Australian Consumer Law applies, consumer guarantees are not excluded by this disclaimer. If we fail to provide a service with due care and skill, or fail another guarantee that applies, you have the remedies the law gives you, as well as any contractual refund in the Terms. Clause 12 of the Terms sets that out.
        </P>
      </LegalSection>

      <LegalSection title="9. Contact">
        <P>
          Questions about this disclaimer: <a href="mailto:admin@growvera.com.au">admin@growvera.com.au</a>. The website also publishes <a href="mailto:help@growvera.com.au">help@growvera.com.au</a>.
        </P>
      </LegalSection>
    </LegalDocument>
  );
}
