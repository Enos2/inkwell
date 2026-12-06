// Project: Inkwell
// Location: frontend/src/app/write/[slug]/chapters/[number]/page.tsx
// Purpose: The page for editing an existing chapter. It reads the story and
// chapter number from the web address, so it sits inside a Suspense boundary,
// which this version of Next.js requires.

import { Suspense } from "react";
import { ChapterEditor } from "@/components/ChapterEditor";
import { WriterGate } from "@/components/WriterGate";

export default function EditChapterPage() {
  return (
    <WriterGate>
      <Suspense fallback={<p className="p-8 text-stone-500">Loading...</p>}>
        <ChapterEditor />
      </Suspense>
    </WriterGate>
  );
}

// Location: frontend/src/app/write/[slug]/chapters/[number]/page.tsx
// End of file: page.tsx
