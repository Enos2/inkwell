// Project: Inkwell
// Location: frontend/src/app/stories/[slug]/chapters/[number]/layout.tsx
// Purpose: Puts the chapter number and story title on the browser tab and on
// shared links (it asks only for the story, so no chapter read is counted), and
// adds the Read aloud button.

import type { Metadata } from "next";
import { Suspense } from "react";
import { ReadAloud } from "@/components/ReadAloud";

const API_URL = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:4000/api";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string; number: string }>;
}): Promise<Metadata> {
  const { slug, number } = await params;
  let name = "Story";
  try {
    const reply = await fetch(`${API_URL}/stories/${encodeURIComponent(slug)}`, {
      signal: AbortSignal.timeout(3000),
    });
    if (reply.ok) name = ((await reply.json()) as { story: { title: string } }).story.title;
  } catch {
    // The API is unreachable: keep the plain name.
  }
  return { title: `Chapter ${number}: ${name} | Inkwell` };
}

export default function ChapterLayout({ children }: { children: React.ReactNode }) {
  return (
    <>
      {children}
      <Suspense fallback={null}>
        <ReadAloud />
      </Suspense>
    </>
  );
}
