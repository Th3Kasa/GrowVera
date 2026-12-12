import Link from "next/link";
import { pageMetadata, SITE } from "@/lib/site";
import { LegalDocument, LegalSection, P, Ul } from "@/components/LegalDocument";

export const metadata = pageMetadata({
  path: "/privacy",
  title: "Privacy Policy",
  description: "How GrowVera collects, uses and discloses personal information under the Privacy Act 1988 (Cth).",
});

/**
 * Plain-English policy, owner-approved 10 December 2026 from the draft written for
 * legal review. It describes the consent-v3 form (src/lib/consent.ts): sending asks for
 * the Scorecard; the marketing box is optional and unticked. Keep it in step with
 * the form, src/lib/qualify.ts (the quick questions) and src/lib/attribution.ts (browser storage).
 * The "If we contact your business first" text matches the cold-email rules in
 * docs/growth/law-check.md (owner decision 10 Dec 2026) and pipeline/leadgen.
 */
export default function PrivacyPage() {
  return (
    <LegalDocument
      page="privacy"
      title="Privacy Policy"
      lede="This policy explains what personal information GrowVera collects, why, who we share it with, and what you can ask us to do. We follow the Australian Privacy Principles in the Privacy Act 1988 (Cth)."
    >
      <LegalSection title="1. Who we are">
        <P>
          GrowVera (ABN 50 329 139 726) is based in Sydney, New South Wales. The <Link href="/terms">Terms of Service</Link> name the legal owner of the business. We help Solar &amp; Battery and HVAC installers win more of the enquiries they already get. In this policy, &quot;we&quot; and &quot;us&quot; mean GrowVera.
        </P>
        <P>This policy covers growvera.com.au, the free Scorecard, paid work, our emails, and the records those create.</P>
        <P>
          Contact for privacy questions: <a href="mailto:help@growvera.com.au">help@growvera.com.au</a>
        </P>
      </LegalSection>

      <LegalSection title="2. What we collect">
        <P>We collect only what we need to run the Scorecard, deliver paid work and stay in touch when you ask us to.</P>
        <Ul>
          <li>
            <strong>When you send the free Scorecard form:</strong> your trade, business name, suburb, name and email, and whether you ticked the marketing box, with the version of the form you saw.
          </li>
          <li>
            <strong>If you answer the optional questions after sending:</strong> your website and mobile number, team size, typical job value, how many new jobs you could take on, where new customers find you, and whether you want a call. You can skip them.
          </li>
          <li>
            <strong>When you visit the site:</strong> the link you arrived from (campaign tags, referring page, first page visited, time, and any reference code in the link). This stays in your browser and reaches us only if you send the form. Our hosts&apos; standard request logs (section 5) may also record the address of a page you visit, including any tags in it.
          </li>
          <li>
            <strong>When we run your Scorecard:</strong> your public website, your public Google Business Profile (including rating, review count and public phone), and the answers AI assistants give to questions about your trade and suburb.
          </li>
          <li>
            <strong>If we contact your business first:</strong> your business name and phone and the checks we ran on your public website, and the business email address your website shows. Either a person copies it from your website, or our software finds it on your own website: the software reads only your site (your home page and up to three of your contact, enquiry, quote or about pages on the same site), takes only an address published there for contacting the business, and skips your business if your site says you don&apos;t want unsolicited messages or anything about the address is unclear. We don&apos;t use addresses from directories, social media or bought lists, and we don&apos;t guess addresses or test whether they work. We keep the page, the date and a short extract of the text around the address in our records (Airtable or Cloudflare, section 5) as our record of why we emailed. The emails we send stay in our mailbox (Zoho Mail), and if you opt out, your address goes on our do-not-contact list (section 4).
          </li>
          <li>
            <strong>If you book a call:</strong> your name, email, booking time and any reason you give for cancelling. After you send the form, the &quot;Pick a time&quot; link opens Cal.com with your name, email, mobile number (if you gave one) and a short note (business name, trade, suburb and your answers to the optional questions) already filled in. On the booking page, the plan you picked (if any) is added to the booking notes. Nothing reaches Cal.com unless you open a booking link or calendar.
          </li>
          <li>
            <strong>If you buy a paid plan:</strong> your name, email and phone, your business name, trade, suburb and website (sent to Stripe with your order), the optional business name and ABN you enter at checkout, the amount paid, a payment reference and our enquiry reference. Stripe collects your card and billing details; we don&apos;t keep them.
          </li>
          <li>
            <strong>If you email us:</strong> whatever you include.
          </li>
        </Ul>
        <P>We work out a simple fit grade from your answers, so we can prepare for a call.</P>
        <P>We never receive or store your card number. We do not ask for sensitive information such as health details.</P>
        <P>
          <strong>Your customers&apos; details.</strong> When we work on your follow-up or review requests, we work inside your own systems, such as your CRM or job-management tool, with access you control. We don&apos;t copy your customers&apos; details into our systems, and you can remove our access at any time.
        </P>
        <P>The form is for people aged 18 or over who are asking on behalf of a business.</P>
      </LegalSection>

      <LegalSection title="3. How we use it">
        <P>We use your information to:</P>
        <Ul>
          <li>check your website, Google reviews and AI answers, and email you the Scorecard you asked for;</li>
          <li>reply to you, arrange a call if you want one, and deliver paid work you agree to;</li>
          <li>take payment, issue refunds and keep tax records;</li>
          <li>send marketing email as section 4 describes;</li>
          <li>email a business at the address its own website shows, about that website (section 4);</li>
          <li>keep a do-not-contact list so we never send marketing email to an address that opted out;</li>
          <li>meet our legal duties.</li>
        </Ul>
        <P>
          <strong>How the AI check works.</strong> We ask AI assistants questions a homeowner would ask, built from your trade and suburb only, for example &quot;Who is the best solar installer in Penrith?&quot;. The questions never include your name, email, phone or business name. We compare the answers with your business name on our side.
        </P>
        <P>
          <strong>Decisions our software makes.</strong> Some choices are made by our software, without a person: which local businesses to check and contact first, scored from their public listing (trade, area, Google rating, review count and whether they have a website); the score and list of fixes in a Scorecard, from the checks on your website, Google profile and AI answers; and when a follow-up email is due. A language model writes parts of the Scorecard and of our emails. None of these choices decides whether you can buy from us, what you pay or your legal rights: {SITE.founderFirstName} agrees every paid plan and its price with you. If you want to know how software was involved in something we sent you, email us at <a href="mailto:help@growvera.com.au">help@growvera.com.au</a>.
        </P>
        <P>
          <strong>What we don&apos;t do.</strong> We don&apos;t sell, rent or trade personal information. We don&apos;t buy lists. We don&apos;t write or post reviews.
        </P>
      </LegalSection>

      <LegalSection title="4. Email from us">
        <P>
          <strong>The Scorecard and service emails.</strong> Sending the form asks us to email your Scorecard. We also send emails about work you asked for. These are not marketing.
        </P>
        <P>
          <strong>Marketing email.</strong> If you use our form, we add you to our marketing emails only if you tick the box &quot;Also send me occasional emails about enquiries, quotes and Google reviews&quot;, or later agree to it on a call or in a reply. The box starts unticked, and you get the Scorecard whether or not you tick it.
        </P>
        <P>
          <strong>If we contact your business first.</strong> This is separate from the form&apos;s marketing box. We may send one short email, and at most two follow-ups, to a business email address that your business shows on its own website, about that business&apos;s website. We don&apos;t if your website says, near that address, that you don&apos;t want unsolicited messages there. Each email says where we found the address and when.
        </P>
        <P>Every marketing email names GrowVera and our ABN and has an unsubscribe link. To stop marketing email at any time:</P>
        <Ul>
          <li>press the unsubscribe link and confirm on the page it opens;</li>
          <li>reply STOP; or</li>
          <li>
            email <a href="mailto:help@growvera.com.au">help@growvera.com.au</a>.
          </li>
        </Ul>
        <P>
          We remove you within 2 business days. If you tell us by phone, we record it, and if we hold your email address it goes on the do-not-contact list too. We keep your address on a do-not-contact list so it is never emailed marketing again. You will still get a Scorecard or receipt you ask for.
        </P>
      </LegalSection>

      <LegalSection title="5. Who we share it with">
        <P>We share personal information only with the service providers that help us run GrowVera, and only what each one needs.</P>
        <Ul>
          <li>
            <strong>Airtable</strong> (United States) stores enquiries, client records, the do-not-contact list and email logs: your form details, answers, Scorecard and payment references. For a business we contact first, it also stores the business details, the email address and the record of where and when we found it.
          </li>
          <li>
            <strong>Zoho Mail</strong> (Australia) sends and receives our email, including from the separate address we use to contact businesses first: your email address and our messages to you.
          </li>
          <li>
            <strong>Vercel</strong> and <strong>Cloudflare</strong> (both United States) host the website while we move it from Vercel to Cloudflare, which serves it from data centres worldwide. Either may serve your visit, and both keep standard request logs such as IP address, browser and page visited. Cloudflare also stores enquiries and the do-not-contact list in its database (D1) for our test site, and will store the records listed under Airtable for the live site once we move them there from Airtable.
          </li>
          <li>
            <strong>GitHub</strong> (United States) runs the software that prepares the Scorecard, and handles your enquiry while the check runs. It also runs our software for contacting businesses first, which handles the business&apos;s public details, its email address, the record of where we found it and the emails we send and receive while it runs. We keep those details out of its run logs.
          </li>
          <li>
            <strong>Google Places</strong> (United States) looks up your public Google Business Profile from your business name and suburb.
          </li>
          <li>
            <strong>AI assistant providers</strong> (United States) answer the homeowner-style questions. They receive your trade and suburb only, never your contact details.
          </li>
          <li>
            <strong>OpenRouter (or Anthropic) and the language model used</strong> (the United States and, depending on the model, other countries including China) pick out business names from those answers. The answer text can name local businesses. When we build a demo page, draft notes or an outreach message about a business, they also receive its public listing details (name, category, area, address, phone, rating, review count, opening hours, photos and logo link), the checks we ran on its website, the findings of our AI-answer check, including the names of other businesses those answers mention, the link to its private report, the demo link and screenshots of the demo page.
          </li>
          <li>
            <strong>Cal.com</strong> (United States) books calls: your name, email, booking time and the pre-filled details and plan in section 2, if you open a booking link or calendar.
          </li>
          <li>
            <strong>Stripe</strong> (United States) takes card payments and refunds: your name, email and phone, your business name, trade, suburb and website, the optional business name and ABN you enter at checkout, billing details and payment, and our enquiry reference (sent with your order).
          </li>
        </Ul>
        <P>We may also disclose information where the law requires it, or to a buyer of the business who agrees to keep it confidential.</P>
        <P>
          <strong>Overseas disclosure.</strong> Most of these providers store or process data outside Australia, mainly in the United States. We choose established providers and send them only what they need. We do not say that each country has privacy laws equivalent to the Australian Privacy Principles. Where APP 8 applies, we remain responsible for how these providers handle your information.
        </P>
      </LegalSection>

      <LegalSection title="6. Cookies and your browser">
        <P>The site uses no analytics or advertising tools, and sets no tracking cookies.</P>
        <Ul>
          <li>
            <strong>How you found us.</strong> On your first visit the site saves the link details from section 2 in your browser for 90 days. Nobody else can read them, and they reach us only if you send the form. You can clear them in your browser settings.
          </li>
          <li>
            <strong>Admin sign-in.</strong> One cookie is used only for our own staff sign-in. Visitors never get it.
          </li>
          <li>
            <strong>Payments and bookings.</strong> Stripe and Cal.com set their own cookies on their own pages, under their own privacy policies.
          </li>
          <li>
            <strong>Hosting logs.</strong> Our hosts, Vercel and Cloudflare, keep standard request logs to run and protect the site while we move it from one to the other.
          </li>
        </Ul>
      </LegalSection>

      <LegalSection title="7. How long we keep it and how we protect it">
        <P>
          We keep your information while we need it for the Scorecard, for work you asked for, or to honour an opt-out. We review our records at least once a year and delete or de-identify what we no longer need. Payment and tax records are kept for as long as Australian tax law requires.
        </P>
        <P>
          We protect your information with encrypted connections, private access keys kept off the website, and access limited to GrowVera&apos;s founder and the software that delivers the service. No system is completely secure. If you think your information has been misused, email <a href="mailto:help@growvera.com.au">help@growvera.com.au</a>.
        </P>
        <P>
          If a data breach is likely to cause serious harm, we will notify you and the Office of the Australian Information Commissioner (OAIC) as the Privacy Act requires.
        </P>
      </LegalSection>

      <LegalSection title="8. Your rights">
        <P>
          Email <a href="mailto:help@growvera.com.au">help@growvera.com.au</a> to:
        </P>
        <Ul>
          <li>see the personal information we hold about you;</li>
          <li>correct anything that is wrong, out of date or incomplete;</li>
          <li>ask us to delete it.</li>
        </Ul>
        <P>
          We may need to confirm who you are first. We aim to respond within 30 days. If we can&apos;t do what you ask, for example because tax law requires us to keep a payment record, we will tell you why.
        </P>
        <P>
          When we delete your record, we remove your enquiry, your Scorecard and our emails with you from our systems and our mailbox, except payment and tax records the law requires us to keep. We keep your email address on the do-not-contact list, so it never gets marketing email again. If we contacted your business first, we keep the record of where and when we found its address, because we must be able to show why we emailed; we use it for nothing else. Stripe keeps its own payment records under its own obligations.
        </P>
        <P>
          <strong>Complaints.</strong> Email <a href="mailto:help@growvera.com.au">help@growvera.com.au</a> with &quot;Privacy complaint&quot; in the subject. We will reply within 30 days. If you are not satisfied, you can complain to the OAIC at oaic.gov.au or on 1300 363 992.
        </P>
      </LegalSection>

      <LegalSection title="9. Changes to this policy">
        <P>
          When we change this policy, we update it on this page and change the &quot;Last updated&quot; date. If a change matters to current clients, we email them too.
        </P>
        <P>
          See also the <Link href="/terms">Terms of Service</Link> and the <Link href="/disclaimer">Disclaimer</Link>.
        </P>
        <P>GrowVera · ABN 50 329 139 726 · Sydney, New South Wales</P>
      </LegalSection>
    </LegalDocument>
  );
}
