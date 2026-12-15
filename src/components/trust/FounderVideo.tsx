/**
 * Founder video slot. Fails closed: while FOUNDER_VIDEO is null this renders nothing (no wrapper, no margin).
 * To fill it, see docs/design/transformation/shot-list.md. Files live under public/founder/.
 */
const FOUNDER_VIDEO: { src: string; poster: string; captions: string; durationSec: number } | null = null;

export default function FounderVideo() {
  if (!FOUNDER_VIDEO) return null;
  return (
    <section aria-label="A short video from Basem" className="gv-container" style={{ marginBlock: "var(--space-4)" }}>
      <figure style={{ margin: 0, maxWidth: "48rem" }}>
        <video controls preload="none" poster={FOUNDER_VIDEO.poster} playsInline style={{ width: "100%", height: "auto", borderRadius: "1rem", background: "var(--ink-900, #141A18)" }}>
          <source src={FOUNDER_VIDEO.src} />
          <track kind="captions" srcLang="en" label="English" src={FOUNDER_VIDEO.captions} default />
        </video>
        <figcaption style={{ marginTop: "0.5rem", fontSize: "0.95rem", color: "var(--color-text-muted)" }}>
          Basem, about {FOUNDER_VIDEO.durationSec} seconds, with captions.
        </figcaption>
      </figure>
    </section>
  );
}
