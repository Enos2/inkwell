// Project: Inkwell
// Location: frontend/src/components/LibraryList.tsx
// Purpose: The reader's library: every story they saved, shown as books with how
// far they have read, a Continue (or Start) button, and a Remove button. People
// who are not signed in are asked to sign in.

"use client";

import Link from "next/link";
import { useState } from "react";
import { useAuth } from "@/components/AuthProvider";
import { BookCover } from "@/components/BookCover";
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
    <div className="mx-auto max-w-5xl px-4 py-12">
      <h1 className="font-serif text-4xl font-semibold sm:text-5xl">Your library</h1>

      <div className="mt-8 border-t border-stone-300 pt-8">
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
          <ul className="grid grid-cols-2 gap-x-5 gap-y-10 sm:grid-cols-3 lg:grid-cols-4">
            {library.data.library.map(({ story, progress }) => {
              // Finished chapters plus how far into the current one.
              const read = progress
                ? Math.min(100, Math.round(((progress.chapter.number - 1 + progress.position) / Math.max(1, story.chapterCount)) * 100))
                : 0;
              return (
                <li key={story.id} className="flex flex-col">
                  <Link href={`/stories/${story.slug}`} className="group">
                    <BookCover story={story} className="w-full max-w-56" />
                    <p className="mt-3 font-semibold leading-snug group-hover:underline">{story.title}</p>
                  </Link>
                  <p className="text-sm text-stone-600">{story.author.displayName}</p>
                  <progress aria-label={`${story.title}: ${read}% read`} max={100} value={read} className="mt-2 h-1.5 w-full max-w-56 accent-stone-900" />
                  <p className="text-xs text-stone-500">
                    {progress ? `Chapter ${progress.chapter.number} of ${story.chapterCount}` : "Not started"}
                  </p>
                  <div className="mt-auto flex flex-wrap gap-3 pt-3 text-sm">
                    <Link
                      href={progress ? `/stories/${story.slug}/chapters/${progress.chapter.number}` : `/stories/${story.slug}`}
                      className="rounded-md bg-stone-900 px-3 py-1.5 text-white hover:bg-stone-700"
                    >
                      {progress ? "Continue" : "Start"}
                    </Link>
                    <button type="button" onClick={() => remove(story.id)} className="underline">
                      Remove
                    </button>
                  </div>
                </li>
              );
            })}
          </ul>
        )}
      </div>
    </div>
  );
}

// Location: frontend/src/components/LibraryList.tsx
// End of file: LibraryList.tsx
