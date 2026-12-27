// Project: Inkwell
// Location: frontend/src/app/sitemap.ts
// Purpose: The public pages and published stories, for search engines.

import type { MetadataRoute } from "next";
import { readPublic } from "@/lib/shareData";
import { SITE_URL } from "@/lib/site";

const PAGES = [
  "",
  "/stories",
  "/discover",
  "/tags",
  "/challenges",
  "/about",
  "/help",
  "/contact",
  "/safety",
  "/guidelines",
  "/copyright",
  "/writing-guide",
  "/terms",
  "/privacy",
];
const MAX_PAGES = 20;

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const paths = [...PAGES];
  for (let page = 1; page <= MAX_PAGES; page++) {
    const reply = await readPublic<{ stories: { slug: string }[] }>(`/stories?page=${page}&limit=50`);
    if (!reply) break;
    paths.push(...reply.stories.map((story) => `/stories/${story.slug}`));
    if (reply.stories.length < 50) break;
  }
  return paths.map((path) => ({ url: `${SITE_URL}${path}` }));
}
