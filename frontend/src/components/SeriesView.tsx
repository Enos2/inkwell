// Project: Inkwell
// Location: frontend/src/components/SeriesView.tsx
// Purpose: One series and its stories in reading order.

"use client";

import { ShareButton } from "@/components/ShareButton";
import Link from "next/link";
import { useParams } from "next/navigation";
import type { SeriesReply } from "@/components/SeriesManager";
import { StoryCard } from "@/components/StoryCard";
import { useFetch } from "@/lib/useFetch";

export function SeriesView() {
  const { slug } = useParams<{ slug: string }>();
  const page = useFetch<SeriesReply>(`/series/${slug}`);

  if (page.error) return <p className="p-8 text-red-700">{page.error}</p>;
  if (!page.data) return <p className="p-8 text-stone-500">Loading...</p>;

  const { series, stories } = page.data;

  return (
    <div className="mx-auto max-w-4xl px-4 py-10">
      <h1 className="text-3xl font-bold">{series.title}</h1>
      <Link href={`/writers/${series.author.username}`} className="text-sm text-stone-500 hover:underline">
        by {series.author.displayName}
      </Link>
      {series.description ? <p className="mt-4 whitespace-pre-line">{series.description}</p> : null}
      <ShareButton title={series.title} />
      {stories.length === 0 ? (
        <p className="mt-8 text-stone-500">No stories in this series yet.</p>
      ) : (
        <ol className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {stories.map((story, index) => (
            <li key={story.id} className="flex flex-col gap-2">
              <p className="text-sm font-semibold">Part {index + 1}</p>
              <StoryCard story={story} />
            </li>
          ))}
        </ol>
      )}
    </div>
  );
}

// Location: frontend/src/components/SeriesView.tsx
// End of file: SeriesView.tsx
