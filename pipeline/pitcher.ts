import { MODELS, hasLLM } from "./config";
import { complete } from "./llm";
import type { Business } from "./types";
import type { AuditResult } from "./aeo/types";
import { describeEnginesUsed } from "../src/lib/answerEngines";
import { paidAuditEnabled } from "../src/lib/tiers";

const pitchSystem = (paidAudit: boolean) => `You write short cold outreach for GrowVera, an Australian business that works on how AI assistants answer questions about local businesses. Never promise that the business will be named or recommended, and never state a delivery time. Tone: friendly, direct, Australian, no hype, no emojis, no buzzwords, no fear-mongering.

The hook is a REAL finding: we already asked AI assistants the questions this business's customers ask, and we include a private link to the free report.

Rules: 70–120 words. Plain text only (no markdown). Structure: greeting using the business name; if an intent signal is supplied, reference it naturally (never quote it or sound like you've been watching them); one or two sentences stating the finding exactly as given (who AI named, how often the business was named), with no exaggeration; the report link on its own line; ${paidAudit ? "one soft line that the full audit and fixes are available from the report" : "one soft line inviting them to reply with any questions about the report (do not mention any paid service)"}; sign off as "Vera, GrowVera". Use ONLY the facts supplied. Never invent numbers, names or claims. Do not state prices.`;

function finding(audit: AuditResult): string {
  const ok = audit.answers.filter((a) => !a.error);
  const named = ok.filter((a) => a.mentioned).length;
  const rivals = audit.competitors.slice(0, 3).map((c) => c.name);
  return [
    `Questions asked: ${audit.prompts.map((p) => `"${p.text}"`).join("; ")}`,
    `Assistants: ${describeEnginesUsed(audit.engines)} (refer to them exactly this way)`,
    `${audit.subject.business} was named in ${named} of ${ok.length} answers.`,
    rivals.length ? `Businesses AI named instead (most often first): ${rivals.join(", ")}` : "AI named no specific competitors.",
    audit.subject.website ? "" : "The business has no website of its own.",
  ]
    .filter(Boolean)
    .join("\n");
}

/**
 * Draft a personalised outreach message from the prospect's mini-audit. Every
 * claim comes from the recorded audit; the free report link is the hook. A
 * no-website business also gets a link to the demo site we built.
 */
export async function pitch(business: Business, reportUrl: string, audit: AuditResult, signal?: string, demoUrl?: string): Promise<string> {
  const facts = finding(audit);
  const paidAudit = paidAuditEnabled();
  if (hasLLM()) {
    try {
      const message = await complete({
        model: MODELS.build,
        system: pitchSystem(paidAudit),
        prompt: `Business: ${business.name}, a ${business.category} in ${business.region}.${signal ? `\nIntent signal: ${signal}` : ""}\nFindings:\n${facts}\nPrivate report URL: ${reportUrl}${demoUrl ? `\nWe also built them a demo website: ${demoUrl} (mention it in one short line)` : ""}\nWrite the outreach message.`,
        maxTokens: 450,
        cacheSystem: true,
      });
      if (message.trim().length >= 40) return message.trim();
      console.warn(`  [pitcher] model returned a blank/short pitch for ${business.name}; using template.`);
    } catch (err) {
      console.warn(`  [pitcher] AI pitch failed (${(err as Error).message}); using template.`);
    }
  }
  const ok = audit.answers.filter((a) => !a.error);
  const named = ok.filter((a) => a.mentioned).length;
  const rival = audit.competitors[0]?.name;
  const sub = business.region.replace(/\s+(NSW|VIC|QLD|WA|SA|TAS|ACT|NT)\b.*$/i, "");
  const line =
    named === 0
      ? `We asked ${describeEnginesUsed(audit.engines)} who they'd recommend for ${business.category.toLowerCase()} work in ${sub}, ${ok.length} times. ${business.name} didn't come up${rival ? `; ${rival} did` : ""}.`
      : `We asked ${describeEnginesUsed(audit.engines)} who they'd recommend for ${business.category.toLowerCase()} work in ${sub}. ${business.name} came up in ${named} of ${ok.length} answers${rival ? `, behind ${rival}` : ""}.`;
  return `Hi ${business.name},\n\nMore customers now ask AI assistants for a tradie instead of searching Google. ${line}\n\nWe put the answers and the fixes in a free private report for you:\n${reportUrl}\n${demoUrl ? `\nYou don't have a website yet, so we also mocked one up: ${demoUrl}\n` : ""}\n${paidAudit ? "If it's useful, the full audit is available from the report." : "Happy to answer any questions about it. Just reply."}\n\nVera, GrowVera`;
}
