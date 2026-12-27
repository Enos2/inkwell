// Project: Inkwell
// Location: frontend/src/components/ContinueBanner.tsx
// Purpose: On the home page, a signed-in reader's most recent story with a
// button back to their chapter. Shows nothing otherwise.

"use client";

import Link from "next/link";
import { useAuth } from "@/components/AuthProvider";
import { useFetch } from "@/lib/useFetch";

type Reply = {
  items: { story: { title: string; slug: string }; progress: { chapter: { number: number } } }[];
};

export function ContinueBanner() {
  const { user } = useAuth();
  const recent = useFetch<Reply>(user ? "/progress?limit=1" : null);
  const item = user ? recent.data?.items[0] : undefined;
  if (!item) return null;

  return (
    <aside aria-label="Continue reading" className="mb-10 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-stone-200 bg-white p-4">
      <p>
        <span className="block text-sm text-stone-500">Pick up where you left off</span>
        <span className="font-semibold">
          {item.story.title}, chapter {item.progress.chapter.number}
        </span>
      </p>
      <Link href={`/stories/${item.story.slug}/chapters/${item.progress.chapter.number}`} className="rounded-lg bg-stone-900 px-5 py-2.5 text-white">
        Resume
      </Link>
    </aside>
  );
}

// Location: frontend/src/components/ContinueBanner.tsx
// End of file: ContinueBanner.tsx
