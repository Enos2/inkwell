// Project: Inkwell
// Location: frontend/src/components/WriteDashboard.tsx
// Purpose: The writer's home: totals across their stories, then every story
// (drafts, published and hidden) with its status, chapters and reads, a button to
// start a new story, links to edit or view each one, and a link to analytics.

"use client";

import Link from "next/link";
import { useFetch } from "@/lib/useFetch";
import type { MyStoriesReply, StoryStatus } from "@/lib/types";

const SPINES: Record<StoryStatus, string> = {
  DRAFT: "border-l-amber-700",
  PUBLISHED: "border-l-stone-900",
  HIDDEN: "border-l-red-700",
};

const STATUS_STYLES: Record<StoryStatus, string> = {
  DRAFT: "bg-amber-100 text-amber-800",
  PUBLISHED: "bg-emerald-100 text-emerald-800",
  HIDDEN: "bg-red-100 text-red-800",
};

export function WriteDashboard() {
  const mine = useFetch<MyStoriesReply>("/stories/mine?limit=50");

  const stories = mine.data?.stories ?? [];
  const totals = [
    ["Stories", stories.length],
    ["Published chapters", stories.reduce((sum, story) => sum + story.chapterCount, 0)],
    ["Reads", stories.reduce((sum, story) => sum + story.viewCount, 0)],
    ["Likes", stories.reduce((sum, story) => sum + story.likeCount, 0)],
  ] as const;

  return (
    <div className="mx-auto max-w-4xl px-4 py-12">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <h1 className="font-serif text-4xl font-semibold sm:text-5xl">Your stories</h1>
        <div className="flex gap-2">
          <Link
            href="/analytics"
            className="rounded-lg border border-stone-300 px-5 py-2.5 hover:bg-stone-100"
          >
            Analytics
          </Link>
          <Link
            href="/write/new"
            className="rounded-lg bg-stone-900 px-5 py-2.5 text-white hover:bg-stone-700"
          >
            New story
          </Link>
        </div>
      </div>

      {stories.length > 0 ? (
        <dl className="mt-8 grid grid-cols-2 gap-y-4 border-y border-stone-300 py-5 sm:grid-cols-4">
          {totals.map(([label, value]) => (
            <div key={label}>
              <dt className="text-sm text-stone-500">{label}</dt>
              <dd className="font-serif text-3xl font-semibold">{value.toLocaleString()}</dd>
            </div>
          ))}
        </dl>
      ) : null}

      <div className="mt-8">
        {mine.loading ? (
          <p className="text-stone-500">Loading...</p>
        ) : mine.error ? (
          <p className="text-red-700">{mine.error}</p>
        ) : !mine.data || mine.data.stories.length === 0 ? (
          <div className="rounded-xl border border-dashed border-stone-300 p-10 text-center">
            <p className="text-stone-600">
              You have not written anything yet. Start your first story.
            </p>
            <Link
              href="/write/new"
              className="mt-4 inline-block rounded-lg bg-stone-900 px-5 py-2.5 text-white hover:bg-stone-700"
            >
              Write a story
            </Link>
          </div>
        ) : (
          <ul className="space-y-3">
            {mine.data.stories.map((story) => (
              <li
                key={story.id}
                className={`flex flex-wrap items-center justify-between gap-3 rounded-md border border-l-4 border-stone-200 bg-white px-5 py-4 ${SPINES[story.status]}`}
              >
                <div>
                  <p className="font-serif text-xl font-semibold">{story.title}</p>
                  <p className="mt-1 text-sm text-stone-500">
                    <span
                      className={`mr-2 rounded px-2 py-0.5 text-xs ${STATUS_STYLES[story.status]}`}
                    >
                      {story.status.toLowerCase()}
                    </span>
                    {story.chapterCount}{" "}
                    {story.chapterCount === 1 ? "published chapter" : "published chapters"}{" "}
                    &middot; {story.viewCount} reads &middot; {story.likeCount}{" "}
                    {story.likeCount === 1 ? "like" : "likes"}
                  </p>
                </div>
                <div className="flex gap-2 text-sm">
                  {story.status === "PUBLISHED" ? (
                    <Link
                      href={`/stories/${story.slug}`}
                      className="rounded-lg border border-stone-300 px-3 py-1.5 hover:bg-stone-100"
                    >
                      View
                    </Link>
                  ) : null}
                  <Link
                    href={`/write/${story.slug}`}
                    className="rounded-lg bg-stone-900 px-3 py-1.5 text-white hover:bg-stone-700"
                  >
                    Edit
                  </Link>
                </div>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}

// Location: frontend/src/components/WriteDashboard.tsx
// End of file: WriteDashboard.tsx
