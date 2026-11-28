import { ImageResponse } from "next/og";

export const size = { width: 180, height: 180 };
export const contentType = "image/png";

export default function AppleIcon() {
  return new ImageResponse(
    (
      <div
        style={{
          width: 180,
          height: 180,
          background: "#0c2340",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
        }}
      >
        <div style={{ display: "flex", flexDirection: "column", alignItems: "center", width: 120 }}>
          <div
            style={{
              width: 96,
              height: 48,
              borderTop: "8px solid #8fceb0",
              borderLeft: "8px solid #8fceb0",
              borderRight: "8px solid #8fceb0",
              borderRadius: "48px 48px 0 0",
              display: "flex",
            }}
          />
          <div style={{ width: 120, height: 8, background: "#f4f7f5", display: "flex" }} />
        </div>
      </div>
    ),
    { ...size },
  );
}
