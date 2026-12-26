// Project: Inkwell
// Location: frontend/src/app/opengraph-image.tsx
// Purpose: The picture shown when a link to Inkwell is shared.

import { ImageResponse } from "next/og";

export const alt = "Inkwell: where stories find their readers";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default function OpenGraphImage() {
  return new ImageResponse(
    (
      <div style={{ display: "flex", flexDirection: "column", width: "100%", height: "100%", alignItems: "center", justifyContent: "center", background: "#1c1917", color: "#fafaf9" }}>
        <div style={{ fontSize: 140 }}>Inkwell</div>
        <div style={{ fontSize: 44 }}>Where stories find their readers.</div>
      </div>
    ),
    size
  );
}
