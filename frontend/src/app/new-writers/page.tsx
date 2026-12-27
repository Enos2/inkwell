// Project: Inkwell
// Location: frontend/src/app/new-writers/page.tsx
// Purpose: Writers to discover: the people behind this week's trending stories
// (/new-writers).

"use client";

import Link from "next/link";
import type { StoryCardData } from "@/lib/types";
import { useFetch } from "@/lib/useFetch";

export default function WritersPage() {
  const trending = useFetch<{ stories: StoryCardData[] }>("/discover/trending?limit=24");
  // One card for each writer, however many of their stories are trending.
  const writers = [...new Map((trending.data?.stories ?? []).map((story) => [story.author.username, story])).values()];

  return (
    <div className="mx-auto max-w-4xl px-4 py-10">
      <h1 className="text-3xl font-bold">Writers to discover</h1>
      {trending.error ? <p className="mt-6 text-red-700">{trending.error}</p> : null}
      {trending.data && writers.length === 0 ? <p className="mt-6 text-stone-500">No writers to show yet.</p> : null}
      <ul className="mt-6 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {writers.map((story) => (
          <li key={story.author.username}>
            <Link href={`/writers/${story.author.username}`} className="block rounded-xl border border-stone-200 bg-white p-4 hover:shadow-md">
              <span className="block font-semibold">{story.author.displayName}</span>
              <span className="text-sm text-stone-500">Wrote {story.title}</span>
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}
