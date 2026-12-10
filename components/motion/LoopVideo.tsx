import type { CSSProperties } from "react";

/**
 * A decorative character loop. The server HTML holds only the poster, so visitors without
 * JavaScript, or who ask for reduced motion, see a still frame. MotionScript attaches the
 * WebM/MP4 sources when the loop nears the viewport, plays the most visible loop on the
 * screen and pauses the rest. Files live in public/motion/<name>.{webp,webm,mp4}.
 */
export default function LoopVideo({
  name,
  ratio = "16 / 9",
  className,
  style,
}: {
  name: string;
  ratio?: string;
  className?: string;
  style?: CSSProperties;
}) {
  const base = `/motion/${name}`;
  return (
    <div className={["gv-loop", className].filter(Boolean).join(" ")} style={{ aspectRatio: ratio, ...style }} aria-hidden="true">
      <video
        data-loop=""
        data-webm={`${base}.webm`}
        data-mp4={`${base}.mp4`}
        poster={`${base}.webp`}
        muted
        loop
        playsInline
        preload="none"
        disablePictureInPicture
        tabIndex={-1}
      />
    </div>
  );
}
