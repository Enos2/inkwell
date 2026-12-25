// Project: Inkwell
// Location: frontend/src/components/TagBrowser.tsx
// Purpose: Browse stories by tag: the most used tags, and the chosen tag's stories.

"use client";

import { useState } from "react";
import { StoryRow } from "@/components/StoryRow";
import { useFetch } from "@/lib/useFetch";

type Tag = { name: string; slug: string; storyCount: number };

export function TagBrowser() {
  const [chosen, setChosen] = useState<Tag | null>(null);
  const list = useFetch<{ tags: Tag[] }>("/tags");

  return (
    <div className="mx-auto max-w-6xl px-4 py-10">
      <h1 className="text-3xl font-bold">Browse by tag</h1>
      {list.error ? <p className="mt-6 text-red-700">{list.error}</p> : null}
      {list.loading ? <p className="mt-6 text-stone-500">Loading...</p> : null}
      {list.data?.tags.length === 0 ? <p className="mt-6 text-stone-500">No tags yet.</p> : null}
      <div className="mt-6 flex flex-wrap gap-2 text-sm">
        {list.data?.tags.map((tag) => (
          <button
            key={tag.slug}
            type="button"
            aria-pressed={chosen?.slug === tag.slug}
            onClick={() => setChosen(tag)}
            className={`rounded-full px-3 py-1 ${chosen?.slug === tag.slug ? "bg-stone-900 text-white" : "bg-stone-100 hover:bg-stone-200"}`}
          >
            {tag.name} ({tag.storyCount})
          </button>
        ))}
      </div>
      {chosen ? (
        <StoryRow key={chosen.slug} title={chosen.name} path={`/stories?tag=${encodeURIComponent(chosen.slug)}&limit=24`} emptyText="No stories with this tag." />
      ) : null}
    </div>
  );
}

// Location: frontend/src/components/TagBrowser.tsx
// End of file: TagBrowser.tsx
