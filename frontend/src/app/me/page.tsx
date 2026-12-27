// Project: Inkwell
// Location: frontend/src/app/me/page.tsx
// Purpose: A reader's own dashboard (/me): streak, stories to resume, reading
// lists and new chapters from followed writers.

"use client";

import Link from "next/link";
import { useAuth } from "@/components/AuthProvider";
import { useFetch } from "@/lib/useFetch";

type Streak = { streak: { current: number; longest: number } };
type Reading = { items: { story: { title: string; slug: string }; progress: { chapter: { number: number } } }[] };
type Lists = { lists: { id: string; title: string; _count: { items: number } }[] };
type Feed = { items: { id: string; number: number; title: string; story: { title: string; slug: string } }[] };

const card = "rounded-xl border border-stone-200 bg-white p-4";

function Box({ title, href, error, children }: { title: string; href: string; error: string | null; children: React.ReactNode }) {
  return (
    <section className={card}>
      <h2 className="flex justify-between gap-3 font-semibold">
        {title}
        <Link href={href} className="text-sm font-normal underline">See all</Link>
      </h2>
      {error ? <p className="mt-2 text-red-700">{error}</p> : <ul className="mt-2 space-y-1 text-sm">{children}</ul>}
    </section>
  );
}

export default function MePage() {
  const { user, ready } = useAuth();
  const mine = useFetch<Streak>(user ? "/engagement/me" : null);
  const reading = useFetch<Reading>(user ? "/progress?limit=5" : null);
  const lists = useFetch<Lists>(user ? "/lists/mine" : null);
  const feed = useFetch<Feed>(user ? "/feed?limit=5" : null);

  if (!ready) return <p className="p-8 text-stone-500">Loading...</p>;
  if (!user) {
    return (
      <p className="p-8 text-center">
        <Link href="/login" className="underline">Sign in</Link> to see your dashboard.
      </p>
    );
  }

  return (
    <div className="mx-auto max-w-4xl px-4 py-10">
      <h1 className="text-3xl font-bold">Hello, {user.username}</h1>
      {mine.data ? (
        <p className="mt-2 text-stone-600">
          Streak: {mine.data.streak.current} days. Longest: {mine.data.streak.longest}.
        </p>
      ) : null}
      <div className="mt-6 grid gap-4 sm:grid-cols-2">
        <Box title="Continue reading" href="/reading" error={reading.error}>
          {reading.data?.items.map(({ story, progress }) => (
            <li key={story.slug}>
              <Link href={`/stories/${story.slug}/chapters/${progress.chapter.number}`} className="hover:underline">
                {story.title}, chapter {progress.chapter.number}
              </Link>
            </li>
          ))}
          {reading.data?.items.length === 0 ? <li>Nothing started yet.</li> : null}
        </Box>
        <Box title="Reading lists" href="/lists" error={lists.error}>
          {lists.data?.lists.slice(0, 5).map((list) => (
            <li key={list.id}>
              <Link href={`/lists/${list.id}`} className="hover:underline">{list.title} ({list._count.items})</Link>
            </li>
          ))}
          {lists.data?.lists.length === 0 ? <li>No lists yet.</li> : null}
        </Box>
        <Box title="New from writers you follow" href="/feed" error={feed.error}>
          {feed.data?.items.map((item) => (
            <li key={item.id}>
              <Link href={`/stories/${item.story.slug}/chapters/${item.number}`} className="hover:underline">
                {item.story.title}: {item.title}
              </Link>
            </li>
          ))}
          {feed.data?.items.length === 0 ? <li>No new chapters.</li> : null}
        </Box>
      </div>
    </div>
  );
}
