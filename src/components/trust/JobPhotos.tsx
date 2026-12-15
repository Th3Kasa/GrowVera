/**
 * Real job photos slot. Fails closed: while JOB_PHOTOS is empty this renders nothing (no wrapper, no margin).
 * Only real photos from real jobs. See docs/design/transformation/shot-list.md. Files live under public/jobs/.
 */
const JOB_PHOTOS: { src: string; alt: string; caption: string }[] = [];

export default function JobPhotos() {
  if (JOB_PHOTOS.length === 0) return null;
  return (
    <section aria-label="Photos from real jobs" className="gv-container" style={{ marginBlock: "var(--space-4)" }}>
      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(16rem, 1fr))", gap: "1.25rem" }}>
        {JOB_PHOTOS.map((photo) => (
          <figure key={photo.src} style={{ margin: 0 }}>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={photo.src} alt={photo.alt} loading="lazy" style={{ width: "100%", height: "auto", borderRadius: "1rem" }} />
            <figcaption style={{ marginTop: "0.5rem", fontSize: "0.95rem", color: "var(--color-text-muted)" }}>{photo.caption}</figcaption>
          </figure>
        ))}
      </div>
    </section>
  );
}
