import Image from "next/image";
import { PROOF } from "@/content/proof";

/** The founder photo, large (176px, above the 160px bar). Renders nothing if there is no photo. */
export default function FounderPortrait({ size = 176 }: { size?: number }) {
  const photo = PROOF.founderPhoto;
  if (!photo) return null;
  return (
    <Image
      src={photo.src}
      alt="Basem, the founder of GrowVera, smiling in a black jacket and shirt in an office"
      width={size}
      height={size}
      sizes={`${size}px`}
      priority
      style={{ borderRadius: "1rem", objectFit: "cover", width: size, height: size, maxWidth: "100%" }}
    />
  );
}
