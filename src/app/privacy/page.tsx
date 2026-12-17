import Link from "next/link";
import { pageMetadata, SITE } from "@/lib/site";
import { LegalDocument, LegalSection, P, Ul } from "@/components/LegalDocument";

export const metadata = pageMetadata({
  path: "/privacy",
  title: "Privacy Policy",
  description: "How GrowVera collects, uses and discloses personal information under the Privacy Act 1988 (Cth).",
});

/**
 * Plain-English policy. Rewritten 12 Dec 2026 (WS3) for the 2027 launch stack: Cloudflare
 * Workers + D1, Instantly and InboxKit/Google Workspace for first-contact email, Zoho for
 * growvera.com.au mail, OpenRouter (Scorecard and reports), Claude (first-contact drafts and
 * checks), Google models (wording only, no personal or business details), Places, ABN Lookup.
 * Provider list from WS4 (12 Dec 2026, branch claude/ws4-outbound).
 * Not legal advice; it goes to the lawyer with docs/legal/2027-01-legal-check.md.
 * It describes the consent-v3 form (src/lib/consent.ts): sending asks for the Scorecard;
 * the marketing box is optional and unticked. Keep it in step with the form,
 * src/lib/qualify.ts (the quick questions) and src/lib/attribution.ts (browser storage).
 * pipeline/leadgen/send.ts checks the live page for "If we contact your business first"
 * and "our software finds it on your own website": keep both phrases exactly.
 */
