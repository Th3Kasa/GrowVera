"use client";

import { useId, useState } from "react";
import { getStat } from "@/lib/publicStats";
import {
  cleanStakeInputs,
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
 * "What is a small lift in close rate worth to you?": the visitor's own lead numbers
 * in, their own arithmetic out (lib/stakes.ts). Inputs sit left in a compact grid;
 * the two headline results sit in a card on the right. Nothing is sent anywhere.
 * Server-rendered with the defaults, so it reads sensibly before (or without) JavaScript.
 */
export default function StakeEstimator() {
  const uid = useId();
  const solarQuotes = getStat("solarquotes-lead");
  const [preset, setPreset] = useState<string>(JOB_PRESETS[0].id);
  const [raw, setRaw] = useState<Raw>({
    jobValue: String(STAKE_DEFAULTS.jobValue),
    leads: String(STAKE_DEFAULTS.leads),
    costPerLead: String(STAKE_DEFAULTS.costPerLead),
    closeNow: String(STAKE_DEFAULTS.closeNow),
    closeTested: String(STAKE_DEFAULTS.closeTested),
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

  const label: React.CSSProperties = { display: "block", fontSize: "0.92rem", fontWeight: 700, color: "var(--color-text)", lineHeight: 1.4, marginBottom: "0.4rem" };
  const hint: React.CSSProperties = { fontSize: "0.8rem", color: "var(--color-text-muted)", lineHeight: 1.5, marginTop: "0.3rem" };
  const number: React.CSSProperties = { maxWidth: "10rem" };
  const row: React.CSSProperties = { display: "flex", alignItems: "center", gap: "0.5rem" };
  const prefix: React.CSSProperties = { fontWeight: 700, color: "var(--color-text-muted)" };
  const outRow: React.CSSProperties = { display: "flex", justifyContent: "space-between", gap: "1rem", padding: "0.45rem 0", borderBottom: "1px solid var(--color-border)", fontSize: "0.9rem", color: "var(--color-text-muted)" };
  const outValue: React.CSSProperties = { fontWeight: 700, color: "var(--color-text)", whiteSpace: "nowrap", textAlign: "right" };
  const headline: React.CSSProperties = { margin: 0, fontFamily: "var(--font-display), system-ui, sans-serif", fontWeight: 800, fontSize: "var(--step-5)", letterSpacing: "-0.025em", lineHeight: 1.1, color: "var(--color-text)" };
  const chip = (active: boolean): React.CSSProperties => ({
    fontSize: "0.85rem",
    fontWeight: 700,
    padding: "0.4rem 0.75rem",
    borderRadius: "999px",
    border: `1px solid ${active ? "var(--color-accent-deep)" : "var(--color-border)"}`,
    background: active ? "var(--color-accent-deep)" : "transparent",
    color: active ? "var(--paper-100, #fff)" : "var(--color-text)",
    cursor: "pointer",
  });

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-x-6 gap-y-6" data-estimator="">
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
            <div style={row}>
              <span aria-hidden="true" style={prefix}>A$</span>
              <input id={fid("job")} className="gv-field" style={number} type="number" inputMode="numeric" min={STAKE_LIMITS.jobValue.min} max={STAKE_LIMITS.jobValue.max} step={STAKE_LIMITS.jobValue.step} value={raw.jobValue} onChange={typedJob} aria-invalid={adjusted("jobValue") || undefined} aria-describedby={fid("job-hint")} />
            </div>
            <p id={fid("job-hint")} style={hint}>
              {preset !== "custom" ? "Starting value, replace it with your average job. " : ""}
              In Australian dollars, between {formatAudWhole(STAKE_LIMITS.jobValue.min)} and {formatAudWhole(STAKE_LIMITS.jobValue.max)}.
              {adjusted("jobValue") ? ` Using ${formatAudWhole(inputs.jobValue)}.` : null}
            </p>
          </div>

          <div>
            <label htmlFor={fid("leads")} style={label}>Leads you buy a month</label>
            <input id={fid("leads")} className="gv-field" style={number} type="number" inputMode="numeric" min={STAKE_LIMITS.leads.min} max={STAKE_LIMITS.leads.max} step={1} value={raw.leads} onChange={set("leads")} aria-invalid={adjusted("leads") || undefined} />
            {adjusted("leads") ? <p style={hint}>Using {inputs.leads}.</p> : null}
          </div>

          <div>
            <label htmlFor={fid("cpl")} style={label}>Cost per lead</label>
            <div style={row}>
              <span aria-hidden="true" style={prefix}>A$</span>
              <input id={fid("cpl")} className="gv-field" style={number} type="number" inputMode="numeric" min={STAKE_LIMITS.costPerLead.min} max={STAKE_LIMITS.costPerLead.max} step={1} value={raw.costPerLead} onChange={set("costPerLead")} aria-invalid={adjusted("costPerLead") || undefined} aria-describedby={fid("cpl-hint")} />
            </div>
            <p id={fid("cpl-hint")} style={hint}>
              Default A$60, <a href={solarQuotes.url} target="_blank" rel="noopener noreferrer" className="gv-link">SolarQuotes&apos; published price per residential solar lead</a>.
            </p>
          </div>

          <div>
            <label htmlFor={fid("now")} style={label}>Your close rate now</label>
            <div style={row}>
              <input id={fid("now")} className="gv-field" style={number} type="number" inputMode="decimal" min={STAKE_LIMITS.closeNow.min} max={STAKE_LIMITS.closeNow.max} step={STAKE_LIMITS.closeNow.step} value={raw.closeNow} onChange={set("closeNow")} aria-invalid={adjusted("closeNow") || undefined} aria-describedby={fid("now-hint")} />
              <span aria-hidden="true" style={prefix}>%</span>
            </div>
            <p id={fid("now-hint")} style={hint}>Starting value, replace it with your own close rate.</p>
          </div>

          <div>
            <label htmlFor={fid("test")} style={label}>Close rate to test</label>
            <div style={row}>
              <input id={fid("test")} className="gv-field" style={number} type="number" inputMode="decimal" min={STAKE_LIMITS.closeTested.min} max={STAKE_LIMITS.closeTested.max} step={STAKE_LIMITS.closeTested.step} value={raw.closeTested} onChange={set("closeTested")} aria-invalid={adjusted("closeTested") || undefined} aria-describedby={fid("test-hint")} />
              <span aria-hidden="true" style={prefix}>%</span>
            </div>
            <p id={fid("test-hint")} style={hint}>Starting value. Enter the rate you want to test.</p>
          </div>

          <div>
            <label htmlFor={fid("margin")} style={label}>Gross margin (optional)</label>
            <div style={row}>
              <input id={fid("margin")} className="gv-field" style={number} type="number" inputMode="decimal" min={STAKE_LIMITS.marginPct.min} max={STAKE_LIMITS.marginPct.max} step={STAKE_LIMITS.marginPct.step} value={raw.marginPct} placeholder="Blank" onChange={set("marginPct")} aria-describedby={fid("margin-hint")} />
              <span aria-hidden="true" style={prefix}>%</span>
            </div>
            <p id={fid("margin-hint")} style={hint}>Leave blank to skip the gross profit lines.</p>
          </div>
        </div>
      </div>

      <div className="lg:col-span-5" aria-live="polite" style={{ background: "var(--paper-200)", borderLeft: "3px solid var(--color-accent)", borderRadius: "0.25rem", padding: "clamp(1.1rem, 2.5vw, 1.5rem)", alignSelf: "start" }} data-out="results">
        <div style={{ paddingBottom: "0.9rem", borderBottom: "1px solid var(--color-border)" }}>
          <p style={{ margin: 0, fontSize: "0.9rem", fontWeight: 700, color: "var(--color-text)" }}>Extra installs a month</p>
          <p style={headline} data-out="extra-installs">{formatInstalls(out.extraInstalls)}</p>
        </div>
        <div style={{ padding: "0.9rem 0", borderBottom: "1px solid var(--color-border)" }}>
          <p style={{ margin: 0, fontSize: "0.9rem", fontWeight: 700, color: "var(--color-text)" }}>Extra revenue a year</p>
          <p style={headline} data-out="extra-revenue-year">{formatAudWhole(out.extraRevenuePerYear)}</p>
        </div>
        <div style={{ marginTop: "0.6rem" }}>
          <div style={outRow}><span>Lead spend a month</span><span style={outValue} data-out="lead-spend">{formatAudWhole(out.leadSpend)}</span></div>
          <div style={outRow}><span>Sales a month at {formatPercent(inputs.closeNow)}</span><span style={outValue} data-out="sales-now">{formatInstalls(out.salesNow)}</span></div>
          <div style={outRow}><span>Cost per sale now</span><span style={outValue} data-out="cost-now">{out.costPerSaleNow == null ? "Not available" : formatAudWhole(out.costPerSaleNow)}</span></div>
          <div style={outRow}><span>Sales a month at {formatPercent(inputs.closeTested)}</span><span style={outValue} data-out="sales-tested">{formatInstalls(out.salesTested)}</span></div>
          <div style={outRow}><span>Cost per sale at {formatPercent(inputs.closeTested)}</span><span style={outValue} data-out="cost-tested">{out.costPerSaleTested == null ? "Not available" : formatAudWhole(out.costPerSaleTested)}</span></div>
          <div style={outRow}><span>Extra revenue a month</span><span style={outValue} data-out="extra-revenue-month">{formatAudWhole(out.extraRevenuePerMonth)}</span></div>
          {out.extraGrossProfitPerMonth != null && out.extraGrossProfitPerYear != null ? (
            <>
              <div style={outRow}><span>Extra gross profit a month</span><span style={outValue} data-out="extra-gp-month">{formatAudWhole(out.extraGrossProfitPerMonth)}</span></div>
              <div style={{ ...outRow, borderBottom: "none" }}><span>Extra gross profit a year</span><span style={outValue} data-out="extra-gp-year">{formatAudWhole(out.extraGrossProfitPerYear)}</span></div>
            </>
          ) : null}
        </div>
        <p style={{ margin: "0.9rem 0 0", fontSize: "0.85rem", color: "var(--color-text-muted)", lineHeight: 1.55 }}>Simple arithmetic based on your inputs, not a forecast or guarantee.</p>
      </div>
    </div>
  );
}
