import type { GuideContent } from "@/app/research/_guide/Guide";

/**
 * Blog post, drafted 19 Dec 2026. approved: false until Basem signs it off (noindex, off the index, out of the sitemap).
 * Every Google rule below comes from a Google Ads Help page read on 19 Dec 2026 (none shows a date). The CER line is from
 * the CER page dated 4 Dec 2026. Anything that is our opinion says so in the sentence. No prices, no click costs, no results.
 */
export const POST: GuideContent = {
  path: "/blog/google-ads-for-solar-installers",
  eyebrow: "Guide for installers",
  h1: "Google Ads for solar installers: five settings to check before you spend",
  lead: "Google Ads has a lot of settings. Five of them decide whether the people who click are homeowners in your area who want a quote, or someone else. Here is what Google's own help pages say about each.",
  description: "Five Google Ads settings for a solar, battery or HVAC installer: location, negative keywords, match types, call counting and ad scheduling, with Google's own wording and dates.",
  answer:
    "Set the campaign to reach people in your service area, add negative keywords for searches you do not want, choose keyword match types on purpose, count only calls long enough to be real enquiries, and show ads when someone can answer. Google's help pages document all five. None of them promises a result, and this post gives no click prices because we have no independent Australian source for them.",
  keyPoints: [
    "Location: Google's default option, Presence or interest, also reaches people who have shown interest in your area. Presence is the narrower choice.",
    "Negative keywords stop an ad showing on searches you list, and they match differently from normal keywords.",
    "Broad match is the default keyword type and the loosest. Phrase and exact are tighter.",
    "A call counts as a conversion only above a minimum length. Google's default is 60 seconds.",
    "Ad scheduling lets you choose the days and hours your ads show.",
  ],
  sections: [
    {
      id: "scope",
      title: "What this post covers",
      paragraphs: [
        "This is about setting up a Google Ads search campaign for a solar, battery or ducted air conditioning business. It does not cover what you should spend or what an enquiry costs. For that, read [what installer marketing costs in Australia](/installer-marketing-cost-australia) and [cost per booked quote visit](/cost-per-booked-quote-visit). For Meta ads, see [Facebook ads for solar, battery and HVAC installers](/facebook-ads-for-solar-installers).",
        "Each Google rule below comes from a Google Ads Help page that we read on 19 December 2026 and list under Sources. Those pages carry no date, so Google can change them without notice. Where something is our opinion, the sentence says so.",
      ],
    },
    {
      id: "location",
      title: "Who sees your ads: the location option",
      paragraphs: [
        "You choose the places you want to reach, such as suburbs, postcodes or a radius. Google then asks a second question: should the ad show to people who are in those places, or also to people who are interested in them? The default is Presence or interest. Google says this default and recommended option reaches people who are likely to be in or regularly present in your targeted location, as well as people who have shown interest in it.",
        "The narrower option is Presence. Google says it shows your ads to people who are likely to be located, or regularly located, in the locations you have targeted.",
        "Our view, which Google does not state: an installer who only works inside a set area should look hard at Presence, because someone who searches from another state after looking up your city is unlikely to be a quote you can install. The default is easy to leave unchanged, so check it on every campaign.",
        "You can also exclude places. Google says that by default you exclude people who are likely to be located in the places you list.",
      ],
      table: {
        caption: "Location options in Google Ads, as Google describes them",
        head: ["Option", "What Google says"],
        rows: [
          ["Presence or interest (default)", "Reaches people likely to be in or regularly present in your targeted location, and people who have shown interest in it."],
          ["Presence", "Shows ads to people likely to be located, or regularly located, in the locations you targeted."],
          ["Excluded locations", "By default, excludes people likely to be located in the places you list."],
        ],
      },
    },
    {
      id: "negatives",
      title: "Searches you do not want: negative keywords",
      paragraphs: [
        "Google says negative keywords let you exclude search terms from your campaigns and help you focus on only the keywords that matter to your customers.",
        "They do not work like normal keywords. A negative keyword is broad by default: your ad will not show if the search contains all of your negative keyword terms, even if the terms are in a different order. A negative phrase match blocks searches that contain your exact terms in the same order. A negative exact match blocks searches that contain your exact terms, in the same order, without extra words. Google also says negative keywords do not match close variants or other expansions.",
        "Google says negative keywords account for casing and misspellings automatically, so you do not add those separately. You do need to add synonyms and singular or plural versions yourself if you want to exclude them. Our view on what to add: look at the actual searches that triggered your ads each week for the first month, and add the unwanted ones. Examples a solar installer might see are job searches, courses, do-it-yourself kits and second-hand panels. That list is a guess, so build yours from your own searches.",
      ],
    },
    {
      id: "match-types",
      title: "How closely a search must match your keyword",
      paragraphs: [
        "Each keyword has a match type. Google describes three.",
        "Our view, which Google's page does not say: a small installer with a small budget should start with phrase and exact, and widen to broad only after looking at the searches that come in. Broad is the loosest, and it is the default, so it needs a decision from you.",
      ],
      table: {
        caption: "Keyword match types, as Google describes them",
        head: ["Match type", "How you write it", "What Google says"],
        rows: [
          ["Broad (default)", "solar panels", "Ads may show on searches that are related to your keyword."],
          ["Phrase", "\"solar panels\" (in quotes)", "Ads may show on searches that include the meaning of your keyword."],
          ["Exact", "[solar panels] (in square brackets)", "Ads may show on searches that have the same meaning or the same intent as the keyword."],
        ],
      },
    },
    {
      id: "calls",
      title: "Counting calls properly",
      paragraphs: [
        "Many installer enquiries are phone calls. Google can count a call from your ad as a conversion. You set a minimum call length, and every call that lasts at least that long is counted. By default the minimum is 60 seconds. Google suggests lowering it when your typical calls are shorter, and its example is a threshold of 15 to 30 seconds.",
        "The setting can mislead you both ways. Set too high, a short booking call is not counted. Set too low, wrong numbers and hang-ups are counted. Our view: compare the number Google reports with your own phone log for one week, then pick a threshold that matches what you see.",
        "A call you cannot answer cannot become a booked visit, whatever the count says. For what to do when you are on a roof, see [missed-call text-back for installers](/missed-calls).",
      ],
    },
    {
      id: "offline",
      title: "Telling Google which enquiries became jobs",
      paragraphs: [
        "Google describes enhanced conversions for leads as an upgraded version of offline conversion import that uses user-provided data. To use it, the Google tag on your website needs to capture hashed user-provided data from your form, and you later import offline conversions with the same hashed data, including the click ID.",
        "In plain terms: a form lead comes in, you later mark which leads became a booked visit or a sold job, and you send that back to Google. It is a set-up project that takes planning. The help page also describes changes to how these settings are organised during 2026, so read the live page before you start.",
        "Our view: first get a clean record of which enquiry turned into a quote visit. A spreadsheet is enough. Sending that record to Google comes second. Because the feature uses personal data, ask whoever looks after your privacy policy whether it covers this use.",
      ],
    },
    {
      id: "schedule",
      title: "Ads when someone can answer",
      paragraphs: [
        "Google's ad scheduling lets you specify certain hours or days of the week when you want your ads to show. You can also set bid adjustments to increase or decrease your bids for specific days and times. Without a schedule, ads show all day.",
        "Our view: if nobody answers the phone on Sunday, decide on purpose whether your ads should run on Sunday. Only your own records show how many weekend enquiries arrive by form and how many by phone. Ad settings only bring the enquiry in. What happens next is covered in [why solar and HVAC leads go cold](/leads-going-cold).",
      ],
    },
    {
      id: "page",
      title: "Say who you are on the page the ad opens",
      paragraphs: [
        "A homeowner who clicks an ad lands on your page and wants to know you are allowed to do the work. The Clean Energy Regulator says you must be accredited and licensed to design or install solar or battery storage systems and claim small-scale technology certificates. It says installers are accredited by Solar Accreditation Australia and must also hold an unrestricted electrical licence in the state or territory of installation.",
        "Our view: put your accreditation and licence details on the landing page in plain words, near the phone number and the form. We have not checked Google's advertising policies on how accreditation wording may be used in ad text, so read those before you write copy that mentions it.",
      ],
    },
    {
      id: "checklist",
      title: "A checklist for this week",
      paragraphs: ["Work through these in order. None of them needs a larger budget."],
      list: [
        "Set the location option on every campaign on purpose, and add excluded locations.",
        "Start with phrase and exact match keywords.",
        "Start a negative keyword list from the searches that have already triggered your ads.",
        "Choose a call length threshold and check it against your own phone log.",
        "Set a schedule that matches when you answer.",
        "Show accreditation, licence, phone number and form on the page the ad opens.",
        "Write down which enquiries become quote visits, even on paper.",
      ],
      ordered: true,
    },
  ],
  midCta: {
    afterSection: "calls",
    heading: "See what happens after the click",
    body: "Ads send people to your site and your phone. The free Scorecard checks the enquiry path they meet, your Google reviews and, as a bonus, what AI assistants say about you.",
  },
  questions: [
    {
      q: "How much does a click cost?",
      a: "This post gives no figure. We have not found an independent Australian source for click prices in solar, battery or air conditioning, and the price changes by search. See [what installer marketing costs in Australia](/installer-marketing-cost-australia) for how Google's auction works and what we can and cannot say.",
    },
    {
      q: "Should I use Google Ads or Facebook ads?",
      a: "They reach people in different ways. A Google search ad can show when someone types a search, and a Meta lead ad appears in a feed. We have no head-to-head figures to rank them. Read [Facebook ads for solar, battery and HVAC installers](/facebook-ads-for-solar-installers) and decide from your own records.",
    },
    {
      q: "Can GrowVera set up my campaign?",
      a: "Setting up and running Google and Meta ads is one of our services. See [Google and Meta ads](/services/google-meta-ads). We do not forecast how many enquiries an ad will bring.",
    },
  ],
  sources: [
    { label: "Google Ads Help: About advanced location options", url: "https://support.google.com/google-ads/answer/1722038", date: "read 19 December 2026, page undated" },
    { label: "Google Ads Help: About negative keywords", url: "https://support.google.com/google-ads/answer/2453972", date: "read 19 December 2026, page undated" },
    { label: "Google Ads Help: About keyword matching options", url: "https://support.google.com/google-ads/answer/7478529", date: "read 19 December 2026, page undated" },
    { label: "Google Ads Help: About phone call conversion tracking", url: "https://support.google.com/google-ads/answer/6100664", date: "read 19 December 2026, page undated" },
    { label: "Google Ads Help: About enhanced conversions for leads", url: "https://support.google.com/google-ads/answer/15713840", date: "read 19 December 2026, page undated" },
    { label: "Google Ads Help: About Ad Scheduling", url: "https://support.google.com/google-ads/answer/2404244", date: "read 19 December 2026, page undated" },
    { label: "Clean Energy Regulator: Solar installers and designers", url: "https://cer.gov.au/schemes/renewable-energy-target/renewable-energy-target-participants-and-industry/rooftop-solar-installers-and-designers", date: "page last updated 4 December 2026, read 19 December 2026" },
  ],
  related: [
    { href: "/facebook-ads-for-solar-installers", label: "Facebook ads for solar, battery and HVAC installers" },
    { href: "/cost-per-booked-quote-visit", label: "Cost per booked quote visit" },
    { href: "/installer-marketing-cost-australia", label: "What installer marketing costs in Australia" },
    { href: "/services/google-meta-ads", label: "Google and Meta ads" },
  ],
  closing: {
    heading: "Check the path your ads send people to",
    body: "Before you spend more on clicks, see what a homeowner meets on your website, in your Google reviews and in an AI answer. The Scorecard is free, and it shows what we found and where.",
  },
  hero: {
    src: "/images/blog/google-ads-for-solar-installers.webp",
    alt: "A phone on a worksite bench beside solar mounting rails and clamps, its screen showing a search results page with a solar quotes ad.",
  },
  post: {
    slug: "google-ads-for-solar-installers",
    title: "Google Ads for Solar Installers: Five Settings to Check",
    topic: "Ads",
    published: "2026-12-19",
    updated: "2026-12-19",
    approved: false,
  },
};
