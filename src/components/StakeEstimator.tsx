"use client";

import { useId, useState } from "react";
import { getStat } from "@/lib/publicStats";
import {
  cleanStakeInputs,
  COLD_PRESETS,
  estimateStakes,
  formatAudWhole,
  formatInstalls,
  formatPercent,
  JOB_PRESETS,
  STAKE_DEFAULTS,
  STAKE_LIMITS,
  type StakeInputs,
} from "@/lib/stakes";

type Raw = Record<keyof StakeInputs, string>;

/**
 * "What are leads that go cold worth to you?": the visitor's own lead numbers in,
 * their own arithmetic out (src/lib/stakes.ts). The leak is one input they recognise,
 * the share of leads that go cold, not a second close rate to guess. Inputs sit left in an even two-column
 * grid with $ and % inside the fields; the results, and the next step (`cta`), sit in a card on the right.
 * Nothing is sent anywhere.
 * Server-rendered with the defaults, so it reads sensibly before (or without) JavaScript.
 */
/** `onBand`: the results sit on the dark-green calculator band (redesign, Dec 2026), so they use a translucent panel and white text. */
export default function StakeEstimator({ cta, onBand = false }: { cta?: { href: string; label: string }; onBand?: boolean } = {}) {
  const uid = useId();
  const solarQuotes = getStat("solarquotes-lead");
  const [preset, setPreset] = useState<string>(JOB_PRESETS[0].id);
  const [raw, setRaw] = useState<Raw>({
    jobValue: String(STAKE_DEFAULTS.jobValue),
    leads: String(STAKE_DEFAULTS.leads),
    costPerLead: String(STAKE_DEFAULTS.costPerLead),
    closeRate: String(STAKE_DEFAULTS.closeRate),
    coldPct: String(STAKE_DEFAULTS.coldPct),
    marginPct: "",
  });
  const inputs = cleanStakeInputs(raw);
  const out = estimateStakes(raw);
  const fid = (k: string) => `${uid}-${k}`;
  const set = (k: keyof Raw) => (e: React.ChangeEvent<HTMLInputElement>) => setRaw((r) => ({ ...r, [k]: e.target.value }));
  const choosePreset = (id: string, jobValue: number | null) => {
    setPreset(id);
    if (jobValue != null) setRaw((r) => ({ ...r, jobValue: String(jobValue) }));
  };
  const typedJob = (e: React.ChangeEvent<HTMLInputElement>) => {
    setPreset("custom");
    set("jobValue")(e);
  };
  const adjusted = (k: keyof Exclude<Raw, "marginPct">) => String(inputs[k]) !== raw[k].trim();

  const label: React.CSSProperties = { display: "block", fontSize: "0.92rem", fontWeight: 600, color: "var(--color-text)", lineHeight: 1.4, marginBottom: "0.45rem" };
  const hint: React.CSSProperties = { fontSize: "0.8rem", color: "var(--color-text-muted)", lineHeight: 1.5, marginTop: "0.35rem" };
  const ink = onBand ? "#fff" : "var(--color-text)";
  const soft = onBand ? "var(--color-on-dark-92)" : "var(--color-text-muted)";
  const rule = onBand ? "1px solid rgba(255,255,255,0.18)" : "1px solid var(--color-border)";
  const outRow: React.CSSProperties = { display: "flex", justifyContent: "space-between", gap: "1rem", padding: "0.45rem 0", borderBottom: rule, fontSize: "0.88rem", color: soft };
  const outValue: React.CSSProperties = { fontWeight: 600, color: ink, whiteSpace: "nowrap", textAlign: "right" };
  const headline: React.CSSProperties = { margin: "0.2rem 0 0", fontFamily: "var(--font-display), system-ui, sans-serif", fontWeight: 700, fontSize: "var(--step-5)", letterSpacing: "-0.01em", lineHeight: 1.05, color: ink };
  const panel: React.CSSProperties = onBand
    ? { background: "rgba(255,255,255,0.07)", border: "1px solid rgba(255,255,255,0.2)", borderRadius: "var(--radius-1)", padding: "clamp(1.25rem, 3vw, 1.75rem)" }
    : { background: "var(--color-bg-card)", border: "1px solid var(--color-border-strong)", borderTop: "3px solid var(--color-accent)", borderRadius: "var(--radius-1)", padding: "clamp(1.25rem, 3vw, 1.75rem)" };
  const chip = (active: boolean): React.CSSProperties => ({
    fontSize: "0.85rem",
    fontWeight: 600,
    padding: "0.4rem 0.8rem",
    borderRadius: "999px",
    border: `1px solid ${active ? "var(--color-accent-deep)" : "var(--color-border-strong)"}`,
    background: active ? "var(--color-accent-deep)" : "var(--color-bg-card)",
    color: active ? "#fff" : "var(--color-text)",
    cursor: "pointer",
  });

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch" data-estimator="">
      <div className="lg:col-span-7 gv-e1" style={{ padding: "clamp(1.25rem, 3vw, 1.75rem)" }}>
        <span style={label}>What is the job worth to you?</span>
        <div role="group" aria-label="Job type" style={{ display: "flex", flexWrap: "wrap", gap: "0.5rem", marginBottom: "1rem" }}>
          {JOB_PRESETS.map((p) => (
            <button key={p.id} type="button" aria-pressed={preset === p.id} style={chip(preset === p.id)} onClick={() => choosePreset(p.id, p.jobValue)}>
              {p.label}
            </button>
          ))}
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-6 gap-y-5">
          <div>
            <label htmlFor={fid("job")} style={label}>Average job value</label>
            <div className="gv-adorn gv-adorn--pre" data-adorn="$">
              <input id={fid("job")} className="gv-field tnum" type="number" inputMode="numeric" min={STAKE_LIMITS.jobValue.min} max={STAKE_LIMITS.jobValue.max} step={STAKE_LIMITS.jobValue.step} value={raw.jobValue} onChange={typedJob} aria-invalid={adjusted("jobValue") || undefined} aria-describedby={fid("job-hint")} />
            </div>
            <p id={fid("job-hint")} style={hint}>
              {preset !== "custom" ? "Starting value, replace it with your average job. " : ""}
              {adjusted("jobValue") ? ` Using ${formatAudWhole(inputs.jobValue)}.` : null}
            </p>
          </div>

          <div>
            <label htmlFor={fid("leads")} style={label}>Leads you buy a month</label>
            <input id={fid("leads")} className="gv-field tnum" type="number" inputMode="numeric" min={STAKE_LIMITS.leads.min} max={STAKE_LIMITS.leads.max} step={1} value={raw.leads} onChange={set("leads")} aria-invalid={adjusted("leads") || undefined} />
            {adjusted("leads") ? <p style={hint}>Using {inputs.leads}.</p> : null}
          </div>

          <div>
            <label htmlFor={fid("cpl")} style={label}>Cost per lead</label>
            <div className="gv-adorn gv-adorn--pre" data-adorn="$">
              <input id={fid("cpl")} className="gv-field tnum" type="number" inputMode="numeric" min={STAKE_LIMITS.costPerLead.min} max={STAKE_LIMITS.costPerLead.max} step={1} value={raw.costPerLead} onChange={set("costPerLead")} aria-invalid={adjusted("costPerLead") || undefined} aria-describedby={fid("cpl-hint")} />
            </div>
            <p id={fid("cpl-hint")} style={hint}>
              Default $60, <a href={solarQuotes.url} target="_blank" rel="noopener noreferrer" className="gv-link">SolarQuotes&apos; published price per residential solar lead</a>.
            </p>
          </div>

          <div>
            <label htmlFor={fid("close")} style={label}>Close rate on leads you quote</label>
            <div className="gv-adorn gv-adorn--post" data-adorn="%">
              <input id={fid("close")} className="gv-field tnum" type="number" inputMode="decimal" min={STAKE_LIMITS.closeRate.min} max={STAKE_LIMITS.closeRate.max} step={STAKE_LIMITS.closeRate.step} value={raw.closeRate} onChange={set("closeRate")} aria-invalid={adjusted("closeRate") || undefined} aria-describedby={fid("close-hint")} />
            </div>
            <p id={fid("close-hint")} style={hint}>Starting value, replace it with your own close rate.</p>
          </div>

          <div>
            <label htmlFor={fid("cold")} style={label}>Leads that go cold</label>
            <div className="gv-adorn gv-adorn--post" data-adorn="%">
              <input id={fid("cold")} className="gv-field tnum" type="number" inputMode="decimal" min={STAKE_LIMITS.coldPct.min} max={STAKE_LIMITS.coldPct.max} step={STAKE_LIMITS.coldPct.step} value={raw.coldPct} onChange={set("coldPct")} aria-invalid={adjusted("coldPct") || undefined} aria-describedby={fid("cold-hint")} />
            </div>
            <div role="group" aria-label="Cold-lead quick picks" style={{ display: "flex", flexWrap: "wrap", gap: "0.4rem", marginTop: "0.5rem" }}>
              {COLD_PRESETS.map((v) => (
                <button key={v} type="button" aria-pressed={inputs.coldPct === v} style={chip(inputs.coldPct === v)} onClick={() => setRaw((r) => ({ ...r, coldPct: String(v) }))}>
                  {v}%
                </button>
              ))}
            </div>
            <p id={fid("cold-hint")} style={hint}>Not called back, never quoted, or never followed up.</p>
          </div>

          <div>
            <label htmlFor={fid("margin")} style={label}>Gross margin (optional)</label>
            <div className="gv-adorn gv-adorn--post" data-adorn="%">
              <input id={fid("margin")} className="gv-field tnum" type="number" inputMode="decimal" min={STAKE_LIMITS.marginPct.min} max={STAKE_LIMITS.marginPct.max} step={STAKE_LIMITS.marginPct.step} value={raw.marginPct} placeholder="e.g. 35" onChange={set("marginPct")} aria-describedby={fid("margin-hint")} />
            </div>
            <p id={fid("margin-hint")} style={hint}>Blank skips the gross profit lines.</p>
          </div>
        </div>
      </div>

      <div className="lg:col-span-5 tnum flex flex-col" aria-live="polite" style={panel} data-out="results">
        <div style={{ paddingBottom: "0.9rem", borderBottom: rule }}>
          <p style={{ margin: 0, fontSize: "0.9rem", fontWeight: 700, color: ink }}>Spent on leads that go cold, a year</p>
          <p style={headline} data-out="cold-spend-year">{formatAudWhole(out.coldSpendPerYear)}</p>
        </div>
        <div style={{ padding: "0.9rem 0", borderBottom: rule }}>
          <p style={{ margin: 0, fontSize: "0.9rem", fontWeight: 700, color: ink }} data-out="headline-label">
            {out.coldGrossProfitPerYear == null ? "What those leads were worth, a year" : "Gross profit those leads were worth, a year"}
          </p>
          <p style={headline} data-out="headline-value">{formatAudWhole(out.coldGrossProfitPerYear ?? out.coldRevenuePerYear)}</p>
        </div>
        <div style={{ marginTop: "0.6rem" }}>
          <div style={outRow}><span>Lead spend a month</span><span style={outValue} data-out="lead-spend">{formatAudWhole(out.leadSpend)}</span></div>
          <div style={outRow}><span>Cost per sale now</span><span style={outValue} data-out="cost-now">{out.costPerSaleNow == null ? "Not available" : formatAudWhole(out.costPerSaleNow)}</span></div>
          <div style={outRow}><span>Cost per sale, every lead followed up</span><span style={outValue} data-out="cost-all-worked">{out.costPerSaleAllWorked == null ? "Not available" : formatAudWhole(out.costPerSaleAllWorked)}</span></div>
          <div style={outRow}><span>Leads going cold a month</span><span style={outValue} data-out="cold-leads">{formatInstalls(out.coldLeads)}</span></div>
          <div style={outRow}><span>Spent on them a month</span><span style={outValue} data-out="cold-spend-month">{formatAudWhole(out.coldSpendPerMonth)}</span></div>
          <div style={outRow}><span>Jobs they would win at {formatPercent(inputs.closeRate)}, a month</span><span style={outValue} data-out="cold-jobs">{formatInstalls(out.coldJobs)}</span></div>
          <div style={outRow}><span>Their revenue, a month</span><span style={outValue} data-out="cold-revenue-month">{formatAudWhole(out.coldRevenuePerMonth)}</span></div>
          <div style={out.coldGrossProfitPerMonth == null ? { ...outRow, borderBottom: "none" } : outRow}><span>Their revenue, a year</span><span style={outValue} data-out="cold-revenue-year">{formatAudWhole(out.coldRevenuePerYear)}</span></div>
          {out.coldGrossProfitPerMonth != null ? (
            <div style={{ ...outRow, borderBottom: "none" }}><span>Gross profit from those jobs, a month</span><span style={outValue} data-out="cold-gp-month">{formatAudWhole(out.coldGrossProfitPerMonth)}</span></div>
          ) : null}
        </div>
        <p style={{ margin: "0.9rem 0 0", fontSize: "0.85rem", color: soft, lineHeight: 1.55 }}>Simple arithmetic based on your inputs, not a forecast.</p>
        {cta ? (
          <div className="mt-auto" style={{ paddingTop: "1.25rem" }}>
            <a href={cta.href} className="gv-btn gv-btn--block">
              {cta.label}
              <svg width="15" height="15" viewBox="0 0 256 256" aria-hidden="true" fill="currentColor"><path d="M221.66 133.66l-72 72a8 8 0 0 1-11.32-11.32L196.69 136H40a8 8 0 0 1 0-16h156.69l-58.35-58.34a8 8 0 0 1 11.32-11.32l72 72a8 8 0 0 1 0 11.32z" /></svg>
            </a>
          </div>
        ) : null}
      </div>
    </div>
  );
}
