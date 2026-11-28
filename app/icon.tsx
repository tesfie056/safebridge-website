import { ImageResponse } from "next/og";

export const size = { width: 64, height: 64 };
export const contentType = "image/png";

export default function Icon() {
  return new ImageResponse(<MarkCanvas pixels={64} />, { ...size });
}

function MarkCanvas({ pixels }: { pixels: number }) {
  const arch = Math.round(pixels * 0.42);
  return (
    <div
      style={{
        width: pixels,
        height: pixels,
        background: "#0c2340",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        borderRadius: Math.round(pixels * 0.12),
      }}
    >
      <div style={{ display: "flex", flexDirection: "column", alignItems: "center", width: arch + 12 }}>
        <div
          style={{
            width: arch,
            height: Math.round(arch / 2),
            borderTop: "3px solid #8fceb0",
            borderLeft: "3px solid #8fceb0",
            borderRight: "3px solid #8fceb0",
            borderRadius: `${arch}px ${arch}px 0 0`,
            display: "flex",
          }}
        />
        <div
          style={{
            width: arch + 12,
            height: 3,
            background: "#f4f7f5",
            display: "flex",
            marginTop: -1,
          }}
        />
      </div>
    </div>
  );
}
