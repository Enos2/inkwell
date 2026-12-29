// Project: Inkwell
// Location: frontend/src/components/StoryRow.tsx
// Purpose: A titled row of story cards that loads its own stories from the
// backend, with a loading message, an error message and an empty message. The
// home page uses it three times (featured, trending and latest).

"use client";

import { StoryCard } from "@/components/StoryCard";
import { useFetch } from "@/lib/useFetch";
import type { StoryCardData } from "@/lib/types";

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
        <p className="text-stone-500">Loading...</p>
      ) : error ? (
        <p className="text-red-700">{error}</p>
      ) : stories.length === 0 ? (
        <p className="text-stone-500">{emptyText}</p>
      ) : (
        <div className="grid grid-cols-2 gap-x-5 gap-y-8 sm:grid-cols-3 lg:grid-cols-4">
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
