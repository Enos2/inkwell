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

export function ChallengeList() {
  const [status, setStatus] = useState<Challenge["status"]>("active");
  const list = useFetch<{ challenges: Challenge[] }>(
    `/challenges?status=${status}&limit=50`
  );

  return (
    <div className="mx-auto max-w-4xl px-4 py-10">
      <h1 className="text-3xl font-bold">Writing challenges</h1>
      <div className="mt-6 flex gap-2">
        {TABS.map(([value, label]) => (
          <button
            key={value}
            type="button"
            aria-pressed={status === value}
            onClick={() => setStatus(value)}
            className={`rounded-lg border px-3 py-1.5 text-sm ${
              status === value
                ? "border-stone-900 bg-stone-900 text-white"
                : "border-stone-300 hover:bg-stone-100"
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
        <ul className="mt-8 space-y-3">
          {list.data.challenges.map((challenge) => (
            <li key={challenge.id}>
              <Link
                href={`/challenges/${challenge.slug}`}
                className="block rounded-xl border border-stone-200 bg-white p-4 hover:shadow-md"
              >
                <p className="font-semibold">{challenge.title}</p>
                <p className="mt-1 line-clamp-2 text-sm text-stone-600">
                  {challenge.prompt}
                </p>
                <p className="mt-2 text-xs text-stone-500">
                  {new Date(challenge.startsAt).toLocaleDateString()} to{" "}
                  {new Date(challenge.endsAt).toLocaleDateString()} &middot;
                  entries: {challenge.entryCount}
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
