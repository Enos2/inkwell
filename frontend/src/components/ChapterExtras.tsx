// Project: Inkwell
// Location: frontend/src/components/ChapterExtras.tsx
// Purpose: Shows about how long a chapter takes to read, and lets the left and
// right arrow keys move to the previous and next chapters.

"use client";

import { useRouter } from "next/navigation";
import { useEffect } from "react";

const WORDS_PER_MINUTE = 230;

export function ChapterExtras({ content, previousHref, nextHref }: {
  content: string;
  previousHref: string | null;
  nextHref: string | null;
}) {
  const router = useRouter();
  const words = content.split(/\s+/).filter(Boolean).length;

  useEffect(() => {
    function onKey(event: KeyboardEvent) {
      if (event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return;
      // Arrow keys belong to whatever is being typed in or controlled.
      const target = event.target as HTMLElement;
      if (target.closest("input, textarea, select, video, [contenteditable]")) return;
      const href = event.key === "ArrowLeft" ? previousHref : event.key === "ArrowRight" ? nextHref : null;
      if (href) router.push(href);
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [previousHref, nextHref, router]);

  if (words === 0) return null;

  return (
    <p className="mt-3 text-center text-sm opacity-70">
      About {Math.max(1, Math.round(words / WORDS_PER_MINUTE))} min read
    </p>
  );
}

// Location: frontend/src/components/ChapterExtras.tsx
// End of file: ChapterExtras.tsx
