// Project: Inkwell
// Location: frontend/src/components/FeedView.tsx
// Purpose: The newest published chapters from the writers you follow.

"use client";

import Link from "next/link";
import { useState } from "react";
import { useAuth } from "@/components/AuthProvider";
import { timeAgo } from "@/lib/time";
import { useFetch } from "@/lib/useFetch";

type Feed = {
  items: {
    id: string;
    number: number;
    title: string;
    publishedAt: string;
    isMembersOnly: boolean;
    story: { title: string; slug: string; author: { username: string; displayName: string } };
  }[];
  total: number;
  followingCount: number;
};

const PAGE_SIZE = 20;
const button = "rounded-lg border border-stone-300 px-3 py-1.5 text-sm hover:bg-stone-100 disabled:opacity-50";

export function FeedView() {
  const { user, ready } = useAuth();
  const [page, setPage] = useState(1);
  const feed = useFetch<Feed>(user ? `/feed?page=${page}&limit=${PAGE_SIZE}` : null, {
    keepPrevious: true,
  });

  if (!ready) return <p className="p-8 text-stone-500">Loading...</p>;
  if (!user) {
    return (
      <p className="p-8 text-center">
        <Link href="/login" className="underline">Sign in</Link> to see your feed.
      </p>
    );
  }
  if (feed.error) return <p className="p-8 text-red-700">{feed.error}</p>;
  if (!feed.data) return <p className="p-8 text-stone-500">Loading...</p>;

  const { items, total, followingCount } = feed.data;
  const lastPage = Math.max(1, Math.ceil(total / PAGE_SIZE));

  return (
    <div className="mx-auto max-w-3xl px-4 py-10">
      <h1 className="text-3xl font-bold">Following</h1>
      {items.length === 0 ? (
        <p className="mt-6 text-stone-600">
          {followingCount === 0
            ? "You are not following any writers yet. "
            : "The writers you follow have no new chapters yet. "}
          <Link href="/stories" className="underline">Browse stories</Link>
        </p>
      ) : (
        <ul className="mt-6 space-y-3">
          {items.map((item) => (
            <li key={item.id} className="rounded-xl border border-stone-200 bg-white p-4">
              <Link
                href={`/stories/${item.story.slug}/chapters/${item.number}`}
                className="font-semibold hover:underline"
              >
                {item.story.title}: {item.title}
              </Link>
              <p className="mt-1 text-sm text-stone-500">
                Chapter {item.number} by{" "}
                <Link href={`/writers/${item.story.author.username}`} className="hover:underline">
                  {item.story.author.displayName}
                </Link>{" "}
                &middot; {timeAgo(item.publishedAt)}
                {item.isMembersOnly ? " (members only)" : ""}
              </p>
            </li>
          ))}
        </ul>
      )}

      {lastPage > 1 ? (
        <div className="mt-6 flex items-center justify-between">
          <button type="button" className={button} disabled={page <= 1} onClick={() => setPage(page - 1)}>
            Newer
          </button>
          <span className="text-sm text-stone-500">Page {page} of {lastPage}</span>
          <button type="button" className={button} disabled={page >= lastPage} onClick={() => setPage(page + 1)}>
            Older
          </button>
        </div>
      ) : null}
    </div>
  );
}

// Location: frontend/src/components/FeedView.tsx
// End of file: FeedView.tsx
