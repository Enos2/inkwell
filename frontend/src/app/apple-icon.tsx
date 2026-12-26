// Project: Inkwell
// Location: frontend/src/app/apple-icon.tsx
// Purpose: The icon used when Inkwell is added to a phone's home screen.

import { ImageResponse } from "next/og";

export const size = { width: 180, height: 180 };
export const contentType = "image/png";

export default function AppleIcon() {
  return new ImageResponse(
    (
      <div style={{ display: "flex", width: "100%", height: "100%", alignItems: "center", justifyContent: "center", background: "#1c1917", color: "#fafaf9", fontSize: 120 }}>
        I
      </div>
    ),
    size
  );
}
