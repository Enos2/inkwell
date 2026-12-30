// Project: Inkwell
// Location: frontend/src/components/StoryRow.tsx
// Purpose: A titled shelf of story cards that loads its own stories from the
// backend. It shows blank books while loading, and a message when there is an
// error or nothing to show.

"use client";

import Link from "next/link";
import { StoryCard } from "@/components/StoryCard";
import { useFetch } from "@/lib/useFetch";
import type { StoryCardData } from "@/lib/types";

const SHELF = "grid grid-cols-2 gap-x-5 gap-y-8 sm:grid-cols-3 lg:grid-cols-4";

type Reply = {
  stories?: StoryCardData[];
  items?: { story: StoryCardData }[];
};

export function StoryRow({
  title,
  path,
  emptyText,
}: {
  title: string;
  path: string;
  emptyText: string;
}) {
  const { data, error, loading } = useFetch<Reply>(path);

  // Most addresses answer with "stories"; the latest updates answer with "items".
  const stories: StoryCardData[] =
    data?.stories ?? data?.items?.map((item) => item.story) ?? [];

  return (
    <section className="mt-14">
      <h2 className="mb-5 border-b border-stone-300 pb-2 text-2xl font-semibold">{title}</h2>
      {loading ? (
        <div role="status" className={SHELF}>
          <span className="sr-only">Loading stories</span>
          {[0, 1, 2, 3].map((place) => (
            <div key={place} aria-hidden="true" className="aspect-[2/3] w-full max-w-56 animate-pulse rounded-r-md rounded-l-sm bg-stone-200 motion-reduce:animate-none" />
          ))}
        </div>
      ) : error ? (
        <p className="text-red-700">{error}</p>
      ) : stories.length === 0 ? (
        <div className="rounded-md border border-dashed border-stone-300 p-8 text-center">
          <p className="text-stone-600">{emptyText}</p>
          <Link href="/write" className="mt-3 inline-block font-semibold underline">
            Write a story
          </Link>
        </div>
      ) : (
        <div className={SHELF}>
          {stories.map((story) => (
            <StoryCard key={story.id} story={story} />
          ))}
        </div>
      )}
    </section>
  );
}

// Location: frontend/src/components/StoryRow.tsx
// End of file: StoryRow.tsx
