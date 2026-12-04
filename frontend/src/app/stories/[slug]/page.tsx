// Project: Inkwell
// Location: frontend/src/app/stories/[slug]/page.tsx
// Purpose: The page for one story. It reads the story's name from the web
// address, so it sits inside a Suspense boundary, which this version of Next.js
// requires.

import { Suspense } from "react";
import { StoryView } from "@/components/StoryView";

export default function StoryPage() {
  return (
    <Suspense fallback={<p className="p-8 text-stone-500">Loading...</p>}>
      <StoryView />
    </Suspense>
  );
}

// Location: frontend/src/app/stories/[slug]/page.tsx
// End of file: page.tsx
