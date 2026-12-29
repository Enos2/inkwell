// Project: Inkwell
// Location: frontend/src/components/StoryBrowser.tsx
// Purpose: Browse and search stories. A search box (two letters or more
// searches by title, synopsis and tag), a sort choice (newest or most read),
// popular tags to filter by, and page buttons. Everything is loaded live from
// the backend.

"use client";

import { useState } from "react";
import { StoryCard } from "@/components/StoryCard";
import { useFetch } from "@/lib/useFetch";
import type { StoryCardData } from "@/lib/types";

type Sort = "new" | "popular";

type StoriesReply = {
  stories: StoryCardData[];
  page?: number;
  total?: number;
  hasMore?: boolean;
};

export function StoryBrowser() {
  const [typed, setTyped] = useState("");
  const [query, setQuery] = useState("");
  const [sort, setSort] = useState<Sort>("new");
  const [tag, setTag] = useState<string | null>(null);
  const [page, setPage] = useState(1);

  const searching = query.trim().length >= 2;
  const path = searching
    ? `/search?q=${encodeURIComponent(query.trim())}&type=stories&limit=24`
    : `/stories?sort=${sort}&page=${page}&limit=12${
        tag ? `&tag=${encodeURIComponent(tag)}` : ""
      }`;

  const stories = useFetch<StoriesReply>(path);
  const tags = useFetch<{ tags: { name: string; slug: string }[] }>("/tags");

  function handleSearch(event: React.FormEvent) {
    event.preventDefault();
    setQuery(typed);
    setPage(1);
  }

  function chooseTag(slug: string | null) {
    setTag(slug);
    setPage(1);
  }

  return (
    <div className="mx-auto max-w-6xl px-4 py-10">
      <h1 className="text-3xl font-bold">Stories</h1>

      <form onSubmit={handleSearch} className="mt-6 flex gap-2">
        <input
          type="search"
          value={typed}
          onChange={(event) => setTyped(event.target.value)}
          placeholder="Search stories, tags..."
          className="w-full rounded-lg border border-stone-300 px-3 py-2 outline-none focus:border-stone-900"
        />
        <button
          type="submit"
          className="rounded-lg bg-stone-900 px-5 py-2 text-white hover:bg-stone-700"
        >
          Search
        </button>
      </form>

      {searching ? (
        <p className="mt-4 text-sm text-stone-600">
          Results for &ldquo;{query.trim()}&rdquo;.{" "}
          <button
            type="button"
            className="underline"
            onClick={() => {
              setTyped("");
              setQuery("");
            }}
          >
            Clear search
          </button>
        </p>
      ) : (
        <div className="mt-5 flex flex-wrap items-center gap-2 text-sm">
          <button
            type="button"
            onClick={() => {
              setSort("new");
              setPage(1);
            }}
            className={`rounded-full px-3 py-1 ${sort === "new" ? "bg-stone-900 text-white" : "bg-stone-100"}`}
          >
            Newest
          </button>
          <button
            type="button"
            onClick={() => {
              setSort("popular");
              setPage(1);
            }}
            className={`rounded-full px-3 py-1 ${sort === "popular" ? "bg-stone-900 text-white" : "bg-stone-100"}`}
          >
            Most read
          </button>
          <span className="mx-2 text-stone-300">|</span>
          <button
            type="button"
            onClick={() => chooseTag(null)}
            className={`rounded-full px-3 py-1 ${tag === null ? "bg-stone-900 text-white" : "bg-stone-100"}`}
          >
            All tags
          </button>
          {tags.data?.tags.slice(0, 12).map((item) => (
            <button
              key={item.slug}
              type="button"
              onClick={() => chooseTag(item.slug)}
              className={`rounded-full px-3 py-1 ${tag === item.slug ? "bg-stone-900 text-white" : "bg-stone-100"}`}
            >
              {item.name}
            </button>
          ))}
        </div>
      )}

      <div className="mt-8">
        {stories.loading ? (
          <p className="text-stone-500">Loading...</p>
        ) : stories.error ? (
          <p className="text-red-700">{stories.error}</p>
        ) : stories.data && stories.data.stories.length > 0 ? (
          <div className="grid grid-cols-2 gap-x-5 gap-y-8 sm:grid-cols-3 lg:grid-cols-4">
            {stories.data.stories.map((story) => (
              <StoryCard key={story.id} story={story} />
            ))}
          </div>
        ) : (
          <p className="text-stone-500">No stories found.</p>
        )}
      </div>

      {!searching && stories.data ? (
        <div className="mt-8 flex items-center justify-center gap-4 text-sm">
          <button
            type="button"
            disabled={page <= 1}
            onClick={() => setPage((current) => current - 1)}
            className="rounded-lg border border-stone-300 px-4 py-2 disabled:opacity-40"
          >
            Previous
          </button>
          <span className="text-stone-600">Page {page}</span>
          <button
            type="button"
            disabled={!stories.data.hasMore}
            onClick={() => setPage((current) => current + 1)}
            className="rounded-lg border border-stone-300 px-4 py-2 disabled:opacity-40"
          >
            Next
          </button>
        </div>
      ) : null}
    </div>
  );
}

// Location: frontend/src/components/StoryBrowser.tsx
// End of file: StoryBrowser.tsx
