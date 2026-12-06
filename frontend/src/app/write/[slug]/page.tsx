// Project: Inkwell
// Location: frontend/src/app/write/[slug]/page.tsx
// Purpose: The page where a writer manages one story. It reads the story's name
// from the web address, so it sits inside a Suspense boundary, which this
// version of Next.js requires.

import { Suspense } from "react";
import { StoryEditor } from "@/components/StoryEditor";
import { WriterGate } from "@/components/WriterGate";

export default function EditStoryPage() {
  return (
    <WriterGate>
      <Suspense fallback={<p className="p-8 text-stone-500">Loading...</p>}>
        <StoryEditor />
      </Suspense>
    </WriterGate>
  );
}

// Location: frontend/src/app/write/[slug]/page.tsx
// End of file: page.tsx
