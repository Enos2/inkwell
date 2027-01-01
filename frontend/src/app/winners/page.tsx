// Project: Inkwell
// Location: frontend/src/app/winners/page.tsx
// Purpose: The winning stories of recent writing challenges (/winners).

"use client";

import Link from "next/link";
import { StoryCard } from "@/components/StoryCard";
import type { StoryCardData } from "@/lib/types";
import { useFetch } from "@/lib/useFetch";

type Past = { challenges: { id: string; title: string; slug: string; prompt: string; endsAt: string }[] };
type Detail = { entries: { isWinner: boolean; story: StoryCardData }[] };

function Winners({ challenge }: { challenge: Past["challenges"][number] }) {
  const detail = useFetch<Detail>(`/challenges/${challenge.slug}`);
  const winners = detail.data?.entries.filter((entry) => entry.isWinner) ?? [];
  if (winners.length === 0) return null;
  const ended = new Date(challenge.endsAt).toLocaleDateString(undefined, { month: "long", year: "numeric" });

  return (
    <section className="mt-10 grid gap-6 border-t border-stone-300 pt-8 md:grid-cols-[1fr_2fr]">
      <div>
        <p className="text-sm font-semibold text-amber-700">{ended}</p>
        <h2 className="mt-1 text-2xl font-semibold">
          <Link href={`/challenges/${challenge.slug}`} className="hover:underline">{challenge.title}</Link>
        </h2>
        <p className="mt-2 line-clamp-4 font-serif text-stone-600">{challenge.prompt}</p>
      </div>
      <div className="grid grid-cols-2 gap-5 sm:grid-cols-3">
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
    <div className="mx-auto max-w-5xl px-4 py-12">
      <h1 className="font-serif text-4xl font-semibold sm:text-5xl">Challenge winners</h1>
      <p className="mt-3 text-stone-600">Stories chosen from recent writing challenges.</p>
      {past.error ? <p className="mt-6 text-red-700">{past.error}</p> : null}
      {past.loading ? <p className="mt-6 text-stone-500">Loading...</p> : null}
      {past.data?.challenges.length === 0 ? (
        <p className="mt-8 text-stone-600">
          No challenge has ended yet.{" "}
          <Link href="/challenges" className="underline">See what is running now</Link>.
        </p>
      ) : null}
      {past.data?.challenges.map((challenge) => (
        <Winners key={challenge.id} challenge={challenge} />
      ))}
    </div>
  );
}
