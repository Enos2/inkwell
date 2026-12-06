// Project: Inkwell
// Location: frontend/src/app/write/[slug]/chapters/new/page.tsx
// Purpose: The page for adding a new chapter to a story. It reads the story's
// name from the web address, so it sits inside a Suspense boundary, which this
// version of Next.js requires.

import { Suspense } from "react";
import { ChapterEditor } from "@/components/ChapterEditor";
import { WriterGate } from "@/components/WriterGate";

export default function NewChapterPage() {
  return (
    <WriterGate>
      <Suspense fallback={<p className="p-8 text-stone-500">Loading...</p>}>
        <ChapterEditor />
      </Suspense>
    </WriterGate>
  );
}

// Location: frontend/src/app/write/[slug]/chapters/new/page.tsx
// End of file: page.tsx
