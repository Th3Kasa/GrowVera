import { freeCheckLive } from "@/lib/freeCheck";
import { ImageResponse } from "next/og";

export const alt = freeCheckLive()
  ? "GrowVera: a free Scorecard for solar, battery and air-con installers. We email you a link to it."
  : "GrowVera: a free Scorecard for solar, battery and air-con installers. A request is not a finished report.";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

/** Social share card (also used for Twitter/X via summary_large_image). */
export default function OpengraphImage() {
  return new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", display: "flex", flexDirection: "column", justifyContent: "space-between", background: "#0D2A1B", padding: "72px 80px", color: "#fff", fontFamily: "sans-serif" }}>
        <div style={{ display: "flex", alignItems: "center", gap: 16 }}>
          <div style={{ width: 56, height: 56, borderRadius: 14, background: "#0A8555", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 24, fontWeight: 900 }}>GV</div>
          <div style={{ fontSize: 32, fontWeight: 800 }}>GrowVera</div>
        </div>
        <div style={{ display: "flex", flexDirection: "column" }}>
          <div style={{ fontSize: 80, fontWeight: 900, letterSpacing: -2.5, lineHeight: 1.04 }}>How many of your leads turn into installs?</div>
          <div style={{ fontSize: 34, color: "#BFE8D3", marginTop: 24 }}>{freeCheckLive() ? "A free Scorecard for installers. We email you a link to it." : "A free Scorecard for installers. A request is not a finished report."}</div>
        </div>
        <div style={{ fontSize: 26, color: "#7FD8AE" }}>Free · No logins · No promised turnaround</div>
      </div>
    ),
    { ...size },
  );
}
