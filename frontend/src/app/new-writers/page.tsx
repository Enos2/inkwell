// Project: Inkwell
// Location: frontend/src/app/new-writers/page.tsx
// Purpose: Writers to discover: the people behind this week's trending stories
// (/new-writers).

"use client";

import Link from "next/link";
import type { StoryCardData } from "@/lib/types";
import { useFetch } from "@/lib/useFetch";

const COLOURS = ["#1f3a5f", "#5b2333", "#1e4d45", "#463866", "#6b4a1f"];

export default function WritersPage() {
  const trending = useFetch<{ stories: StoryCardData[] }>("/discover/trending?limit=24");
  // One card for each writer, with their highest trending story.
  const writers = new Map<string, StoryCardData>();
  for (const story of trending.data?.stories ?? []) {
    if (!writers.has(story.author.username)) writers.set(story.author.username, story);
  }

  return (
    <div className="mx-auto max-w-4xl px-4 py-12">
      <h1 className="font-serif text-4xl font-semibold sm:text-5xl">Writers to discover</h1>
      <p className="mt-3 text-stone-600">The people behind this week&apos;s trending stories.</p>
      {trending.error ? <p className="mt-6 text-red-700">{trending.error}</p> : null}
      {trending.loading ? <p className="mt-6 text-stone-500">Loading...</p> : null}
      {trending.data && writers.size === 0 ? <p className="mt-6 text-stone-500">No writers to show yet.</p> : null}
      <ul className="mt-8 grid gap-4 sm:grid-cols-2">
        {[...writers.values()].map((story, index) => (
          <li key={story.author.username}>
            <Link href={`/writers/${story.author.username}`} className="flex h-full items-center gap-4 rounded-md border border-stone-200 bg-white p-5 hover:shadow-md">
              <span
                aria-hidden="true"
                className="flex h-14 w-14 shrink-0 items-center justify-center rounded-full font-serif text-2xl text-white"
                style={{ backgroundColor: COLOURS[index % COLOURS.length] }}
              >
                {[...story.author.displayName][0]?.toUpperCase()}
              </span>
              <span>
                <span className="block font-serif text-xl font-semibold">{story.author.displayName}</span>
                <span className="text-sm text-stone-500">Wrote {story.title}</span>
              </span>
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}
