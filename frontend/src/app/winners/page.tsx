// Project: Inkwell
// Location: frontend/src/app/winners/page.tsx
// Purpose: The winning stories of recent writing challenges (/winners).

"use client";

import Link from "next/link";
import { StoryCard } from "@/components/StoryCard";
import type { StoryCardData } from "@/lib/types";
import { useFetch } from "@/lib/useFetch";

type Past = { challenges: { id: string; title: string; slug: string }[] };
type Detail = { entries: { isWinner: boolean; story: StoryCardData }[] };

function Winners({ title, slug }: { title: string; slug: string }) {
  const detail = useFetch<Detail>(`/challenges/${slug}`);
  const winners = detail.data?.entries.filter((entry) => entry.isWinner) ?? [];
  if (winners.length === 0) return null;

  return (
    <section className="mt-10">
      <h2 className="text-xl font-semibold">
        <Link href={`/challenges/${slug}`} className="hover:underline">{title}</Link>
      </h2>
      <div className="mt-3 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {winners.map((entry) => (
          <StoryCard key={entry.story.id} story={entry.story} />
        ))}
      </div>
    </section>
  );
}

export default function WinnersPage() {
  const past = useFetch<Past>("/challenges?status=past&limit=10");

  return (
    <div className="mx-auto max-w-6xl px-4 py-10">
      <h1 className="text-3xl font-bold">Challenge winners</h1>
      {past.error ? <p className="mt-6 text-red-700">{past.error}</p> : null}
      {past.data?.challenges.length === 0 ? <p className="mt-6 text-stone-500">No challenge has ended yet.</p> : null}
      {past.data?.challenges.map((challenge) => (
        <Winners key={challenge.id} title={challenge.title} slug={challenge.slug} />
      ))}
    </div>
  );
}
