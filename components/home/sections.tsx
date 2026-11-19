import type { CSSProperties } from "react";
import PlanLink from "@/components/PlanLink";
import { GST_LINE, PUBLIC_PLANS, planPriceLong, planPriceNote } from "@/lib/plans";
import { LEGAL_IDENTITY, SITE } from "@/lib/site";
import { PLAN_AMOUNTS, formatAud, getOffer } from "@/lib/tiers";
import Tabs from "./Tabs";
import { CtaRow, Section, card, display, eyebrow, h2, mono, muted, textLink } from "./ui";

/**
 * Homepage sections shared with the industry pages (app/ai-visibility/for/[slug]).
 * One copy of the method, pricing and comparison text, so a change to the offer
 * lands on every page that shows it.
 */

const auditPlan = PUBLIC_PLANS.find((p) => p.id === "audit")!;
const auditPrice = formatAud(getOffer("audit")!.price);

/** Restraints. Not a deliverable. */
const WONT = [
  "No link swaps or paid links.",
  "No fake or incentivised reviews.",
  "No photos presented as jobs that were not done.",
  "No promise that an assistant will name you.",
  "No lock-in and no exit fee on a plan agreed in writing.",
  "No check, audit or monthly report is produced by the form.",
];

const PILLARS = [
  { tag: "01 · Website", title: "Your website", text: "Clear pages for each service and area you cover, with your contact details, in plain words." },
  { tag: "02 · Entities", title: "Your business details", text: "Your name, services, hours and contact details, matching across your website, map listing and directories." },
  { tag: "03 · Authority", title: "What others say", text: "Reviews, local news, industry bodies and directories that mention your business." },
  { tag: "04 · Coverage", title: "Answers to real questions", text: "Your own pages answering the questions customers ask an assistant before they call." },
];

const COMPARE = [
  { name: "SEO", long: "Search engine optimisation", aim: "Help your pages rank in a list of search results.", where: "Links and map listings on a search results page." },
  { name: "AEO", long: "Answer engine optimisation", aim: "Make your business a clear, accurate answer to a direct question.", where: "Direct answers from AI assistants and answer boxes." },
  { name: "GEO", long: "Generative engine optimisation", aim: "Have your business described accurately, and cited, in AI-written answers.", where: "Answers that AI assistants write from many sources." },
];

export const tile: CSSProperties = { ...card, height: "100%" };
export const tag: CSSProperties = { fontFamily: mono, fontSize: "0.72rem", fontWeight: 700, letterSpacing: "0.08em", textTransform: "uppercase", color: "var(--color-accent-deep)", margin: 0 };
export const h3: CSSProperties = { fontFamily: display, fontSize: "1.2rem", fontWeight: 800, letterSpacing: "-0.02em", color: "var(--color-text)", lineHeight: 1.2, margin: "0.5rem 0 0.4rem" };
export const body: CSSProperties = { fontSize: "0.95rem", color: "var(--color-text-muted)", lineHeight: 1.6, margin: 0 };

export function List({ items }: { items: readonly string[] }) {
  return (
    <ul style={{ listStyle: "none", padding: 0, margin: 0, display: "grid", gap: "0.6rem" }}>
      {items.map((item) => (
        <li key={item} style={{ display: "flex", gap: "0.6rem", alignItems: "flex-start", fontSize: "0.98rem", color: "var(--color-text)", lineHeight: 1.55 }}>
          <span aria-hidden="true" style={{ flexShrink: 0, marginTop: "0.5rem", width: "0.5rem", height: "0.5rem", borderRadius: 999, background: "var(--color-accent)" }} />
          <span>{item}</span>
        </li>
      ))}
    </ul>
  );
}

function Panel({ title, intro, items }: { title: string; intro: string; items: readonly string[] }) {
  return (
    <div style={{ ...card, display: "grid", gap: "1rem" }}>
      <div>
        <h3 style={{ ...h3, marginTop: 0 }}>{title}</h3>
        <p style={body}>{intro}</p>
      </div>
      <List items={items} />
    </div>
  );
}

