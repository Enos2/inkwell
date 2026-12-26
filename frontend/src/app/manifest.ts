// Project: Inkwell
// Location: frontend/src/app/manifest.ts
// Purpose: Lets phones add Inkwell to the home screen with its name and colours.

import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "Inkwell",
    short_name: "Inkwell",
    description: "Where stories find their readers.",
    start_url: "/",
    display: "standalone",
    background_color: "#fafaf9",
    theme_color: "#1c1917",
    icons: [{ src: "/favicon.ico", sizes: "any", type: "image/x-icon" }],
  };
}
