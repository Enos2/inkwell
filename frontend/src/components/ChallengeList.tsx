// Project: Inkwell
// Location: frontend/src/components/ChallengeList.tsx
// Purpose: Writing challenges, filtered by running now, coming soon and ended.

"use client";

import Link from "next/link";
import { useState } from "react";
import { useFetch } from "@/lib/useFetch";

export type Challenge = {
  id: string;
  title: string;
  slug: string;
  prompt: string;
  startsAt: string;
  endsAt: string;
  status: "upcoming" | "active" | "past";
  entryCount: number;
};

const TABS = [
  ["active", "Running now"],
  ["upcoming", "Coming soon"],
  ["past", "Ended"],
] as const;

const DAY = 24 * 60 * 60 * 1000;

// How long is left, or when it starts or ended, in plain words.
function timing(challenge: Challenge, now: number) {
  const date = (value: string) => new Date(value).toLocaleDateString();
  if (challenge.status === "past") return `Ended ${date(challenge.endsAt)}`;
  if (challenge.status === "upcoming") return `Starts ${date(challenge.startsAt)}`;
  const days = Math.ceil((new Date(challenge.endsAt).getTime() - now) / DAY);
  return days <= 1 ? "Ends within a day" : `${days} days left`;
}

export function ChallengeList() {
  // Read once when the page opens, so drawing the list stays predictable.
  const [now] = useState(() => Date.now());
  const [status, setStatus] = useState<Challenge["status"]>("active");
  const list = useFetch<{ challenges: Challenge[] }>(
    `/challenges?status=${status}&limit=50`
  );

  return (
    <div className="mx-auto max-w-4xl px-4 py-12">
      <h1 className="font-serif text-4xl font-semibold sm:text-5xl">Writing challenges</h1>
      <p className="mt-3 text-stone-600">A prompt, a deadline and other writers to share it with.</p>
      <div className="mt-8 flex gap-6 border-b border-stone-300">
        {TABS.map(([value, label]) => (
          <button
            key={value}
            type="button"
            aria-pressed={status === value}
            onClick={() => setStatus(value)}
            className={`-mb-px border-b-2 pb-2 ${
              status === value ? "border-stone-900 font-semibold" : "border-transparent text-stone-500"
            }`}
          >
            {label}
          </button>
        ))}
      </div>

      {list.error ? (
        <p className="mt-8 text-red-700">{list.error}</p>
      ) : !list.data ? (
        <p className="mt-8 text-stone-500">Loading...</p>
      ) : list.data.challenges.length === 0 ? (
        <p className="mt-8 text-stone-500">No challenges here yet.</p>
      ) : (
        <ul className="mt-8 grid gap-5 sm:grid-cols-2">
          {list.data.challenges.map((challenge) => (
            <li key={challenge.id}>
              <Link
                href={`/challenges/${challenge.slug}`}
                className="flex h-full flex-col rounded-md border border-stone-200 border-l-4 border-l-stone-900 bg-white p-5 hover:shadow-md"
              >
                <p className="text-sm font-semibold text-stone-500">{timing(challenge, now)}</p>
                <p className="mt-2 font-serif text-2xl font-semibold">{challenge.title}</p>
                <p className="mt-2 line-clamp-3 font-serif text-stone-600">{challenge.prompt}</p>
                <p className="mt-auto pt-4 text-sm text-stone-500">
                  {challenge.entryCount} {challenge.entryCount === 1 ? "entry" : "entries"}
                </p>
              </Link>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

// Location: frontend/src/components/ChallengeList.tsx
// End of file: ChallengeList.tsx
