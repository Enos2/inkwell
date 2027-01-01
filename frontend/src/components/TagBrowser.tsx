// Project: Inkwell
// Location: frontend/src/components/TagBrowser.tsx
// Purpose: Browse stories by tag. The chosen tag is kept in the address
// (/tags#fantasy), so it can be shared and the back button works.

"use client";

import { useSyncExternalStore } from "react";
import { StoryRow } from "@/components/StoryRow";
import { useFetch } from "@/lib/useFetch";

type Tag = { name: string; slug: string; storyCount: number };

function subscribe(onChange: () => void) {
  window.addEventListener("hashchange", onChange);
  return () => window.removeEventListener("hashchange", onChange);
}

const chosenSlug = () => window.location.hash.slice(1);

export function TagBrowser() {
  const slug = useSyncExternalStore(subscribe, chosenSlug, () => "");
  const list = useFetch<{ tags: Tag[] }>("/tags");
  const chosen = list.data?.tags.find((tag) => tag.slug === slug);

  return (
    <div className="mx-auto max-w-6xl px-4 py-12">
      <h1 className="font-serif text-4xl font-semibold sm:text-5xl">Browse by tag</h1>
      {list.error ? <p className="mt-6 text-red-700">{list.error}</p> : null}
      {list.loading ? <p className="mt-6 text-stone-500">Loading...</p> : null}
      {list.data?.tags.length === 0 ? <p className="mt-6 text-stone-500">No tags yet.</p> : null}
      <nav aria-label="Tags" className="mt-8 flex flex-wrap gap-2">
        {list.data?.tags.map((tag) => (
          <a
            key={tag.slug}
            href={`#${tag.slug}`}
            aria-current={slug === tag.slug ? "true" : undefined}
            className="rounded-full border border-stone-300 px-4 py-1.5 hover:bg-stone-100 aria-[current=true]:border-stone-900 aria-[current=true]:bg-stone-900 aria-[current=true]:text-white"
          >
            {tag.name} <span className="text-sm opacity-60">{tag.storyCount}</span>
          </a>
        ))}
      </nav>
      {chosen ? (
        <StoryRow
          key={chosen.slug}
          title={chosen.name}
          path={`/stories?tag=${encodeURIComponent(chosen.slug)}&limit=24`}
          emptyText="No stories with this tag."
        />
      ) : null}
    </div>
  );
}

// Location: frontend/src/components/TagBrowser.tsx
// End of file: TagBrowser.tsx
