// Project: Inkwell
// Location: frontend/src/components/SearchView.tsx
// Purpose: One search box for stories, writers and tags.

"use client";

import Link from "next/link";
import { useState } from "react";
import { StoryCard } from "@/components/StoryCard";
import type { StoryCardData } from "@/lib/types";
import { useFetch } from "@/lib/useFetch";

type Reply = {
  stories: StoryCardData[];
  writers: { id: string; username: string; displayName: string; followerCount: number }[];
  tags: { name: string; slug: string; storyCount: number }[];
};

export function SearchView() {
  const [text, setText] = useState("");
  const [query, setQuery] = useState("");
  const result = useFetch<Reply>(query ? `/search?q=${encodeURIComponent(query)}` : null);
  const data = result.data;

  function submit(event: React.SyntheticEvent) {
    event.preventDefault();
    setQuery(text.trim());
  }

  return (
    <div className="mx-auto max-w-5xl px-4 py-10">
      <h1 className="text-3xl font-bold">Search</h1>
      <form onSubmit={submit} className="mt-6 flex gap-2">
        <input required minLength={2} maxLength={100} type="search" aria-label="Search" placeholder="Stories, writers, tags" value={text} onChange={(event) => setText(event.target.value)} className="w-full rounded-lg border border-stone-300 bg-white px-3 py-2" />
        <button type="submit" className="rounded-lg bg-stone-900 px-5 py-2 text-white">Search</button>
      </form>

      {result.error ? <p className="mt-6 text-red-700">{result.error}</p> : null}
      {result.loading ? <p className="mt-6 text-stone-500">Searching...</p> : null}

      {data && data.stories.length + data.writers.length + data.tags.length === 0 ? (
        <p className="mt-6 text-stone-500">Nothing found.</p>
      ) : null}

      {data?.writers.length ? (
        <>
          <h2 className="mt-8 text-xl font-semibold">Writers</h2>
          <ul className="mt-3 space-y-2">
            {data.writers.map((writer) => (
              <li key={writer.id}>
                <Link href={`/writers/${writer.username}`} className="font-semibold hover:underline">{writer.displayName}</Link>{" "}
                <span className="text-sm text-stone-500">@{writer.username} &middot; followers: {writer.followerCount}</span>
              </li>
            ))}
          </ul>
        </>
      ) : null}

      {data?.tags.length ? (
        <>
          <h2 className="mt-8 text-xl font-semibold">Tags</h2>
          <div className="mt-3 flex flex-wrap gap-2 text-sm">
            {data.tags.map((tag) => (
              <button
                key={tag.slug}
                type="button"
                onClick={() => {
                  setText(tag.name);
                  setQuery(tag.name);
                }}
                className="rounded-full bg-stone-100 px-3 py-1 hover:bg-stone-200"
              >
                {tag.name} ({tag.storyCount})
              </button>
            ))}
          </div>
        </>
      ) : null}

      {data?.stories.length ? (
        <>
          <h2 className="mt-8 text-xl font-semibold">Stories</h2>
          <div className="mt-3 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {data.stories.map((story) => (
              <StoryCard key={story.id} story={story} />
            ))}
          </div>
        </>
      ) : null}
    </div>
  );
}

// Location: frontend/src/components/SearchView.tsx
// End of file: SearchView.tsx
