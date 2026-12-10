// Project: Inkwell
// Location: frontend/src/components/LibraryList.tsx
// Purpose: The reader's library: every story they saved, with how far they have
// read, a Continue reading (or Start reading) button, and a Remove button. People
// who are not signed in are asked to sign in.

"use client";

import Link from "next/link";
import { useState } from "react";
import { useAuth } from "@/components/AuthProvider";
import { api } from "@/lib/api";
import { useFetch } from "@/lib/useFetch";
import type { LibraryItem } from "@/lib/types";

export function LibraryList() {
  const { user, ready } = useAuth();
  const [reload, setReload] = useState(0);
  const library = useFetch<{ library: LibraryItem[]; total: number }>(
    user ? "/library?limit=50" : null,
    { reloadKey: reload, keepPrevious: true }
  );

  if (!ready) {
    return <p className="p-8 text-stone-500">Loading...</p>;
  }
  if (!user) {
    return (
      <div className="mx-auto max-w-lg px-4 py-16 text-center">
        <h1 className="text-2xl font-bold">Your library</h1>
        <p className="mt-3 text-stone-600">
          Sign in to see the stories you saved.
        </p>
        <Link
          href="/login"
          className="mt-6 inline-block rounded-lg bg-stone-900 px-5 py-2.5 text-white hover:bg-stone-700"
        >
          Sign in
        </Link>
      </div>
    );
  }

  async function remove(storyId: string) {
    await api(`/library/${storyId}`, { method: "DELETE" }).catch(() => undefined);
    setReload((current) => current + 1);
  }

  return (
    <div className="mx-auto max-w-4xl px-4 py-10">
      <h1 className="text-3xl font-bold">Your library</h1>

      <div className="mt-8">
        {library.error ? (
          <p className="text-red-700">{library.error}</p>
        ) : !library.data ? (
          <p className="text-stone-500">Loading...</p>
        ) : library.data.library.length === 0 ? (
          <div className="rounded-xl border border-dashed border-stone-300 p-10 text-center">
            <p className="text-stone-600">
              You have not saved any stories yet. Open a story and press Save to
              library.
            </p>
            <Link
              href="/stories"
              className="mt-4 inline-block rounded-lg bg-stone-900 px-5 py-2.5 text-white hover:bg-stone-700"
            >
              Find something to read
            </Link>
          </div>
        ) : (
          <ul className="divide-y divide-stone-200 rounded-xl border border-stone-200 bg-white">
            {library.data.library.map(({ story, progress }) => (
              <li
                key={story.id}
                className="flex flex-wrap items-center justify-between gap-3 px-4 py-4"
              >
                <div>
                  <Link
                    href={`/stories/${story.slug}`}
                    className="font-semibold hover:underline"
                  >
                    {story.title}
                  </Link>
                  <p className="mt-1 text-sm text-stone-500">
                    by {story.author.displayName} &middot; {story.chapterCount}{" "}
                    {story.chapterCount === 1 ? "chapter" : "chapters"}
                    {progress
                      ? ` \u00b7 you are at chapter ${progress.chapter.number} (${Math.round(progress.position * 100)}%)`
                      : ""}
                  </p>
                </div>
                <div className="flex gap-2 text-sm">
                  <Link
                    href={
                      progress
                        ? `/stories/${story.slug}/chapters/${progress.chapter.number}`
                        : `/stories/${story.slug}`
                    }
                    className="rounded-lg bg-stone-900 px-3 py-1.5 text-white hover:bg-stone-700"
                  >
                    {progress ? "Continue reading" : "Start reading"}
                  </Link>
                  <button
                    type="button"
                    onClick={() => remove(story.id)}
                    className="rounded-lg border border-stone-300 px-3 py-1.5 hover:bg-stone-100"
                  >
                    Remove
                  </button>
                </div>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}

// Location: frontend/src/components/LibraryList.tsx
// End of file: LibraryList.tsx
