import { ImageResponse } from "next/og";

export const size = { width: 180, height: 180 };
export const contentType = "image/png";

export default function AppleIcon() {
  return new ImageResponse(
    (
      <div
        style={{
          background: "#1A5C3A",
          width: "100%",
          height: "100%",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
        }}
      >
        <svg width="180" height="180" viewBox="0 0 32 32">
          <path
            d="M16 27 L16 13"
            stroke="white"
            strokeWidth="2.5"
            strokeLinecap="round"
          />
          <path d="M16 20 C16 20 9 17 9 10 C13 9 17 15 16 20Z" fill="white" />
          <path d="M16 15 C16 15 23 12 23 5 C19 5 15 10 16 15Z" fill="white" />
        </svg>
      </div>
    ),
    { ...size }
  );
}