/** "How it works": tabbed panel and the four signal pillars. */
export function HowItWorksSection() {
  return (
    <Section id="how-it-works" labelledBy="how-title" tint>
      <p style={eyebrow}>How it works</p>
      <h2 id="how-title" style={h2}>What we look at, and how</h2>
      <p style={{ ...muted, marginBottom: "1.75rem" }}>The free check starts as a request. The Full AI Visibility Audit is where the questions are asked and the answers recorded.</p>
      <Tabs
        label="How it works"
        items={[
          {
            id: "how-do",
            label: "What we do",
            content: <Panel title="What we do" intro={`The ${auditPlan.name} looks at how AI assistants answer the questions your customers ask.`} items={["Whether you are named, and who is named instead", "What the answers get wrong about your business", "Which sources the answers cite", "A ranked list of what to fix first"]} />,
          },
          {
            id: "how-work",
            label: "How we work",
            content: <Panel title="How we work" intro="By hand, in plain English, with your approval before anything is published." items={[...auditPlan.how, "Nothing is published for your business until you approve the exact wording in writing", "No logins are needed to request the free check"]} />,
          },
          {
            id: "how-get",
            label: "What you get",
            content: <Panel title="What you get" intro={`From the ${auditPlan.name} (${auditPrice} one-off):`} items={[...auditPlan.includes, "Results presented on a short video call"]} />,
          },
          {
            id: "how-not",
            label: "What you don't get",
            content: <Panel title="What you don't get" intro="Some things we will not do, and one thing nobody can promise." items={WONT} />,
          },
        ]}
      />
      <h3 style={{ ...h3, fontSize: "1.35rem", marginTop: "3rem" }}>Four kinds of public information AI assistants may use</h3>
      <ul className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4" style={{ listStyle: "none", padding: 0, margin: "1rem 0 0" }}>
        {PILLARS.map((p) => (
          <li key={p.tag} style={tile}>
            <p style={tag}>{p.tag}</p>
            <h4 style={{ ...h3, fontSize: "1.1rem" }}>{p.title}</h4>
            <p style={body}>{p.text}</p>
          </li>
        ))}
      </ul>
      <p style={{ ...muted, marginTop: "1.5rem" }}>
        <a href="/how-we-check" style={textLink}>Read how we check, with a worked example</a>
      </p>
    </Section>
  );
}

/** SEO vs AEO vs GEO. */
export function CompareSection() {
  return (
    <Section id="seo-aeo-geo" labelledBy="compare-title">
      <p style={eyebrow}>SEO vs AI search</p>
      <h2 id="compare-title" style={h2}>SEO, AEO and GEO: what&apos;s the difference?</h2>
      <p style={muted}>Three names for related work. The words are used loosely, and they overlap.</p>
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4" style={{ marginTop: "2rem" }}>
        {COMPARE.map((c, i) => (
          <article key={c.name} style={{ ...tile, border: i === 0 ? tile.border : "1.5px solid var(--color-accent-border-vivid)", background: i === 0 ? tile.background : "var(--gradient-card-featured)" }}>
            <p style={tag}>{c.long}</p>
            <h3 style={{ ...h3, fontSize: "2rem" }}>{c.name}</h3>
            <dl style={{ margin: 0, display: "grid", gap: "0.75rem" }}>
              <div>
                <dt style={{ fontWeight: 700, color: "var(--color-text)", fontSize: "0.92rem" }}>Aims to</dt>
                <dd style={{ ...body, margin: 0 }}>{c.aim}</dd>
              </div>
              <div>
                <dt style={{ fontWeight: 700, color: "var(--color-text)", fontSize: "0.92rem" }}>Shows up in</dt>
                <dd style={{ ...body, margin: 0 }}>{c.where}</dd>
              </div>
            </dl>
          </article>
        ))}
      </div>
      <p style={{ ...muted, marginTop: "1.5rem" }}>AEO and GEO build on the same public information as SEO. GrowVera works on the AEO and GEO side.</p>
    </Section>
  );
}

/** "Our method": five numbered steps. */
export function MethodSection({ paidAudit = false, ctaHref }: { paidAudit?: boolean; ctaHref?: string }) {
  const method = [
    { title: "Request a free check", text: "Send your business name, trade and area through the form. It stores a request, and we follow up by email. No logins." },
    { title: `Talk it through with ${SITE.founderFirstName}`, text: "Optional. Book a free call to ask what the Full Audit covers for your business." },
    {
      title: `The Full AI Visibility Audit · ${auditPrice} one-off`,
      text: `10 customer-style questions about your services and area, each asked by hand in 3 AI assistants, 3 times each: 90 recorded answers.${paidAudit ? "" : " It is not on sale from this website: book a call to ask about it."}`,
    },
    { title: "Your results call", text: "The findings are presented on a short video call: whether you were named, who was named instead, what the answers get wrong, and a ranked list of fixes." },
    {
      title: "Managed, only if it makes sense",
      text: `Done-for-you work, by application after your results call. Scope and price are agreed in writing, and nothing is published without your written approval. If you paid for the audit and join within ${PLAN_AMOUNTS.auditCreditDays} days, the ${auditPrice} comes off your first Managed month.`,
    },
  ];
  return (
    <Section id="our-method" labelledBy="method-title" tint>
      <p style={eyebrow}>Our method</p>
      <h2 id="method-title" style={h2}>Five steps, in order</h2>
      <ol style={{ listStyle: "none", padding: 0, margin: "2rem 0 0", display: "grid", gap: "0.9rem" }}>
        {method.map((step, i) => (
          <li key={step.title} style={{ ...card, display: "flex", gap: "1.1rem", alignItems: "flex-start" }}>
            <span aria-hidden="true" style={{ flexShrink: 0, fontFamily: mono, fontWeight: 700, fontSize: "0.95rem", color: "var(--color-on-accent)", background: "var(--color-accent)", borderRadius: 999, width: "2.5rem", height: "2.5rem", display: "inline-flex", alignItems: "center", justifyContent: "center" }}>
              {String(i + 1).padStart(2, "0")}
            </span>
            <div>
              <h3 style={{ ...h3, marginTop: "0.2rem" }}>
                <span className="sr-only">Step {i + 1}: </span>
                {step.title}
              </h3>
              <p style={body}>{step.text}</p>
            </div>
          </li>
        ))}
      </ol>
      <CtaRow href={ctaHref} />
    </Section>
  );
}

