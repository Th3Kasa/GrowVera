import Link from "next/link";
import { publicEngines, type AnswerEngineLabel } from "@/lib/answerEngines";
import { pageMetadata } from "@/lib/site";
import { LegalDocument, LegalSection, P, Ul } from "@/components/LegalDocument";

export const metadata = pageMetadata({
  path: "/privacy",
  title: "Privacy Policy",
  description: "How GrowVera collects, uses and discloses personal information under the Privacy Act 1988 (Cth).",
});

/** Recipient lines for engines the site may name (PUBLIC_ENGINES). Others are described generically. */
const ENGINE_RECIPIENT: Record<AnswerEngineLabel, { line: string; company: string }> = {
  ChatGPT: { line: "OpenAI (ChatGPT), api.openai.com, with live web search;", company: "OpenAI" },
  Grok: { line: "xAI (Grok), api.x.ai, with live web search;", company: "xAI" },
  Perplexity: { line: "Perplexity, api.perplexity.ai;", company: "Perplexity" },
  Gemini: { line: "Google Gemini, generativelanguage.googleapis.com, with Google Search grounding;", company: "Google (Gemini)" },
};

export default function PrivacyPage() {
  const named = publicEngines();
  const engineCompanies = named.map((engine) => ENGINE_RECIPIENT[engine].company);
  return (
    <LegalDocument
      page="privacy"
      title="Privacy Policy"
      lede="This policy explains how GrowVera handles personal information. It is written for the Privacy Act 1988 (Cth) and the Australian Privacy Principles (APPs). It describes what this website and its delivery code actually do."
    >
      <LegalSection title="1. Who we are">
        <P>
          GrowVera (ABN 50 329 139 726) (&quot;GrowVera&quot;, &quot;we&quot;, &quot;us&quot;) provides answer engine optimisation and AI visibility services to Australian businesses. The site footer describes GrowVera as a trading name. The only location stated in the site code is Sydney, New South Wales, Australia.
        </P>
        <P>
          Privacy requests: <a href="mailto:help@growvera.com.au">help@growvera.com.au</a>. You can also write to <a href="mailto:admin@growvera.com.au">admin@growvera.com.au</a>.
        </P>
      </LegalSection>

      <LegalSection title="2. The Privacy Act and this policy">
        <P>
          Where the Privacy Act 1988 (Cth) applies to GrowVera, the Australian Privacy Principles apply. We handle personal information in the way this policy describes.
        </P>
        <P>
          The policy covers personal information collected through growvera.com.au and www.growvera.com.au, the free Scorecard, paid work, related emails, and the records those services create.
        </P>
      </LegalSection>

      <LegalSection title="3. What we collect">
        <P>We collect personal information only where we need it for the purposes below.</P>
        <P>(a) Free Scorecard. The public form asks for your business name, trade, suburb, your name and email, and optionally a mobile number and website. It also asks a few quick questions about the business (team size, typical job value, how many new jobs a month you could take on, where most new customers find you now, and whether you would like a call). We store those answers and a simple fit grade we work out from them, so the founder can prepare for any call.</P>
        <P>(b) Paid work. Stripe Checkout collects the payment. We receive the name, email and phone Stripe returns, the amount paid, a Stripe customer id and a payment intent id. Checkout can also collect a billing address (&quot;auto&quot; in the session). We do not receive or store the card number, CVC or full card details.</P>
        <P>(c) Business details used to run a check. Trade, suburb, business name, website and, if we have it, a public phone number. We use these to build customer-style questions, read the public website, and look up a public Google Business Profile.</P>
        <P>(d) Earlier prospect records. We previously collected publicly available business details (business name, address, phone, website and a published email) from Google Places listings and business websites. We have stopped collecting prospect details, and we do not email those businesses. The outreach sender is off by default in code. The remaining records are not used to contact anyone and are kept only until we delete them.</P>
        <P>(e) Records we create. AI answers about the trade and suburb, whether the business was named, scores, a report, email subject and body, and notes on the lead.</P>
        <P>(f) A call booking, if one is made through Cal.com. The webhook can receive the attendee&apos;s name, email and booking time. After you send the free Scorecard form, the &quot;Book a call&quot; button opens Cal.com with your name, email, mobile number (if you gave one) and a short note (business name, trade, suburb and your answers to the quick questions) already filled in, in the page address. Nothing is sent to Cal.com unless you open that link.</P>
        <P>(g) How you found us and what you agreed to. When you first visit, the site saves in your browser (local storage, for 90 days) the campaign tags in the link you used (utm_source, utm_medium, utm_campaign, utm_term, utm_content), the page that referred you (address without its query string), the first page you landed on, the time, and the short code on a letter or call if you used one (for example ?c=K7Q2). If you send the free Scorecard form, we store these with your request so we can see which letter, call or link led to it. We also store whether you ticked each of the two consent boxes, when, and the version of the wording you saw. We do not store your IP address in the lead record.</P>
        <P>(h) Technical data. The site code does not run a web analytics product. The host (Vercel) can still log a request, which may include IP address, user agent, the page URL and a limited referrer. See clause 10.</P>
        <P>We do not ask for sensitive information as defined in the Privacy Act (such as health, racial or ethnic origin, or political opinion). Please do not send it. If you do, contact us and we will delete it unless the law requires us to keep it.</P>
        <P>Health and allied-health businesses: we work only from public information about your business and from what you tell us about it. We do not ask for, receive or hold patient information.</P>
        <P>Our services are for businesses. The free Scorecard form is for people 18 or older who are asking for a business.</P>
      </LegalSection>

      <LegalSection title="4. How we collect it">
        <Ul>
          <li>Directly from you, on the free Scorecard form, at Stripe Checkout, or by email.</li>
          <li>From public sources, for the check or audit you asked for (your public website and Google Business Profile).</li>
          <li>From AI assistants, as their answers to questions built from trade and suburb.</li>
          <li>From Stripe, as payment status and the contact details above.</li>
          <li>From Cal.com, if a booking webhook is sent.</li>
          <li>From hosting logs, as in clause 10.</li>
        </Ul>
        <P>We do not buy personal information from data brokers or list sellers.</P>
        <P>
          This policy tells you what we collect and why. The free Scorecard form asks for your email and website so we can run the check and email you the result. You must tick the box that asks us to email you the result before the form will send. A second box, for occasional emails about improving your AI visibility, is optional and starts unticked.
        </P>
      </LegalSection>

      <LegalSection title="5. Why we collect, hold, use and disclose it">
        <P>We use personal information to:</P>
        <Ul>
          <li>run the free Scorecard or the paid work and email you the report;</li>
          <li>take payment, keep a tax record, and refund you through Stripe when a refund is due;</li>
          <li>reply to you, and send service messages about a check or engagement you asked for;</li>
                    <li>keep a suppression list so we stop emailing an address that has opted out;</li>
          <li>log agent and system actions that touch a client record;</li>
          <li>meet legal duties, including tax and the Notifiable Data Breaches scheme.</li>
        </Ul>
        <P>We do not sell, rent or trade personal information.</P>
        <P>
          We do not ask for your customers&apos; or patients&apos; names or contact details, and we do not run review requests from our own systems. If you ask for review-request templates, you send them from your own systems to your own customers. We do not post or write reviews.
        </P>
      </LegalSection>

      <LegalSection title="6. AI tools, and what we send them">
        <P>
          Checks and audits are run by software, supervised by GrowVera&apos;s founder. The questions put to answer engines are written from the trade and suburb (for example, &quot;Who installs home batteries in Penrith?&quot;). Those questions do not include your email, your phone, or your personal name. They also do not include your business name. Your business name is compared locally with the answer so we can see whether you were named.
        </P>
        <P>Where the relevant key and model id are configured, those questions are sent to:</P>
        <Ul>
          {named.map((engine) => (
            <li key={engine}>{ENGINE_RECIPIENT[engine].line}</li>
          ))}
          <li>{named.length ? "any other" : "the"} AI answer-engine providers we configure for a check, based in the United States, each with web search where the provider supports it.</li>
        </Ul>
        <P>
          The free Scorecard uses up to three of those engines. The full audit uses each engine that is configured, and asks each question more than once. A report should be read as covering the engines that actually answered.
        </P>
        <P>
          The text of those answers is then sent to a language model to extract the business names mentioned. The default path is OpenRouter (openrouter.ai). The default extraction model in code is deepseek/deepseek-chat. If OpenRouter is not configured, or USE_FRONTIER is set, the same step can go to Anthropic. Model ids can be overridden with environment variables. If the defaults are in use, answer text can be processed by DeepSeek via OpenRouter, which may mean processing in China, as well as by OpenRouter in the United States.
        </P>
        <P>
          Separate website-build tooling in the repository defaults to other OpenRouter models (including z-ai/glm-4.6 and a Qwen vision model). That tooling is not the public check form.
        </P>
        <P>
          We also send the business name and suburb to Google Places (places.googleapis.com) to read a public profile, and we fetch the public website URL you gave us. Google Places may return a public phone number and website, which we can store on the audit.
        </P>
        <P>
          AI answers are not private. Providers may retain prompts under their own terms. We do not send card numbers to any AI provider.
        </P>
      </LegalSection>

      <LegalSection title="7. Other recipients">
        <P>We disclose personal information to service providers who process it for us:</P>
        <Ul>
          <li>Airtable (api.airtable.com), which holds the lead and client record, the suppression list, the email log and the agent log. The lead record can include name, email, phone, business, suburb, website, payment ids and the audit.</li>
          <li>Zoho, via SMTP. The default host in code is smtp.zoho.com.au. The default From address is admin@growvera.com.au. Client and founder emails, including report emails, go through this path.</li>
          <li>Stripe, for checkout, refunds and, if a subscription event arrives, subscription status. See clause 11.</li>
          <li>Vercel, which hosts the website.</li>
          <li>GitHub, including GitHub Actions. Starting a check sends GitHub a lead id. The delivery job then reads the lead from Airtable on GitHub&apos;s runners, so the runner processes the contact details and the audit, and its logs can contain them.</li>
          <li>Supabase, only if a Stripe subscription event is stored. The code writes a Stripe subscription id, customer id, email, tier and status. Current public offers are one-off, not subscriptions. The Supabase region is not set in this repository.</li>
          <li>Cal.com, to the extent a person books a call there. We receive the webhook. The booking link shown after the free Scorecard form carries your name, email, mobile number (if you gave one) and a short note about the business in its address; it reaches Cal.com only if you open it. No form data is sent to Cal.com from our servers.</li>
        </Ul>
        <P>
          We may also disclose personal information where the law requires it, or to a buyer of the business under a confidentiality duty.
        </P>
        <P>
          Tools that this website code does not call are not listed as recipients.
        </P>
      </LegalSection>

      <LegalSection title="8. Overseas disclosure">
        <P>
          APP 8 deals with disclosure to an overseas recipient. Several providers above are based in the United States, and the default extraction model can involve processing outside Australia, including in China if DeepSeek is used. Zoho is contacted at smtp.zoho.com.au. This repository does not state where that mailbox is hosted.
        </P>
        <P>On the code as written, overseas recipients are likely to include:</P>
        <Ul>
          <li>United States: {engineCompanies.length ? `${engineCompanies.join(", ")}, other AI answer-engine providers we configure` : "the AI answer-engine providers we configure"}, Google (Places), OpenRouter, Anthropic if used, Airtable, Stripe, Vercel, GitHub, and Cal.com if used.</li>
          <li>China, or another country chosen by the configured model: DeepSeek via OpenRouter, if the default extraction model is unchanged. Other default build models in the repository (GLM, Qwen) are also associated with providers outside Australia.</li>
          <li>Zoho: the configured SMTP host is smtp.zoho.com.au. This repository does not state the mailbox region.</li>
          <li>Supabase: this repository does not set a country or region.</li>
        </Ul>
        <P>
          We do not claim that each of these recipients is bound by a law substantially similar to the APPs. If APP 8.1 applies, GrowVera remains accountable for an eligible overseas disclosure unless an exception applies.
        </P>
      </LegalSection>

      <LegalSection title="9. Direct marketing and the Spam Act">
        <P>
          We send marketing email only to people who have asked for it: by ticking the optional box on our form, or by agreeing on a call or in a reply. Marketing mail sent through the shared mail function identifies GrowVera (ABN 50 329 139 726), says that a person can reply STOP to be removed, and carries an unsubscribe link made for that address. The send path refuses a marketing email when it cannot add that link, refuses an address that is already on the suppression list, limits how often we email one address, and logs the send.
        </P>
        <P>
          The unsubscribe link opens a page on this site with a button. Pressing it (or your mail program&apos;s own unsubscribe button) adds the address to the suppression list and tells our founder. Opening the page alone changes nothing. The page sets no cookie and stores nothing in your browser. Replying STOP does not, by itself, update the suppression list: a person reads the reply and adds the address. You can also email help@growvera.com.au or admin@growvera.com.au and ask us to stop. We remove you within 2 business days.
        </P>
        <P>
          If you use the free Scorecard form, we send you marketing email only if you ticked the separate, optional marketing box. Our sending code refuses a marketing email to anyone without a recorded consent. Ticking it is not a condition of getting the check, and you can withdraw consent at any time by emailing help@growvera.com.au or admin@growvera.com.au.
        </P>
        <P>
          The free Scorecard result and other service emails are sent as transactional mail. An address on the suppression list still gets a result or receipt it asked for, and nothing else. You can ask us to stop emailing you at any time.
        </P>
        <P>You can opt out at any time by emailing admin@growvera.com.au or help@growvera.com.au and asking us to stop. We do not use personal information for an unrelated marketing list.</P>
      </LegalSection>

      <LegalSection title="10. Cookies, analytics and logs">
        <P>What the website code does:</P>
        <Ul>
          <li>It does not load Google Analytics, a Meta pixel, Plausible, PostHog, or another analytics script.</li>
          <li>It does not set an advertising cookie or a public analytics cookie.</li>
          <li>It does not use session storage. It uses local storage for one first-party item, gv_first_touch, described in clause 3(g): the campaign tags, referrer, landing page, time and letter or call code from your first visit. It stays in your browser for 90 days and is sent to us only if you submit the free Scorecard form. No third party receives it. You can clear it in your browser settings.</li>
          <li>It sets one cookie, named gv_admin. That cookie is httpOnly, Secure, SameSite=Lax, limited to about 30 days, and is set only after a successful sign-in to the private admin area. It is an access cookie for that area. It is not used to track visitors. Ordinary visitors are not given it.</li>
        </Ul>
        <P>
          When you pay, your browser goes to Stripe Checkout on Stripe&apos;s domain. Stripe sets its own cookies and processes the card there. GrowVera does not store the card.
        </P>
        <P>
          Vercel, as host, may keep request logs (IP address, user agent, URL, and similar) to run and protect the site. Vercel Web Analytics, Speed Insights and a log drain are not installed in this repository. This repository does not set how long Vercel keeps logs.
        </P>
        <P>You can block cookies in your browser. The public check form does not need the admin cookie.</P>
      </LegalSection>

      <LegalSection title="11. Payments">
        <P>
          Paid work is charged in Australian dollars (AUD) through Stripe Checkout, paid in full at the time of purchase. Stripe charges in AUD. Prices are GST-free. No GST is added to our prices, and Checkout does not add GST. A promotion code can reduce the AUD charge, including to zero. GrowVera does not store card data. Stripe does. We store the Stripe customer id, the payment intent id, the amount paid in AUD and the offer, in Airtable, together with the contact details in clause 3.
        </P>
        <P>Stripe&apos;s receipt is the payment record for a Checkout payment.</P>
        <P>Where a refund is made, it goes back through Stripe to the original payment method, in AUD, for the amount actually paid. Checkout does not add GST. See the Terms of Service.</P>
      </LegalSection>

      <LegalSection title="12. Security">
        <P>
          We take reasonable steps to protect personal information from misuse, interference, loss, and unauthorised access, modification or disclosure. In this codebase those steps include HTTPS, security headers, server-side API keys (the Google Places key is not sent to the browser), a signed httpOnly admin cookie, and Stripe webhook signature checks. Provider credentials are environment secrets, not source code.
        </P>
        <P>
          Access to client records is for GrowVera&apos;s founder and for the software that delivers the service under the founder&apos;s supervision. No method of transmission or storage is completely secure. If you believe we have lost control of your information, email help@growvera.com.au.
        </P>
      </LegalSection>

      <LegalSection title="13. How long we keep it">
        <P>
          APP 11 requires us to destroy or de-identify personal information we no longer need, unless the law says we must keep it. This repository does not contain a job that deletes leads, audits or email logs on a timer. This policy does not promise a fixed retention period that the code does not apply.
        </P>
        <P>
          We hold a record while we need it to deliver the service you asked for, to honour an opt-out, and to meet tax and legal duties. We will delete or correct it when you ask if we are allowed to. Some tax records have to be kept for the period the law requires.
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
          We will delete information you ask us to delete when we are not required to keep it and we do not still need it to deliver a service you have paid for. Some payment and tax records have to be kept.
        </P>
        <P>
          When we delete a record, we remove the lead and its audit from Airtable, delete our emails with you from the GrowVera mailbox, and add your address to the suppression list (which keeps only the address, so we never email it again). Stripe keeps its own payment records under its terms and the law, and we cannot delete those. Hosting logs at Vercel and GitHub expire under those providers&apos; own settings. We aim to finish a deletion within 30 days and will tell you when it is done.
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
          If there is an eligible data breach under Part IIIC of the Privacy Act, we will notify the OAIC and affected people as the Act requires.
        </P>
      </LegalSection>

      <LegalSection title="17. Changes">
        <P>
          We will post any update on this page and change the &quot;Last updated&quot; date. If a change is material and you are an active client, we will also email the address we hold for you. The date of this policy is 9 December 2026. Using the site after a change does not waive your rights under the Privacy Act.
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
