// Project: Inkwell
// Location: frontend/src/app/sitemap.ts
// Purpose: The main public pages, for search engines.

import type { MetadataRoute } from "next";
import { SITE_URL } from "@/lib/site";

export default function sitemap(): MetadataRoute.Sitemap {
  return ["", "/stories", "/help", "/guidelines", "/terms", "/privacy"].map((path) => ({
    url: `${SITE_URL}${path}`,
  }));
}
