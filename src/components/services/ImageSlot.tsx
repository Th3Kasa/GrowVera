"use client";

import { useEffect, useRef, useState } from "react";

/**
 * A fixed-ratio image slot (default 3:2). The box is brand-tinted, so the page looks right with no file in place.
 * The photo is a plain <img> over the box: if the file is missing or fails to load, it is hidden and the tint shows.
 * Files live in public/images/site/ (WebP). Alt text must describe the scene honestly and never imply a client or a GrowVera job.
 * Server-rendered, so the markup is in the HTML; the client part only hides a broken image.
 */
export default function ImageSlot({
  src,
  alt,
  ratio = "3 / 2",
  priority = false,
  width = 1200,
  height = 800,
  caption,
}: {
  src: string;
  alt: string;
  ratio?: string;
  priority?: boolean;
  width?: number;
  height?: number;
  /** Optional short line shown under the image. */
  caption?: string;
}) {
  const [failed, setFailed] = useState(false);
  const ref = useRef<HTMLImageElement>(null);

  // The image may fail before React attaches onError (server-rendered markup). Check once after mount.
  useEffect(() => {
    const img = ref.current;
    if (img && img.complete && img.naturalWidth === 0) setFailed(true);
  }, []);

  const box = (
    <div
      data-image-slot={src}
      style={{
        position: "relative",
        width: "100%",
        aspectRatio: ratio,
        overflow: "hidden",
        borderRadius: "var(--radius-1, 0.75rem)",
        border: "1px solid var(--color-border)",
        background: "linear-gradient(135deg, var(--color-accent-soft) 0%, var(--color-bg-section) 100%)",
      }}
    >
      {!failed && (
        // eslint-disable-next-line @next/next/no-img-element
        <img
          ref={ref}
          src={src}
          alt={alt}
          width={width}
          height={height}
          loading={priority ? "eager" : "lazy"}
          decoding="async"
          onError={() => setFailed(true)}
          style={{ position: "absolute", inset: 0, width: "100%", height: "100%", objectFit: "cover", color: "transparent" }}
        />
      )}
    </div>
  );

  if (!caption) return box;
  return (
    <figure style={{ margin: 0 }}>
      {box}
      <figcaption data-image-caption style={{ marginTop: "0.5rem", fontSize: "0.85rem", color: "var(--color-text-muted)" }}>
        {caption}
      </figcaption>
    </figure>
  );
}
