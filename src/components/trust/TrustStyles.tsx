/**
 * List styles for the trust pages (/about, /how-we-check, /book). Buttons use .gv-btn and .gv-btn--ghost from globals.css.
 */
const CSS = `
.gv-trust-steps{list-style:none;counter-reset:gv-step;margin:1.25rem 0 0;padding:0;display:grid;gap:.75rem}
.gv-trust-steps li{counter-increment:gv-step;display:flex;gap:.75rem;align-items:flex-start;font-size:var(--step-2);line-height:1.55;color:var(--color-text-body)}
.gv-trust-steps li::before{content:counter(gv-step);flex:none;display:grid;place-items:center;width:2rem;height:2rem;border-radius:999px;border:1.5px solid var(--accent-brand,#0F5132);color:var(--accent-brand,#0F5132);font-weight:700;font-family:var(--font-display),system-ui,sans-serif}
`;

export default function TrustStyles() {
  return <style dangerouslySetInnerHTML={{ __html: CSS }} />;
}