/** The homepage wording of the health tile. Health industry pages pass their own (see app/ai-visibility/for/[slug]). */
export const HEALTH_TILE_TEXT = "For registered health practitioners, we follow Australian health-advertising rules: no testimonials and no prescription-medicine terms in anything we publish for them.";

/** "Why GrowVera": six tiles. */
export function WhySection({ healthText = HEALTH_TILE_TEXT }: { healthText?: string }) {
  const why = [
    { title: "Health businesses covered properly", text: healthText },
    { title: "Nothing published without your OK", text: "We publish nothing on your website, listings or profiles unless you have approved the exact wording in writing first.", link: { href: "/terms", label: "Read the Terms" } },
    { title: "An open method", text: "How a check is defined is written down, with a worked example on a made-up business.", link: { href: "/how-we-check", label: "Read how we check" } },
    { title: "A real Sydney sole trader", text: `${LEGAL_IDENTITY.tradingName}, ABN ${LEGAL_IDENTITY.abn}, is a sole trader based in Sydney. You talk to ${SITE.founderFirstName}, the founder.` },
    { title: "No lock-in on the audit", text: "The Full Audit is a one-off price. There is no subscription and no lock-in." },
    { title: "Plain English", text: "Findings in plain words, and what to fix first, talked through on a short video call." },
  ];
  return (
    <Section id="why-growvera" labelledBy="whyus-title">
      <p style={eyebrow}>Why GrowVera</p>
      <h2 id="whyus-title" style={h2}>Plain dealing, written down</h2>
      <ul className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4" style={{ listStyle: "none", padding: 0, margin: "2rem 0 0" }}>
        {why.map((w, i) => (
          <li key={w.title} style={{ ...tile, display: "flex", flexDirection: "column" }}>
            <p style={tag}>{String(i + 1).padStart(2, "0")}</p>
            <h3 style={h3}>{w.title}</h3>
            <p style={body}>{w.text}</p>
            {w.link ? (
              <p style={{ marginTop: "auto", paddingTop: "0.8rem" }}>
                <a href={w.link.href} style={textLink}>{w.link.label}</a>
              </p>
            ) : null}
          </li>
        ))}
      </ul>
    </Section>
  );
}

/** Pricing summary: Free, Full Audit, Managed. */
export function PlansSection({ paidAudit = false }: { paidAudit?: boolean }) {
  return (
    <Section id="plans" labelledBy="plans-title" tint>
      <p style={eyebrow}>Pricing</p>
      <h2 id="plans-title" style={h2}>Three steps, priced plainly</h2>
      <p style={muted}>{paidAudit ? "The free path is a request. Managed is not sold from this website." : "The free path is a request. The audit and Managed are not sold from this website."}</p>
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4" style={{ marginTop: "2rem" }}>
        {PUBLIC_PLANS.map((plan) => (
          <article key={plan.id} style={{ ...tile, display: "flex", flexDirection: "column", border: plan.id === "audit" ? "1.5px solid var(--color-accent-border-vivid)" : tile.border }}>
            <h3 style={tag}>{plan.name}</h3>
            <p style={{ fontFamily: display, fontSize: "2.2rem", fontWeight: 900, letterSpacing: "-0.04em", lineHeight: 1.05, color: "var(--color-text)", margin: "0.6rem 0 0.2rem" }}>{planPriceLong(plan)}</p>
            <p style={{ fontSize: "0.85rem", color: "var(--color-text-muted)", margin: "0 0 0.8rem" }}>{planPriceNote(plan)}</p>
            <p style={body}>{plan.summary}</p>
            <div style={{ marginTop: "auto", paddingTop: "1.2rem" }}>
              <PlanLink plan={plan} paidAudit={paidAudit} style={{ display: "inline-flex", alignItems: "center", justifyContent: "center", width: "100%", minHeight: "2.9rem", padding: "0.75rem 1rem", borderRadius: 999, fontWeight: 700, textDecoration: "none", background: plan.id === "audit" ? "var(--color-accent)" : "transparent", color: plan.id === "audit" ? "var(--color-on-accent)" : "var(--color-accent-deep)", border: "1.5px solid var(--color-accent)" }} />
            </div>
          </article>
        ))}
      </div>
      <p style={{ ...muted, marginTop: "1.25rem" }}>{GST_LINE}</p>
      <p style={{ marginTop: "0.6rem" }}>
        <a href="/pricing" style={textLink}>Compare plans</a>
      </p>
    </Section>
  );
}
