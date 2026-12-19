"use client";

import { useEffect, useRef, useState } from "react";

/**
 * A fixed 16:9 brand-tint box with the post's picture inside. The box keeps its shape and tint whether or not
 * the file exists yet, so a post can ship before its picture does. When the file fails to load the picture is
 * hidden and the box stays. `alt` describes the scene in the picture, never a client or a GrowVera job.
 * Use `alt=""` for a decorative copy (the cards on the blog index).
 */
export default function HeroImage({ src, alt, priority = false, label }: { src?: string; alt: string; priority?: boolean; label?: string }) {
  const [failed, setFailed] = useState(false);
  const ref = useRef<HTMLImageElement>(null);

  // The image can fail before React attaches onError, so check once on mount as well.
  useEffect(() => {
    const img = ref.current;
    if (img && img.complete && img.naturalWidth === 0) setFailed(true);
  }, []);

  return (
    <div
      style={{
        position: "relative",
        width: "100%",
        aspectRatio: "16 / 9",
        overflow: "hidden",
        borderRadius: "var(--radius-1)",
        border: "1px solid var(--color-border)",
        background: "linear-gradient(135deg, rgba(15, 81, 50, 0.10), rgba(255, 176, 32, 0.14))",
      }}
    >
      {label && (
        <span aria-hidden="true" style={{ position: "absolute", left: "0.9rem", bottom: "0.8rem", fontSize: "0.8rem", fontWeight: 600, letterSpacing: "0.04em", textTransform: "uppercase", color: "var(--accent-brand)" }}>
          {label}
        </span>
      )}
      {src && !failed && (
        // A plain img on purpose: the picture is optional, and next/image would fail the build when the file is absent.
        // eslint-disable-next-line @next/next/no-img-element
        <img
          ref={ref}
          src={src}
          alt={alt}
          width={1600}
          height={900}
          loading={priority ? "eager" : "lazy"}
          decoding="async"
          onError={() => setFailed(true)}
          style={{ position: "absolute", inset: 0, width: "100%", height: "100%", objectFit: "cover", color: "transparent" }}
        />
      )}
    </div>
  );
}
