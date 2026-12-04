// Project: Inkwell
// Location: frontend/src/app/stories/[slug]/chapters/[number]/page.tsx
// Purpose: The page for reading one chapter. It reads the story and chapter
// from the web address, so it sits inside a Suspense boundary, which this
// version of Next.js requires.

import { Suspense } from "react";
import { ChapterReader } from "@/components/ChapterReader";

export default function ChapterPage() {
  return (
    <Suspense fallback={<p className="p-8 text-stone-500">Loading...</p>}>
      <ChapterReader />
    </Suspense>
  );
}

// Location: frontend/src/app/stories/[slug]/chapters/[number]/page.tsx
// End of file: page.tsx
