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
  const value: React.CSSProperties = { fontFamily: "var(--font-cabinet), Outfit, sans-serif", fontWeight: 800, fontSize: "1.05rem", color: "var(--color-accent-deep)", whiteSpace: "nowrap" };
  const hint: React.CSSProperties = { fontSize: "0.8rem", color: "var(--color-text-faint)", lineHeight: 1.5, marginTop: "0.3rem" };
  const number: React.CSSProperties = { width: "100%", maxWidth: "14rem", background: "var(--color-bg-section)", border: "1px solid var(--color-border-strong)", borderRadius: "0.75rem", padding: "0.65rem 0.85rem", color: "var(--color-text)", fontSize: "1rem" };
  const scale: React.CSSProperties = { display: "flex", justifyContent: "space-between", fontSize: "0.72rem", color: "var(--color-text-faint)" };

  function prefill() {
    const detail: PrefillDetail = { jobValue: jobValueBand(inputs.jobValue), capacity: capacityBand(inputs.moreJobs) };
    window.dispatchEvent(new CustomEvent(PREFILL_EVENT, { detail }));
  }

  return (
    <div style={{ background: "var(--color-bg-card)", border: "1px solid var(--color-border)", borderRadius: "1.25rem", padding: "clamp(1.25rem, 3vw, 1.75rem)" }} data-estimator="">
      <div style={field}>
        <label htmlFor={fid("job")} style={label}>What&apos;s a typical job worth to you?</label>
        <div style={{ display: "flex", alignItems: "center", gap: "0.5rem" }}>
          <span aria-hidden="true" style={{ fontWeight: 700, color: "var(--color-text-muted)" }}>A$</span>
          <input
            id={fid("job")}
            style={number}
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

      <div aria-live="polite" style={{ background: "var(--color-accent-card)", borderRadius: "1rem", padding: "clamp(1rem, 2.5vw, 1.35rem)" }}>
        <p data-out="headline" style={{ fontFamily: "var(--font-cabinet), Outfit, sans-serif", fontWeight: 800, fontSize: "clamp(1.2rem, 2.6vw, 1.45rem)", color: "var(--color-text)", letterSpacing: "-0.01em", lineHeight: 1.3 }}>
          {headline}
        </p>
        <p data-out="ai-line" style={{ fontSize: "0.95rem", color: "var(--color-text-muted)", lineHeight: 1.6, marginTop: "0.6rem" }}>
          {aiLine}
        </p>
        <p style={{ fontSize: "0.78rem", color: "var(--color-accent-deep)", fontWeight: 700, lineHeight: 1.5, marginTop: "0.75rem" }}>
          Illustrative estimate from the numbers you enter. Not a prediction and not a result for your business.
        </p>
      </div>
      <p style={{ fontSize: "0.95rem", color: "var(--color-text)", lineHeight: 1.6, marginTop: "1rem" }}>
        A free check looks at whether AI assistants name your business.
      </p>

      <a href={`/#${formId}`} onClick={prefill} className="inline-flex items-center justify-center gap-2" style={{ marginTop: "1rem", width: "100%", padding: "0.95rem 0.9rem", borderRadius: 999, fontSize: "0.92rem", textAlign: "center", fontWeight: 700, background: "var(--color-accent)", color: "var(--color-on-accent)", textDecoration: "none" }}>
        Check whether assistants name you <ArrowRight size={15} weight="bold" />
      </a>
    </div>
  );
}
