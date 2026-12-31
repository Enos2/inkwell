// Project: Inkwell
// Location: frontend/src/components/FeedView.tsx
// Purpose: The newest published chapters from the writers you follow, grouped by
// the day they came out.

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

// "Today", "Yesterday", or the date.
function dayName(iso: string) {
  const day = new Date(iso).toDateString();
  const today = new Date();
  if (day === today.toDateString()) return "Today";
  today.setDate(today.getDate() - 1);
  if (day === today.toDateString()) return "Yesterday";
  return new Date(iso).toLocaleDateString(undefined, { day: "numeric", month: "long", year: "numeric" });
}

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
  const days = new Map<string, Feed["items"]>();
  for (const item of items) {
    const name = dayName(item.publishedAt);
    days.set(name, [...(days.get(name) ?? []), item]);
  }

  return (
    <div className="mx-auto max-w-3xl px-4 py-12">
      <h1 className="border-b border-stone-300 pb-5 font-serif text-4xl font-semibold sm:text-5xl">Following</h1>
      {items.length === 0 ? (
        <p className="mt-6 text-stone-600">
          {followingCount === 0
            ? "You are not following any writers yet. "
            : "The writers you follow have no new chapters yet. "}
          <Link href="/stories" className="underline">Browse stories</Link>
        </p>
      ) : (
        [...days].map(([day, chapters]) => (
          <section key={day} className="mt-8">
            <h2 className="text-lg font-semibold text-stone-500">{day}</h2>
            <ul className="mt-2 divide-y divide-stone-200">
              {chapters.map((item) => (
                <li key={item.id} className="py-4">
                  <Link href={`/stories/${item.story.slug}/chapters/${item.number}`} className="font-serif text-xl font-semibold hover:underline">
                    {item.title}
                  </Link>
                  <p className="mt-1 text-sm text-stone-500">
                    Chapter {item.number} of{" "}
                    <Link href={`/stories/${item.story.slug}`} className="underline">{item.story.title}</Link> by{" "}
                    <Link href={`/writers/${item.story.author.username}`} className="hover:underline">
                      {item.story.author.displayName}
                    </Link>{" "}
                    &middot; {timeAgo(item.publishedAt)}
                    {item.isMembersOnly ? " (members only)" : ""}
                  </p>
                </li>
              ))}
            </ul>
          </section>
        ))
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
