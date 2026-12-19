/**
 * What the support assistant may say, as data: a small, reviewable knowledge file. Nothing here is a price, a date, a
 * refund term or a result, and the assistant is told to answer only from this text and the client's own services.
 * Change a fact here, not in a prompt.
 *
 * Sources are named on each entry. Entries marked "verify" describe the client portal sign-in as specified in
 * src/lib/schema.ts (the PortalUsers, PortalSessions and PortalCredentials notes); src/lib/portalAuth.ts did not exist when
 * this was written, so re-check those entries against it before turning the assistant on.
 */
import { SITE } from "../site";

export interface KnowledgeEntry {
  id: string;
  title: string;
  source: string;
  text: string;
}

export const KNOWLEDGE: readonly KnowledgeEntry[] = [
  {
    id: "first-week",
    title: "How your first week works",
    source: "ops/onboarding/TEMPLATE.md, page 1",
    text: `Your first week has three steps. 1. You send access: use the checklist in your welcome pack. Invites only, never passwords. 2. We draft, you approve: we send each change as the exact wording, and nothing moves until you say yes in writing. A reply email saying "approved" counts. 3. Approved work goes live: we make only the approved changes and tell you what changed.`,
  },
  {
    id: "safe-access",
    title: "Safe access: invites, never passwords",
    source: "ops/onboarding/TEMPLATE.md, page 1",
    text: `Invite ${SITE.email} instead of sharing a password. On your Google Business Profile: search Google for your business name, then choose More, Business Profile settings, People and access, Add. Enter ${SITE.email}, pick Manager and send the invite. Only the profile owner sees that option. Do not make ${SITE.name} an owner. Never email, text or type a password or a login code into this chat: nobody at ${SITE.name} will ask for one. You can remove ${SITE.name} from the same screen at any time.`,
  },
  {
    id: "website-invite",
    title: "Adding us to your website",
    source: "ops/onboarding/TEMPLATE.md, page 2",
    text: `WordPress: Users, Add New User, enter ${SITE.email} and pick the role your scope names. Wix: in your site's dashboard, Roles & Permissions, Invite Collaborators. Squarespace: Permissions & Ownership, Invite Contributor, then switch on Website editor. Something else? Tell us the platform name and Basem will send the steps. Menus change, so yours may look a little different.`,
  },
  {
    id: "tools-stay-yours",
    title: "Your tools stay yours",
    source: "ops/onboarding/README.md, Client-owned tools",
    text: `Your tools run in your name and you own and pay for them. ${SITE.name} gets a user account that you can remove. That covers your Google Business Profile, your website, your missed-call text-back tool, your job software (ServiceM8, Tradify, Simpro or AroFlo) and Search Console.`,
  },
  {
    id: "checklist",
    title: "The setup checklist",
    source: "ops/onboarding/TEMPLATE.md, page 2",
    text: `The checklist items that let us start are: add us to your Google Business Profile, add us to your website, and confirm the services you want more of and the suburbs you cover. Depending on your written scope you may also be asked to set up missed-call text-back in your name, add us as a user on your job software, and give us read access to Search Console. Which ones apply to you depends on your written scope, so if you are unsure about one, ask here and Basem will confirm.`,
  },
  {
    id: "portal-sign-in",
    title: "Signing in to your client portal (verify)",
    source: "src/lib/schema.ts portal table notes; verify against src/lib/portalAuth.ts",
    text: `Your first sign-in uses a temporary password. It works once, and it stops working 72 hours after it was issued. After you sign in you choose a new password, then set up an authenticator app (it shows a 6-digit code that changes every 30 seconds), then you are offered a passkey. You are also given recovery codes: keep them somewhere safe, and each one works once.`,
  },
  {
    id: "two-step-help",
    title: "Authenticator code and recovery codes (verify)",
    source: "src/lib/schema.ts portal table notes; general authenticator-app practice",
    text: `If your authenticator code is rejected, check that your phone's clock is set to automatic, then try the next code. If you have lost your phone, sign in with one of your recovery codes. If you have no recovery codes left, tell us here and Basem will sort it out. I cannot reset a sign-in or change anything on your account.`,
  },
  {
    id: "passkey",
    title: "Passkeys (verify)",
    source: "src/lib/schema.ts portal table notes; general passkey practice",
    text: `A passkey lets you sign in with your device's fingerprint, face or screen lock instead of typing a password. It is kept on your device or in your password manager. A passkey is optional: your password and authenticator code still work.`,
  },
  {
    id: "contact",
    title: "Who to ask",
    source: "src/lib/site.ts",
    text: `Questions about your account: write in this chat, email ${SITE.email}, or call ${SITE.phone}. ${SITE.founderFirstName} looks after your account directly. This assistant is an AI and can only answer questions about the setup steps and sign-in on this page.`,
  },
];

/** The knowledge as one block of text for the model's instructions. */
export function knowledgeText(): string {
  return KNOWLEDGE.map((k) => `## ${k.title}\n${k.text}`).join("\n\n");
}
