import Link from "next/link";
import { pageMetadata } from "@/lib/site";
import { LegalDocument, LegalSection, P, Ul } from "@/components/LegalDocument";

export const metadata = pageMetadata({
  path: "/privacy",
  title: "Privacy Policy",
  description: "How GrowVera collects, uses and discloses personal information under the Privacy Act 1988 (Cth).",
});

export default function PrivacyPage() {
  return (
    <LegalDocument
      title="Privacy Policy"
      lede="This policy explains how GrowVera handles personal information. It is written for the Privacy Act 1988 (Cth) and the Australian Privacy Principles (APPs). It describes what this website and its delivery code actually do."
    >
      <LegalSection title="1. Who we are">
        <P>
          GrowVera (ABN 50 329 139 726) (&quot;GrowVera&quot;, &quot;we&quot;, &quot;us&quot;) provides answer engine optimisation and AI visibility services to Australian businesses. The site footer describes GrowVera as a trading name. The only location stated in the site code is Sydney, New South Wales, Australia.
        </P>
        <P>
          [TO CONFIRM] the legal name recorded for ABN 50 329 139 726 on the Australian Business Register. [TO CONFIRM] a street or postal address for notices. This draft does not add a name or address that is not already in the site code.
        </P>
        <P>
          Privacy requests: <a href="mailto:admin@growvera.com.au">admin@growvera.com.au</a>. The public website, footer and client-email defaults also publish <a href="mailto:help@growvera.com.au">help@growvera.com.au</a>. The mail sender in code defaults to admin@growvera.com.au. [TO CONFIRM] that both inboxes are monitored, and which one is the sole privacy contact.
        </P>
      </LegalSection>

      <LegalSection title="2. The Privacy Act and this policy">
        <P>
          GrowVera is bound by the APPs in the Privacy Act 1988 (Cth) if the Act applies to it. [TO CONFIRM] annual turnover and any small-business exemption. This draft is written as if the APPs apply, which is the safer basis for launch. If an exemption applies, we still intend to handle personal information in the way this policy describes.
        </P>
        <P>
          The policy covers personal information collected through growvera.com.au and www.growvera.com.au, the free AI Visibility Check, paid audits and Fix Sprints, related emails, and the records those services create.
        </P>
      </LegalSection>

      <LegalSection title="3. What we collect">
        <P>We collect personal information only where we need it for the purposes below.</P>
        <P>(a) Free AI Visibility Check. The public form asks for business name, trade, suburb and email. Website is optional. The form does not ask for your personal name or phone. The intake API will accept a name and phone if some other client sends them.</P>
        <P>(b) Paid audit or Fix Sprint. Stripe Checkout collects the payment. We receive the name, email and phone Stripe returns, the amount paid, a Stripe customer id and a payment intent id. Checkout can also collect a billing address (&quot;auto&quot; in the session). We do not receive or store the card number, CVC or full card details.</P>
        <P>(c) Business details used to run a check. Trade, suburb, business name, website and, if we have it, a public phone number. We use these to build customer-style questions, read the public website, and look up a public Google Business Profile.</P>
        <P>(d) Prospects. We may collect publicly available business details (business name, address, phone, website and a published email) from Google Places listings, business websites and similar public sources, to contact a business about its AI visibility.</P>
        <P>(e) Records we create. AI answers about the trade and suburb, whether the business was named, scores, a report, email subject and body, and notes on the lead. A Fix Sprint also stores task titles drawn from the audit.</P>
        <P>(f) A call booking, if one is made through Cal.com. The webhook can receive the attendee&apos;s name, email and booking time. The current public pages do not show a booking form. [TO CONFIRM] whether Cal.com is still used.</P>
        <P>(g) Technical data. The site code does not run a web analytics product. The host (Vercel) can still log a request, which may include IP address, user agent, the page URL and a limited referrer. See clause 10.</P>
        <P>We do not ask for sensitive information as defined in the Privacy Act (such as health, racial or ethnic origin, or political opinion). Please do not send it. If you do, contact us and we will delete it unless the law requires us to keep it.</P>
      </LegalSection>

      <LegalSection title="4. How we collect it">
        <Ul>
          <li>Directly from you, on the free-check form, at Stripe Checkout, or by email.</li>
          <li>From public sources, for prospecting and for the audit (your public website and Google Business Profile).</li>
          <li>From AI assistants, as their answers to questions built from trade and suburb.</li>
          <li>From Stripe, as payment status and the contact details above.</li>
          <li>From Cal.com, if a booking webhook is sent.</li>
          <li>From hosting logs, as in clause 10.</li>
        </Ul>
        <P>We do not buy personal information from data brokers or list sellers.</P>
        <P>
          APP 5 requires us to notify you when we collect personal information. The free-check form does not yet show a collection notice or a link to this policy. [TO CONFIRM] that notice must be added before launch. This draft does not pretend the notice is already on the form.
        </P>
      </LegalSection>

      <LegalSection title="5. Why we collect, hold, use and disclose it">
        <P>We use personal information to:</P>
        <Ul>
          <li>run the free check or the paid audit and email you the report;</li>
          <li>take payment, keep a tax record, and refund you through Stripe when a refund is due;</li>
          <li>deliver a Fix Sprint you have paid for, including the day-60 re-measure described in the <Link href="/terms">Terms of Service</Link>;</li>
          <li>reply to you, and send service messages about a check or engagement you asked for;</li>
          <li>contact a business at a published business email about its AI visibility, as in clause 9;</li>
          <li>keep a suppression list so we stop emailing an address that has opted out;</li>
          <li>log agent and system actions that touch a client record;</li>
          <li>meet legal duties, including tax and the Notifiable Data Breaches scheme.</li>
        </Ul>
        <P>We do not sell, rent or trade personal information.</P>
        <P>
          A Fix Sprint offer includes a review-generation campaign for the client&apos;s customers. The repository has no page or API that stores a list of those customers or emails them. [TO CONFIRM] how any customer names and contact details a client later sends us would be collected, which system would hold them, and when they would be deleted. Until that is decided, we will use such details only to contact genuine customers for reviews on the client&apos;s instructions, and we will not describe a deletion timetable that the code does not perform.
        </P>
      </LegalSection>

      <LegalSection title="6. AI tools, and what we send them">
        <P>
          Checks and audits are run by software, supervised by GrowVera&apos;s founder. The questions put to answer engines are written from the trade and suburb (for example, &quot;Who is the best plumber in Cronulla?&quot;). Those questions do not include your email, your phone, or your personal name. They also do not include your business name. Your business name is compared locally with the answer so we can see whether you were named.
        </P>
        <P>Where the relevant key and model id are configured, those questions are sent to:</P>
        <Ul>
          <li>OpenAI (ChatGPT), api.openai.com, with live web search;</li>
          <li>xAI (Grok), api.x.ai, with live web search;</li>
          <li>Perplexity, api.perplexity.ai;</li>
          <li>Google Gemini, generativelanguage.googleapis.com, with Google Search grounding.</li>
        </Ul>
        <P>
          The free check uses up to three of those engines, preferring ChatGPT, Grok and Perplexity. The full audit uses each engine that is configured, and asks each question more than once. A report should be read as covering the engines that actually answered.
        </P>
        <P>
          The text of those answers is then sent to a language model to extract the business names mentioned. The default path is OpenRouter (openrouter.ai). The default extraction model in code is deepseek/deepseek-chat. If OpenRouter is not configured, or USE_FRONTIER is set, the same step can go to Anthropic. Model ids can be overridden with environment variables. [TO CONFIRM] the model ids set in production. If the defaults are in use, answer text can be processed by DeepSeek via OpenRouter, which may mean processing in China, as well as by OpenRouter in the United States.
        </P>
        <P>
          Separate website-build tooling in the repository defaults to other OpenRouter models (including z-ai/glm-4.6 and a Qwen vision model). That tooling is not the public check form. [TO CONFIRM] whether it is used on a client&apos;s content, and which models production uses.
        </P>
        <P>
          We also send the business name and suburb to Google Places (places.googleapis.com) to read a public profile, and we fetch the public website URL you gave us. Google Places may return a public phone number and website, which we can store on the audit.
        </P>
        <P>
          AI answers are not private. Providers may retain prompts under their own terms. [TO CONFIRM] each provider&apos;s retention and whether GrowVera has opted out of training use. We do not send card numbers to any AI provider.
        </P>
      </LegalSection>

      <LegalSection title="7. Other recipients">
        <P>We disclose personal information to service providers who process it for us:</P>
        <Ul>
          <li>Airtable (api.airtable.com), which holds the lead and client record, the suppression list, the email log, the agent log and Fix Sprint tasks. The lead record can include name, email, phone, business, suburb, website, payment ids and the audit.</li>
          <li>Zoho, via SMTP. The default host in code is smtp.zoho.com.au. The default From address is admin@growvera.com.au. Client and founder emails, including report emails, go through this path.</li>
          <li>Stripe, for checkout, refunds and, if a subscription event arrives, subscription status. See clause 11.</li>
          <li>Vercel, which hosts the website.</li>
          <li>GitHub, including GitHub Actions. Starting a check sends GitHub a lead id. The delivery job then reads the lead from Airtable on GitHub&apos;s runners, so the runner processes the contact details and the audit, and its logs can contain them.</li>
          <li>Supabase, only if a Stripe subscription event is stored. The code writes a Stripe subscription id, customer id, email, tier and status. Current public offers are one-off, not subscriptions. [TO CONFIRM] whether any row exists and which Supabase region the project uses. The region is not set in this repository.</li>
          <li>Cal.com, to the extent a person books a call there. We receive the webhook. We do not push form data to Cal.com in this code. [TO CONFIRM] active use.</li>
        </Ul>
        <P>
          We may also disclose personal information where the law requires it, or to a buyer of the business under a confidentiality duty. [TO CONFIRM] there is no current sale process.
        </P>
        <P>
          Operating notes mention other tools (including X, and optional research tools) that this website code does not call. [TO CONFIRM] whether any of those tools receive personal information in production. They are not listed as recipients until that is confirmed.
        </P>
      </LegalSection>

      <LegalSection title="8. Overseas disclosure">
        <P>
          APP 8 deals with disclosure to an overseas recipient. Several providers above are based in the United States, and the default extraction model can involve processing outside Australia, including in China if DeepSeek is used. Zoho is contacted at an .com.au SMTP host. [TO CONFIRM] whether the Zoho mailbox itself is hosted in Australia and whether message content is accessed from outside Australia.
        </P>
        <P>On the code as written, overseas recipients are likely to include:</P>
        <Ul>
          <li>United States: OpenAI, xAI, Perplexity, Google (Gemini and Places), OpenRouter, Anthropic if used, Airtable, Stripe, Vercel, GitHub, and Cal.com if used.</li>
          <li>China, or another country chosen by the configured model: DeepSeek via OpenRouter, if the default extraction model is unchanged. Other default build models in the repository (GLM, Qwen) are also associated with providers outside Australia. [TO CONFIRM] production model ids before this list is treated as final.</li>
          <li>Australia: Zoho&apos;s configured SMTP host. [TO CONFIRM] residency, as above.</li>
          <li>Supabase: [TO CONFIRM] region. No country is fixed in code.</li>
        </Ul>
        <P>
          We do not claim that each of these recipients is bound by a law substantially similar to the APPs. That has not been assessed. If APP 8.1 applies, GrowVera remains accountable for an eligible overseas disclosure unless an exception applies. [TO CONFIRM] whether launch will rely on remaining accountable, or on an APP 8.2 exception such as informed consent given before we send details overseas. The free-check form does not yet ask for that consent.
        </P>
      </LegalSection>

      <LegalSection title="9. Direct marketing and the Spam Act">
        <P>
          We may email a published business address about that business&apos;s AI visibility. Marketing mail sent through the shared mail function adds a footer with GrowVera, Sydney, Australia, ABN 50 329 139 726, and the words that a person can reply STOP to be removed. The send path refuses an address that is already on the suppression list, limits how often we email one address, and logs the send.
        </P>
        <P>
          Replying STOP does not, by itself, update the suppression list. Nothing in this repository reads an inbound reply and opts the address out automatically. A person still has to be added to that list. Operating notes say that should happen in the same hour. [TO CONFIRM] that this is actually done, and from which inbox.
        </P>
        <P>
          The free-check result and other service emails are sent as transactional mail. The code does not add the STOP footer to them. The free-check email also offers the paid audit. [TO CONFIRM] with a lawyer whether that email is a commercial electronic message under the Spam Act 2003 (Cth) and needs the identification and unsubscribe footer before launch.
        </P>
        <P>You can opt out at any time by emailing admin@growvera.com.au or help@growvera.com.au and asking us to stop. We do not use personal information for an unrelated marketing list.</P>
      </LegalSection>

      <LegalSection title="10. Cookies, analytics and logs">
        <P>What the website code does:</P>
        <Ul>
          <li>It does not load Google Analytics, a Meta pixel, Plausible, PostHog, or another analytics script.</li>
          <li>It does not set an advertising cookie or a public analytics cookie.</li>
          <li>It does not use local storage or session storage.</li>
          <li>It sets one cookie, named gv_admin. That cookie is httpOnly, Secure, SameSite=Lax, limited to about 30 days, and is set only after a successful sign-in to the private admin area. It is an access cookie for that area. It is not used to track visitors. Ordinary visitors are not given it.</li>
        </Ul>
        <P>
          When you pay, your browser goes to Stripe Checkout on Stripe&apos;s domain. Stripe sets its own cookies and processes the card there. GrowVera does not store the card.
        </P>
        <P>
          Vercel, as host, may keep request logs (IP address, user agent, URL, and similar) to run and protect the site. [TO CONFIRM] whether Vercel Web Analytics, Speed Insights or a log drain is turned on in the Vercel project. None of those are installed in this repository. [TO CONFIRM] how long Vercel keeps logs. The previous draft said page-visit data was deleted after 30 days. That rule is not in the code, and this draft does not repeat it as a fact.
        </P>
        <P>You can block cookies in your browser. The public check form does not need the admin cookie.</P>
      </LegalSection>

      <LegalSection title="11. Payments">
        <P>
          Audits and Fix Sprints are charged in Australian dollars (AUD) through Stripe Checkout, paid in full at the time of purchase. Stripe charges in AUD. GST is not included: the offer configuration states that GrowVera is not registered for GST and that prices are GST-free, so no GST is added. A promotion code can reduce the AUD charge, including to zero. GrowVera does not store card data. Stripe does. We store the Stripe customer id, the payment intent id, the amount paid in AUD and the offer, in Airtable, together with the contact details in clause 3.
        </P>
        <P>Stripe receipts are the payment record the code creates. [TO CONFIRM] whether any other tax invoice is issued.</P>
        <P>Refunds go back through Stripe to the original payment method, in AUD, for the amount actually paid. GST is not added to a refund. See the Terms of Service. The success page shows a &quot;Manage billing&quot; control, but the portal route accepts only an admin session. It is not a customer self-service cancellation tool.</P>
      </LegalSection>

      <LegalSection title="12. Security">
        <P>
          We take reasonable steps to protect personal information from misuse, interference, loss, and unauthorised access, modification or disclosure. In this codebase those steps include HTTPS, security headers, server-side API keys (the Google Places key is not sent to the browser), a signed httpOnly admin cookie, and Stripe webhook signature checks. Provider credentials are environment secrets, not source code.
        </P>
        <P>
          Access to client records is for GrowVera&apos;s founder and for the software that delivers the service under the founder&apos;s supervision. [TO CONFIRM] the contractual security terms with Airtable, Vercel, GitHub, Stripe, Zoho and each AI provider. No method of transmission or storage is completely secure. If you believe we have lost control of your information, email admin@growvera.com.au.
        </P>
      </LegalSection>

      <LegalSection title="13. How long we keep it">
        <P>
          APP 11 requires us to destroy or de-identify personal information we no longer need, unless the law says we must keep it. This repository does not contain a job that deletes leads, audits or email logs on a timer. The previous draft stated fixed periods (24 months for prospects, 7 years for client records, 12 months for a client&apos;s customer list, 30 days for analytics). Those periods are not implemented. This draft does not promise them.
        </P>
        <P>
          Until a schedule is confirmed, we hold a record while we need it to deliver the service you asked for, to honour a refund or guarantee, to honour an opt-out, and to meet tax and legal duties, and we will delete or correct it when you ask if we are allowed to. [TO CONFIRM] the retention schedule with an accountant and a lawyer, including how long full AI-answer text and the Messages email log are kept. Tax records are often kept for five years. [TO CONFIRM] the period that applies to GrowVera.
        </P>
      </LegalSection>

      <LegalSection title="14. Access and correction">
        <P>
          You can ask for access to the personal information we hold about you, and ask us to correct it if it is inaccurate, out of date, incomplete, irrelevant or misleading (APPs 12 and 13). Email admin@growvera.com.au. We may need to confirm you are the person the record is about before we act.
        </P>
        <P>
          We aim to respond to an access or correction request within 30 days. If we refuse access or correction, we will tell you why, where the Privacy Act allows that, and how to complain. If we refuse a correction you asked for, you can ask us to attach a statement that you say the information is inaccurate.
        </P>
        <P>
          We will delete information you ask us to delete when we are not required to keep it and we do not still need it to deliver a service you have paid for or to process a refund. Some payment and tax records have to be kept. [TO CONFIRM] any extra legal holds.
        </P>
      </LegalSection>

      <LegalSection title="15. Complaints">
        <P>
          If you think we have breached the APPs or the Privacy Act, email admin@growvera.com.au with &quot;Privacy complaint&quot; in the subject. Tell us what happened and how to reach you. We will acknowledge the complaint and aim to respond with the outcome within 30 days.
        </P>
        <P>
          If you are not satisfied with our response, or if we do not respond, you can complain to the Office of the Australian Information Commissioner (OAIC):
        </P>
        <Ul>
          <li>Website: oaic.gov.au</li>
          <li>Phone: 1300 363 992</li>
          <li>Post: GPO Box 5218, Sydney NSW 2001</li>
        </Ul>
        <P>Those are the OAIC&apos;s published contact details, not a GrowVera address.</P>
      </LegalSection>

      <LegalSection title="16. Notifiable data breaches">
        <P>
          If there is an eligible data breach under Part IIIC of the Privacy Act, we will notify the OAIC and affected people as the Act requires. [TO CONFIRM] a written data-breach response plan. The code does not contain one.
        </P>
      </LegalSection>

      <LegalSection title="17. Changes">
        <P>
          We will post any update on this page and change the &quot;Last updated&quot; date. If a change is material and you are an active client, we will also email the address we hold for you. The date on this draft is 9 November 2026. Using the site after a change does not waive your rights under the Privacy Act.
        </P>
      </LegalSection>

      <LegalSection title="18. Contact">
        <P>GrowVera · ABN 50 329 139 726 · Sydney, New South Wales, Australia</P>
        <P>
          Privacy access, correction and complaints: <a href="mailto:admin@growvera.com.au">admin@growvera.com.au</a>
          <br />
          Address published on the website: <a href="mailto:help@growvera.com.au">help@growvera.com.au</a>
        </P>
        <P>
          See also the <Link href="/terms">Terms of Service</Link> and the <Link href="/disclaimer">Disclaimer</Link>.
        </P>
      </LegalSection>
    </LegalDocument>
  );
}