export default function PrivacyPage() {
  return (
    <LegalDocument
      page="privacy"
      summary={[
        { text: "We collect what you give us in the Scorecard form, plus the details listed in the policy.", clause: "2" },
        { text: "Marketing email from the form is opt-in, and every marketing email has an unsubscribe link.", clause: "4" },
        { text: "If we contact your business first, we use an address shown on your own website and say where we found it.", clause: "4" },
        { text: "The site uses two analytics tools, one of which sets cookies, and no advertising tools.", clause: "6" },
        { text: "We keep records only for the periods listed, then delete or de-identify them.", clause: "7" },
        { text: "You can ask to see, correct or delete your information, except records the law requires us to keep, and you can complain to the OAIC.", clause: "8" },
      ]}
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
        <P>We collect only what we need to run the Scorecard, deliver paid work, contact businesses as section 4 describes, and stay in touch when you ask us to.</P>
        <Ul>
          <li>
            <strong>When you send the free Scorecard form:</strong> your trade, business name, suburb, name and email, and whether you ticked the marketing box, with the version of the form you saw.
          </li>
          <li>
            <strong>If you answer the optional questions after sending:</strong> your website and mobile number, team size, typical job value, how many new jobs you could take on, where new customers find you, and whether you want a call. You can skip them.
          </li>
          <li>
            {/* Matches RESPONSE_TEST_LABEL in src/lib/qualify.ts (WS2, PR #58). Keep them in step. */}
            <strong>If you ask us to test how fast your business replies:</strong> that you agreed, and when. We then send one enquiry through your own website&apos;s enquiry form, at a random time in the following 7 days, clearly labelled as a GrowVera test. We record when it was sent and when your business replied. Your reply reaches us by email; we record only how long it took and do not copy the reply into our records. We never phone you for this test. We don&apos;t send a test unless you ask for one.
          </li>
          <li>
            <strong>When you visit the site:</strong> the link you arrived from (campaign tags, referring page, first page visited, time, and any reference code in the link). This stays in your browser and reaches us only if you send the form. Our hosts&apos; standard request logs (section 5) may also record the address of a page you visit, including any tags in it.
          </li>
          <li>
            <strong>When we run your Scorecard:</strong> your public website, your public Google Business Profile (including rating, review count and public phone), and the answers AI assistants give to questions about your trade and suburb.
          </li>
          <li>
            <strong>If we contact your business first:</strong> your business name, trade, area and public phone from your Google Business Profile, your ABN details from the public ABN Lookup, the checks we ran on your public website, and the business email address your website shows. Either a person copies it from your website, or our software finds it on your own website: the software reads only your site (your home page and up to three of your contact, enquiry, quote or about pages on the same site), takes only an address published there for contacting the business, and skips your business if any page it reads says you don&apos;t want unsolicited messages, or if anything about the address is unclear. We don&apos;t use addresses from directories, social media or bought lists, and we don&apos;t guess addresses or test whether they work. For each address we keep a record of why we emailed: the address, the page it was on, the date and time we read the page, a short extract of the text around the address, a fingerprint of each page we read (so we can show the page was not changed later), the rule the address met, and the result of the check for a &quot;no unsolicited messages&quot; statement. We also keep the emails we send, any reply, and any opt-out (section 4).
          </li>
          <li>
            <strong>If you book a call:</strong> your name, email, booking time and any reason you give for cancelling. After you send the form, the &quot;Pick a time&quot; link opens Cal.com with your name, email, mobile number (if you gave one) and a short note (business name, trade, suburb and your answers to the optional questions) already filled in. On the booking page, the plan you picked (if any) is added to the booking notes. Nothing reaches Cal.com unless you open a booking link or calendar.
          </li>
          <li>
            <strong>If you buy a paid plan:</strong> your name, email and phone, your business name, trade, suburb and website (sent to Stripe with your order), the optional business name and ABN you enter at checkout, the amount paid, a payment reference and our enquiry reference. Stripe collects your card and billing details; we don&apos;t keep them.
          </li>
          <li>
            <strong>If you take the Founding Offer:</strong> we have the access in Terms clause 20(j). The homeowner enquiries and bookings your ads bring in stay in your Meta account, calendar and booking tool, and we see them only through that access. We keep only a count list (booking date, booking reference and suburb, with no names or contact details) to show you the count. If you agree to the case-study video, we also keep the recording, your name and your business name.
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
        <P>The Founding Offer count list in Terms clause 20(b) holds no names or contact details.</P>
        <P>The form is for people aged 18 or over who are asking on behalf of a business.</P>
      </LegalSection>

      <LegalSection title="3. How we use it">
        <P>We use your information to:</P>
        <Ul>
          <li>check your website, Google reviews and AI answers, and email you the Scorecard you asked for;</li>
          <li>run the reply-speed test, only if you asked for it;</li>
          <li>reply to you, arrange a call if you want one, and deliver paid work you agree to;</li>
          <li>take payment, send renewal reminders, issue refunds and keep tax records;</li>
          <li>send marketing email as section 4 describes;</li>
          <li>email a business at the address its own website shows, about that website (section 4);</li>
          <li>keep a do-not-contact list so we never send marketing email to an address that opted out;</li>
          <li>meet our legal duties.</li>
        </Ul>
        <P>
          <strong>How the AI check works.</strong> We ask AI assistants questions a homeowner would ask, built from your trade and suburb only, for example &quot;Who is the best solar installer in Penrith?&quot;. The questions never include your name, email, phone or business name. We compare the answers with your business name on our side.
        </P>
        <P>
          <strong>Decisions our software makes.</strong> Some choices are made by our software, without a person deciding each one:
        </P>
        <Ul>
          <li>which local businesses to check and contact first, scored from their public listing (trade, area, Google rating, review count and whether they have a website);</li>
          <li>whether an email address found on a business&apos;s website may be used, by the rules in section 2 (if any rule is not met, the business is skipped);</li>
          <li>when first-contact emails and follow-ups are sent. {SITE.founderFirstName} reads and approves the first three first-contact emails before any is sent. After that, the software sends them on its own, within the limits in section 4, and {SITE.founderFirstName} checks a sample of sent emails every week. Any reply, opt-out or bounce stops the emails to that business;</li>
          <li>the score and list of fixes in a Scorecard, from the checks on your website, Google profile and AI answers.</li>
        </Ul>
        <P>
          A language model writes parts of the Scorecard and of our emails. None of these choices decides whether you can buy from us, what you pay or your legal rights: {SITE.founderFirstName} agrees every paid plan and its price with you. If you want to know how software was involved in something we sent you, email us at <a href="mailto:help@growvera.com.au">help@growvera.com.au</a>.
        </P>
        <P>
          <strong>What we don&apos;t do.</strong> We don&apos;t sell, rent or trade personal information. We don&apos;t buy lists. We don&apos;t write or post reviews. We don&apos;t make sales calls.
        </P>
      </LegalSection>

      <LegalSection title="4. Email from us">
        <P>
          <strong>The Scorecard and service emails.</strong> Sending the form asks us to email your Scorecard. We also send emails about work you asked for, including a reminder at least 7 days before each monthly plan renews. These are not marketing.
        </P>
        <P>
          <strong>Marketing email.</strong> If you use our form, we add you to our marketing emails only if you tick the box &quot;Also send me occasional emails about enquiries, quotes and Google reviews&quot;, or later agree to it on a call or in a reply. The box starts unticked, and you get the Scorecard whether or not you tick it.
        </P>
        <P>
          <strong>If we contact your business first.</strong> This is separate from the form&apos;s marketing box. We may send one short email, and at most two follow-ups, to a business email address that your business shows on its own website, about that business&apos;s website. We don&apos;t if your website says you don&apos;t want unsolicited messages. These emails come from separate addresses on domains we use only for this, never from growvera.com.au, and each one names GrowVera and our ABN. Each email says where we found the address and when. We send them on weekdays in business hours, in small numbers, and we stop at the first reply.
        </P>
        <P>Every marketing email names GrowVera and our ABN and has an unsubscribe link. To stop marketing email at any time:</P>
        <Ul>
          <li>press the unsubscribe link and confirm on the page it opens;</li>
          <li>reply STOP; or</li>
          <li>
            email <a href="mailto:help@growvera.com.au">help@growvera.com.au</a> or call <a href={SITE.phoneHref}>{SITE.phone}</a>.
          </li>
        </Ul>
        <P>
          We remove you within 2 business days. We keep your address on a do-not-contact list so it is never emailed marketing again, from any of our addresses. You will still get a Scorecard, receipt or renewal reminder you need.
        </P>
      </LegalSection>

      <LegalSection title="5. Who we share it with">
        <P>We share personal information only with the service providers that help us run GrowVera, and only what each one needs.</P>
        <Ul>
          <li>
            {/* D1 database growvera-crm: location hint "oc" (docs/hosting/d1-plan.md). TODO(hosting): remove Airtable once CRM_BACKEND=d1 is live and the old base is deleted. */}
            <strong>Cloudflare</strong> (United States company, data centres worldwide) hosts the website and stores our records in its database (D1), primarily in its Oceania region: enquiries, form answers, Scorecards, client records, payment references, the do-not-contact list, email logs and, for a business we contact first, its details, email address and the record of where and when we found it. Until we finish moving these records from <strong>Airtable</strong> (United States), Airtable also holds them.
          </li>
          <li>
            {/* Vercel removed 13 Dec 2026 (cutover runbook step 9). Owner decision 13 Dec 2026: lawyer review of this page deferred until 7 monthly clients. */}
            Cloudflare keeps standard request logs such as IP address, browser and page visited. It also runs <strong>Cloudflare Web Analytics</strong>, which counts visits to the site without cookies and without tracking you across other sites. It records the page visited, the page you came from, your browser and device type, your country and how fast the page loaded.
          </li>
          <li>
            {/* Added 14 Dec 2026: src/components/ClarityScript.tsx. Masking set to Strict in the Clarity dashboard. */}
            <strong>Microsoft Clarity</strong> (United States) shows us how visitors use the site, so we can fix pages that confuse people. On our public pages it records clicks, scrolling, mouse movement and the pages viewed, as replays and heatmaps, with your browser and device type, screen size and approximate location. It hides the text you type into forms and the text on the page, so it does not collect your contact details. It does not run on checkout, private report or demo pages, unsubscribe links or staff pages. Microsoft&apos;s privacy statement covers how it handles this data.
          </li>
          <li>
            <strong>Meta</strong> (Facebook and Instagram) runs the ads in your own ad account and collects homeowner enquiries there, under Meta&apos;s own terms and privacy policy. It is your account. We act in it with the access you give us.
          </li>
          <li>
            <strong>Zoho Mail</strong> (Australia) sends and receives our email at growvera.com.au, including the Scorecard, service emails and replies to you. We never use it for first-contact emails.
          </li>
          <li>
            <strong>Instantly</strong> (United States) sends our first-contact emails and follow-ups and collects replies and opt-outs: the business email address, the business name, the email text, any reply and any opt-out.
          </li>
          <li>
            <strong>Google Workspace</strong> (United States), set up for us by <strong>InboxKit</strong>, provides the separate mailboxes those emails come from: the business email address, our messages and any reply.
          </li>
          <li>
            <strong>GitHub</strong> (United States) runs the software that prepares the Scorecard, and handles your enquiry while the check runs. It also runs our software for contacting businesses first, which handles the business&apos;s public details, its email address, the record of where we found it and the emails we send and receive while it runs. We keep those details out of its run logs.
          </li>
          <li>
            <strong>Our own server</strong> (rented from OVH, in Sydney, Australia; stored data and its nightly backups stay there) runs: the software that sends wording requests to outside language models, which never receives personal information; a database of monthly report totals for clients (counts and times only, no customer names or messages); a tool that checks public search positions; and, for clients who connect their Google Business Profile once Google gives us access, a tool that holds that profile&apos;s reviews (reviewer names and review text as Google shows them), our draft replies and posts, and the encrypted sign-in tokens Google issues.
          </li>
          <li>
            <strong>Google Places</strong> (United States) looks up public Google Business Profiles from a business name and area, and finds local businesses in a trade and area. For a business we contact first, we keep only Google&apos;s reference for the listing, not the listing itself.
          </li>
          <li>
            <strong>ABN Lookup</strong> (Australian Business Register, Australia), or a copy of its public data that we download, gives a business&apos;s public ABN details.
          </li>
          <li>
            <strong>AI assistant providers</strong> (United States) answer the homeowner-style questions. They receive your trade and suburb only, never your contact details.
          </li>
          <li>
            <strong>OpenRouter</strong> (United States), and the language model it sends each request to (in the United States or, depending on the model, other countries including China), pick out business names from AI answers and help write the Scorecard, reports and demo pages. The answer text can name local businesses. When we build a demo page or notes about a business, they also receive its public listing details (name, trade, area, address, phone, rating, review count, opening hours, photos and logo link), the checks we ran on its website, the findings of our AI-answer check, including the names of other businesses those answers mention, the link to its private report, the demo link and screenshots of the demo page.
          </li>
          <li>
            <strong>Anthropic</strong> (United States) handles every language-model task that involves a business&apos;s or a person&apos;s details: it drafts and checks our first-contact emails and replies, helps draft Scorecards, and picks which finding about a business&apos;s website to mention. It receives what each task needs, such as the business&apos;s name, its website, what we found on it and your answers to the optional questions. Anthropic&apos;s terms for this service say it does not use this content to train its models.
          </li>
          <li>
            <strong>Google</strong> (United States, data processed in any country where it has facilities) provides language models used only for tasks with no personal or business details, such as general wording variants and internal summaries without names. Our software stops any task that contains a business&apos;s or a person&apos;s details from reaching them.
          </li>
          <li>
            <strong>Cal.com</strong> (United States) books calls: your name, email, booking time and the pre-filled details and plan in section 2, if you book. The booking calendar on our /book page loads from Cal.com when you open that page, so Cal.com also receives your IP address and browser details then.
          </li>
          <li>
            <strong>Stripe</strong> (United States) takes card payments, renewals and refunds: your name, email and phone, your business name, trade, suburb and website, the optional business name and ABN you enter at checkout, billing details and payment, and our enquiry reference (sent with your order).
          </li>
        </Ul>
        <P>We may also disclose information where the law requires it, or to a buyer of the business who agrees to keep it confidential.</P>
        <P>
          <strong>Overseas disclosure.</strong> Most of these providers store or process data outside Australia, mainly in the United States. We choose established providers and send them only what they need. We do not say that each country has privacy laws equivalent to the Australian Privacy Principles. Where APP 8 applies, we remain responsible for how these providers handle your information.
        </P>
      </LegalSection>

      <LegalSection title="6. Cookies and your browser">
        <P>The site uses two analytics tools: Cloudflare Web Analytics, which counts visits without cookies, and Microsoft Clarity, which uses cookies (section 5). It uses no advertising tools. Our emails contain no tracking pixels.</P>
        <Ul>
          <li>
            <strong>How you found us.</strong> On your first visit the site saves the link details from section 2 in your browser for 90 days. Nobody else can read them, and they reach us only if you send the form. You can clear them in your browser settings.
          </li>
          <li>
            <strong>Microsoft Clarity.</strong> Clarity sets first-party cookies (named _clck and _clsk) that recognise a returning browser for up to a year and link the pages of one visit, and it can set Microsoft cookies such as MUID. We do not use Clarity for advertising. You can block or clear these cookies in your browser settings; the site works the same without them.
          </li>
          <li>
            <strong>Admin sign-in.</strong> One cookie is used only for our own staff sign-in. Visitors never get it.
          </li>
          <li>
            <strong>Payments and bookings.</strong> Stripe and Cal.com set their own cookies on their own pages, under their own privacy policies.
          </li>
          <li>
            <strong>Hosting logs and visit counts.</strong> Cloudflare keeps standard request logs to run and protect the site, and counts visits without cookies (section 5).
          </li>
        </Ul>
      </LegalSection>

      <LegalSection title="7. How long we keep it and how we protect it">
        <P>We keep information only as long as we need it, then delete or de-identify it:</P>
        <Ul>
          <li>a Scorecard enquiry that did not lead to paid work: 2 years after our last contact with you;</li>
          <li>client records: while you are a client, then as long as tax law requires (usually 5 years after the last payment);</li>
          <li>for a business we contacted first and that did not become a client: the business details, our emails and any reply, 2 years after our last email; the record of where and when we found the address, 6 years after our last email, because we may have to show why we emailed;</li>
          <li>the do-not-contact list: the email address only, for as long as we send email, so it is never emailed marketing again;</li>
          <li>reply-speed test results: 2 years after the test, or with your client record if you become a client.</li>
        </Ul>
        <P>
          We review our records at least once a year against these periods. Payment and tax records are kept for as long as Australian tax law requires.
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
          Email <a href="mailto:help@growvera.com.au">help@growvera.com.au</a> or call <a href={SITE.phoneHref}>{SITE.phone}</a> to:
        </P>
        <Ul>
          <li>see the personal information we hold about you;</li>
          <li>correct anything that is wrong, out of date or incomplete;</li>
          <li>ask us to delete it.</li>
        </Ul>
        <P>
          This includes businesses we contacted first: you can ask what we hold about you and where we found it, and ask us to delete it.
        </P>
        <P>
          We may need to confirm who you are first. We aim to respond within 30 days. If we can&apos;t do what you ask, for example because tax law requires us to keep a payment record, we will tell you why.
        </P>
        <P>
          When we delete your record, we remove your enquiry, your Scorecard and our emails with you from our systems and our mailboxes, except payment and tax records the law requires us to keep. We keep your email address on the do-not-contact list, so it never gets marketing email again. If we contacted your business first, we keep the record of where and when we found its address for the period in section 7, because we must be able to show why we emailed; we use it for nothing else. Stripe keeps its own payment records under its own obligations.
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
