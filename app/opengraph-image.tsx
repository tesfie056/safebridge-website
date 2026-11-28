import { ImageResponse } from "next/og";

export const alt =
  "SafeBridge Transit LLC. Transportation management software based in Philadelphia, Pennsylvania.";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default function OpenGraphImage() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          background: "#0c2340",
          color: "#f4f7f5",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          padding: "72px",
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: 16 }}>
          <div style={{ width: 36, height: 4, background: "#8fceb0", display: "flex" }} />
          <div style={{ fontSize: 28, letterSpacing: 2 }}>SAFEBRIDGE TRANSIT LLC</div>
        </div>
        <div style={{ display: "flex", flexDirection: "column", gap: 16, maxWidth: 860 }}>
          <div style={{ fontSize: 68, lineHeight: 1.05 }}>
            Software for student and medical transportation.
          </div>
        </div>
        <div style={{ fontSize: 28, color: "#d5e0ea" }}>Philadelphia, Pennsylvania</div>
      </div>
    ),
    { ...size },
  );
}
