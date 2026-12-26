// Project: Inkwell
// Location: frontend/src/app/robots.ts
// Purpose: Tells search engines what to index.

import type { MetadataRoute } from "next";
import { SITE_URL } from "@/lib/site";

export default function robots(): MetadataRoute.Robots {
  return {
    rules: { userAgent: "*", allow: "/", disallow: ["/admin", "/settings", "/messages", "/wallet"] },
    sitemap: `${SITE_URL}/sitemap.xml`,
  };
}
