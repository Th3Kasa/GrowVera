"use client";

import { useId, useState } from "react";
import { ArrowRight } from "@phosphor-icons/react";
import {
  capacityBand,
  cleanStakeInputs,
  estimateStakes,
  formatAudWhole,
  formatJobs,
  jobValueBand,
  NOT_SURE_NAMED_SHARE,
  PREFILL_EVENT,
  STAKE_DEFAULTS,
  STAKE_LIMITS,
  type PrefillDetail,
  type StakeInputs,
} from "@/lib/stakes";

/**
 * "What's at stake": the visitor's own numbers in, an illustrative estimate
 * out (lib/stakes.ts). Every assumption is on screen and editable; nothing is
 * a measurement or a claim about the visitor's business. Server-rendered with
 * the defaults, so it reads sensibly before (or without) JavaScript.
 */
export default function StakeEstimator({ formId = "check" }: { formId?: string }) {
  const uid = useId();
  const [raw, setRaw] = useState<Record<keyof StakeInputs, string>>({
    jobValue: String(STAKE_DEFAULTS.jobValue),
    jobsPerMonth: String(STAKE_DEFAULTS.jobsPerMonth),
    aiShare: String(STAKE_DEFAULTS.aiShare),
    namedShare: String(STAKE_DEFAULTS.namedShare),
  });
  const [notSure, setNotSure] = useState(true);
  const inputs = cleanStakeInputs({ ...raw, namedShare: notSure ? NOT_SURE_NAMED_SHARE : raw.namedShare });
  const out = estimateStakes(inputs);
  const set = (k: keyof StakeInputs) => (e: React.ChangeEvent<HTMLInputElement>) => setRaw((r) => ({ ...r, [k]: e.target.value }));
  const fid = (k: string) => `${uid}-${k}`;

  const label: React.CSSProperties = { display: "flex", justifyContent: "space-between", gap: "0.75rem", alignItems: "baseline", fontSize: "0.85rem", fontWeight: 600, color: "var(--color-text)", marginBottom: "0.3rem" };
  const value: React.CSSProperties = { fontFamily: "var(--font-cabinet), Outfit, sans-serif", fontWeight: 800, color: "var(--color-accent-deep)", whiteSpace: "nowrap" };
  const hint: React.CSSProperties = { fontSize: "0.75rem", color: "var(--color-text-faint)", lineHeight: 1.5, marginTop: "0.2rem" };
  const number: React.CSSProperties = { width: "100%", background: "var(--color-bg-section)", border: "1px solid var(--color-border-strong)", borderRadius: "0.75rem", padding: "0.65rem 0.85rem", color: "var(--color-text)", fontSize: "0.95rem" };
  const resultLabel: React.CSSProperties = { fontSize: "0.72rem", textTransform: "uppercase", letterSpacing: "0.12em", fontWeight: 700, color: "var(--color-text-faint)", marginBottom: "0.2rem" };
  const big: React.CSSProperties = { fontFamily: "var(--font-cabinet), Outfit, sans-serif", fontWeight: 900, fontSize: "clamp(1.35rem, 3vw, 1.7rem)", color: "var(--color-text)", letterSpacing: "-0.02em", lineHeight: 1.1 };

  function prefill() {
    const detail: PrefillDetail = { jobValue: jobValueBand(inputs.jobValue), capacity: capacityBand(inputs.jobsPerMonth) };
    window.dispatchEvent(new CustomEvent(PREFILL_EVENT, { detail }));
  }

  return (
    <div style={{ background: "var(--color-bg-card)", border: "1px solid var(--color-border)", borderRadius: "1.25rem", padding: "clamp(1.25rem, 3vw, 1.75rem)" }} data-estimator="">
      <p style={{ fontFamily: "var(--font-cabinet), Outfit, sans-serif", fontWeight: 800, fontSize: "1.1rem", color: "var(--color-text)", marginBottom: "0.2rem" }}>Estimate it with your numbers</p>
      <p style={{ fontSize: "0.85rem", color: "var(--color-text-muted)", lineHeight: 1.55, marginBottom: "1.1rem" }}>Change any figure. Nothing you type here is sent anywhere.</p>

      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(13rem, 1fr))", gap: "1rem 1.25rem" }}>
        <div>
          <label htmlFor={fid("job")} style={label}>Typical job value (A$)</label>
          <input id={fid("job")} style={number} type="number" inputMode="numeric" min={STAKE_LIMITS.jobValue.min} max={STAKE_LIMITS.jobValue.max} step={STAKE_LIMITS.jobValue.step} value={raw.jobValue} onChange={set("jobValue")} aria-describedby={fid("job-hint")} />
          <p id={fid("job-hint")} style={hint}>What an average new job is worth to you. Using {formatAudWhole(inputs.jobValue)}.</p>
        </div>
        <div>
          <label htmlFor={fid("jobs")} style={label}>New jobs a month</label>
          <input id={fid("jobs")} style={number} type="number" inputMode="numeric" min={STAKE_LIMITS.jobsPerMonth.min} max={STAKE_LIMITS.jobsPerMonth.max} step={STAKE_LIMITS.jobsPerMonth.step} value={raw.jobsPerMonth} onChange={set("jobsPerMonth")} aria-describedby={fid("jobs-hint")} />
          <p id={fid("jobs-hint")} style={hint}>From new customers, in a typical month. Using {formatJobs(inputs.jobsPerMonth)}.</p>
        </div>
        <div>
          <label htmlFor={fid("ai")} style={label}>
            <span>New customers who start by asking an AI assistant</span>
            <span style={value}>{inputs.aiShare}%</span>
          </label>
          <input id={fid("ai")} className="gv-range" type="range" min={STAKE_LIMITS.aiShare.min} max={STAKE_LIMITS.aiShare.max} step={STAKE_LIMITS.aiShare.step} value={raw.aiShare} onChange={set("aiShare")} aria-valuetext={`${inputs.aiShare} percent`} aria-describedby={fid("ai-hint")} />
          <p id={fid("ai-hint")} style={hint}>Your estimate. There is no reliable industry figure for this yet, so set what you believe for your customers.</p>
        </div>
        <div>
          <label htmlFor={fid("named")} style={label}>
            <span>Of those answers, how many name you</span>
            <span style={value}>{inputs.namedShare}%</span>
          </label>
          <input id={fid("named")} className="gv-range" type="range" min={STAKE_LIMITS.namedShare.min} max={STAKE_LIMITS.namedShare.max} step={STAKE_LIMITS.namedShare.step} value={notSure ? NOT_SURE_NAMED_SHARE : raw.namedShare} disabled={notSure} onChange={set("namedShare")} aria-valuetext={`${inputs.namedShare} percent`} aria-describedby={fid("named-hint")} />
          <label htmlFor={fid("notsure")} style={{ display: "flex", gap: "0.45rem", alignItems: "center", fontSize: "0.8rem", color: "var(--color-text-muted)", marginTop: "0.15rem" }}>
            <input id={fid("notsure")} type="checkbox" checked={notSure} onChange={(e) => setNotSure(e.target.checked)} />
            Not sure (assume {NOT_SURE_NAMED_SHARE}%)
          </label>
          <p id={fid("named-hint")} style={hint}>Untick to set your own figure. A free check records which businesses assistants actually name.</p>
        </div>
      </div>

      <div aria-live="polite" style={{ marginTop: "1.35rem", paddingTop: "1.25rem", borderTop: "1px solid var(--color-border)", display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(11rem, 1fr))", gap: "1rem" }}>
        <div>
          <p style={resultLabel}>Jobs a month that start with an AI question</p>
          <p style={big} data-out="ai-jobs">{formatJobs(out.aiJobsPerMonth)}</p>
        </div>
        <div>
          <p style={resultLabel}>Value of those jobs</p>
          <p style={big} data-out="ai-value">{formatAudWhole(out.aiValuePerMonth)}<span style={{ fontSize: "0.85rem", fontWeight: 600, color: "var(--color-text-muted)" }}> a month</span></p>
          <p style={{ fontSize: "0.85rem", color: "var(--color-text-muted)" }} data-out="ai-year">{formatAudWhole(out.aiValuePerYear)} a year</p>
        </div>
        <div style={{ background: "var(--color-accent-card)", borderRadius: "0.85rem", padding: "0.75rem 0.9rem" }}>
          <p style={{ ...resultLabel, color: "var(--color-accent-deep)" }}>Where another business is named instead</p>
          <p style={big} data-out="elsewhere-value">{formatAudWhole(out.elsewhereValuePerMonth)}<span style={{ fontSize: "0.85rem", fontWeight: 600, color: "var(--color-text-muted)" }}> a month</span></p>
          <p style={{ fontSize: "0.85rem", color: "var(--color-text-muted)" }} data-out="elsewhere-year">{formatAudWhole(out.elsewhereValuePerYear)} a year</p>
        </div>
      </div>
      <p style={{ fontSize: "0.82rem", color: "var(--color-text-muted)", lineHeight: 1.6, marginTop: "0.9rem" }}>
        Worked through: {formatJobs(inputs.jobsPerMonth)} new jobs a month × {inputs.aiShare}% starting with an AI question × {formatAudWhole(inputs.jobValue)} a job. If {inputs.namedShare}% of those answers name you, the rest name someone else first.
      </p>
      <p style={{ fontSize: "0.8rem", color: "var(--color-accent-deep)", fontWeight: 700, marginTop: "0.6rem" }}>
        Illustrative estimate from the numbers you enter. Not a prediction and not a result for your business.
      </p>

      <a href={`#${formId}`} onClick={prefill} className="inline-flex items-center justify-center gap-2" style={{ marginTop: "1.1rem", width: "100%", padding: "0.95rem 1.25rem", borderRadius: 999, fontSize: "0.95rem", fontWeight: 700, background: "var(--color-accent)", color: "var(--color-on-accent)", textDecoration: "none" }}>
        Check whether assistants name you <ArrowRight size={15} weight="bold" />
      </a>
    </div>
  );
}
