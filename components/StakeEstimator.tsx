"use client";

import { useId, useState } from "react";
import { ArrowRight } from "@phosphor-icons/react";
import {
  capacityBand,
  cleanStakeInputs,
  formatAudWhole,
  jobValueBand,
  PREFILL_EVENT,
  STAKE_DEFAULTS,
  STAKE_LIMITS,
  stakeSentences,
  type PrefillDetail,
  type StakeInputs,
} from "@/lib/stakes";

/**
 * "What could more work be worth?": the visitor's own numbers in, one plain
 * illustrative sentence out (lib/stakes.ts). Every figure is on screen and
 * editable; nothing is a measurement or a claim about the visitor's business.
 * Server-rendered with the defaults, so it reads sensibly before (or without)
 * JavaScript.
 */
export default function StakeEstimator({ formId = "check" }: { formId?: string }) {
  const uid = useId();
  const [raw, setRaw] = useState<Record<keyof StakeInputs, string>>({
    jobValue: String(STAKE_DEFAULTS.jobValue),
    moreJobs: String(STAKE_DEFAULTS.moreJobs),
    aiInTen: String(STAKE_DEFAULTS.aiInTen),
  });
  const inputs = cleanStakeInputs(raw);
  const { headline, aiLine } = stakeSentences(inputs);
  const set = (k: keyof StakeInputs) => (e: React.ChangeEvent<HTMLInputElement>) => setRaw((r) => ({ ...r, [k]: e.target.value }));
  const fid = (k: string) => `${uid}-${k}`;
  // Say which figure is in use when the typed one is blank or out of range.
  const jobValueAdjusted = String(inputs.jobValue) !== raw.jobValue.trim();

  const field: React.CSSProperties = { paddingBottom: "1rem", marginBottom: "1rem", borderBottom: "1px solid var(--color-border)" };
  const label: React.CSSProperties = { display: "flex", justifyContent: "space-between", gap: "0.75rem", alignItems: "baseline", fontSize: "0.95rem", fontWeight: 700, color: "var(--color-text)", lineHeight: 1.4, marginBottom: "0.45rem" };
  const value: React.CSSProperties = { fontFamily: "var(--font-display), system-ui, sans-serif", fontWeight: 800, fontSize: "1.05rem", color: "var(--color-accent-deep)", whiteSpace: "nowrap" };
  const hint: React.CSSProperties = { fontSize: "0.8rem", color: "var(--color-text-faint)", lineHeight: 1.5, marginTop: "0.3rem" };
  const number: React.CSSProperties = { maxWidth: "14rem" };
  const scale: React.CSSProperties = { display: "flex", justifyContent: "space-between", fontSize: "var(--step-1)", color: "var(--color-text-faint)" };

  function prefill() {
    const detail: PrefillDetail = { jobValue: jobValueBand(inputs.jobValue), capacity: capacityBand(inputs.moreJobs) };
    window.dispatchEvent(new CustomEvent(PREFILL_EVENT, { detail }));
  }

  return (
    <div className="gv-e1" style={{ padding: "clamp(1.25rem, 3vw, 1.75rem)" }} data-estimator="">
      <div style={field}>
        <label htmlFor={fid("job")} style={label}>What&apos;s a typical job worth to you?</label>
        <div style={{ display: "flex", alignItems: "center", gap: "0.5rem" }}>
          <span aria-hidden="true" style={{ fontWeight: 700, color: "var(--color-text-muted)" }}>A$</span>
          <input
            id={fid("job")}
            className="gv-field"
            style={number}
            aria-invalid={jobValueAdjusted || undefined}
            type="number"
            inputMode="numeric"
            min={STAKE_LIMITS.jobValue.min}
            max={STAKE_LIMITS.jobValue.max}
            step={STAKE_LIMITS.jobValue.step}
            value={raw.jobValue}
            onChange={set("jobValue")}
            aria-describedby={fid("job-hint")}
          />
        </div>
        <p id={fid("job-hint")} style={hint}>
          In Australian dollars, between {formatAudWhole(STAKE_LIMITS.jobValue.min)} and {formatAudWhole(STAKE_LIMITS.jobValue.max)}.
          {jobValueAdjusted ? ` Using ${formatAudWhole(inputs.jobValue)}.` : null}
        </p>
      </div>

      <div style={field}>
        <div style={label}>
          <label htmlFor={fid("jobs")}>How many more jobs a month could you take on?</label>
          <span style={value} data-out="more-jobs" aria-hidden="true">{inputs.moreJobs}</span>
        </div>
        <input
          id={fid("jobs")}
          className="gv-range"
          type="range"
          min={STAKE_LIMITS.moreJobs.min}
          max={STAKE_LIMITS.moreJobs.max}
          step={STAKE_LIMITS.moreJobs.step}
          value={raw.moreJobs}
          onChange={set("moreJobs")}
          aria-valuetext={`${inputs.moreJobs} ${inputs.moreJobs === 1 ? "job" : "jobs"} a month`}
        />
        <div style={scale} aria-hidden="true"><span>{STAKE_LIMITS.moreJobs.min}</span><span>{STAKE_LIMITS.moreJobs.max}</span></div>
      </div>

      <div style={{ marginBottom: "1.25rem" }}>
        <div style={label}>
          <label htmlFor={fid("ai")}>Out of every 10 new customers, how many do you think ask an AI assistant first?</label>
          <span style={value} data-out="ai-in-ten" aria-hidden="true">{inputs.aiInTen} in 10</span>
        </div>
        <input
          id={fid("ai")}
          className="gv-range"
          type="range"
          min={STAKE_LIMITS.aiInTen.min}
          max={STAKE_LIMITS.aiInTen.max}
          step={STAKE_LIMITS.aiInTen.step}
          value={raw.aiInTen}
          onChange={set("aiInTen")}
          aria-valuetext={`${inputs.aiInTen} in 10`}
          aria-describedby={fid("ai-hint")}
        />
        <div style={scale} aria-hidden="true"><span>{STAKE_LIMITS.aiInTen.min}</span><span>{STAKE_LIMITS.aiInTen.max}</span></div>
        <p id={fid("ai-hint")} style={hint}>Your guess. There&apos;s no reliable figure for this yet.</p>
      </div>

      <div aria-live="polite" style={{ background: "var(--paper-200)", borderLeft: "3px solid var(--color-accent)", borderRadius: "0.25rem", padding: "clamp(1rem, 2.5vw, 1.35rem)" }}>
        <p data-out="headline" style={{ fontFamily: "var(--font-display), system-ui, sans-serif", fontWeight: 700, fontSize: "var(--step-4)", color: "var(--color-text)", letterSpacing: "-0.015em", lineHeight: 1.3 }}>
          {headline}
        </p>
        <p data-out="ai-line" style={{ fontSize: "0.95rem", color: "var(--color-text-muted)", lineHeight: 1.6, marginTop: "0.6rem" }}>
          {aiLine}
        </p>
        <p style={{ fontSize: "var(--step-1)", color: "var(--ink-700)", fontWeight: 600, lineHeight: 1.5, marginTop: "0.75rem" }}>
          Illustrative estimate from the numbers you enter. Not a prediction and not a result for your business.
        </p>
      </div>
      <p style={{ fontSize: "0.95rem", color: "var(--color-text)", lineHeight: 1.6, marginTop: "1rem" }}>
        The free check records whether AI assistants name your business. With Top 3 Work you pay only once you&apos;re in the first 3 names.
      </p>

      <a href={`#${formId}`} onClick={prefill} className="gv-btn gv-btn--block" style={{ marginTop: "1rem" }}>
        Use these numbers in my request <ArrowRight size={15} weight="bold" aria-hidden="true" />
      </a>
    </div>
  );
}
