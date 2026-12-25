// Project: Inkwell
// Location: frontend/src/components/AchievementsView.tsx
// Purpose: A reader's current and longest reading streak, and every badge,
// earned or still locked. Needs a login.

"use client";

import Link from "next/link";
import { useAuth } from "@/components/AuthProvider";
import { useFetch } from "@/lib/useFetch";

type Engagement = {
  streak: { current: number; longest: number; readToday: boolean };
  badges: {
    code: string;
    name: string;
    description: string;
    emoji: string;
    earned: boolean;
    awardedAt: string | null;
  }[];
};

export function AchievementsView() {
  const { user, ready } = useAuth();
  const mine = useFetch<Engagement>(user ? "/engagement/me" : null);

  if (!ready) return <p className="p-8 text-stone-500">Loading...</p>;
  if (!user) {
    return (
      <p className="p-8 text-center">
        <Link href="/login" className="underline">
          Sign in
        </Link>{" "}
        to see your streak and badges.
      </p>
    );
  }
  if (mine.error) return <p className="p-8 text-red-700">{mine.error}</p>;
  if (!mine.data) return <p className="p-8 text-stone-500">Loading...</p>;

  const { streak, badges } = mine.data;
  const earned = badges.filter((badge) => badge.earned).length;

  return (
    <div className="mx-auto max-w-4xl px-4 py-10">
      <h1 className="text-3xl font-bold">Streaks and badges</h1>

      <div className="mt-8 grid gap-3 sm:grid-cols-2">
        <div className="rounded-xl border border-stone-200 bg-white p-4">
          <p className="text-sm text-stone-500">Current streak (days)</p>
          <p className="mt-1 text-2xl font-bold">{streak.current}</p>
          <p className="mt-1 text-sm text-stone-500">
            {streak.readToday
              ? "You have read today."
              : "Read something today to keep it going."}
          </p>
        </div>
        <div className="rounded-xl border border-stone-200 bg-white p-4">
          <p className="text-sm text-stone-500">Longest streak (days)</p>
          <p className="mt-1 text-2xl font-bold">{streak.longest}</p>
        </div>
      </div>

      <h2 className="mt-8 text-lg font-semibold">
        Badges: {earned} of {badges.length}
      </h2>
      <ul className="mt-3 grid gap-3 sm:grid-cols-2">
        {badges.map((badge) => (
          <li
            key={badge.code}
            className={`rounded-xl border p-4 ${
              badge.earned
                ? "border-stone-200 bg-white"
                : "border-dashed border-stone-300 text-stone-400"
            }`}
          >
            <p className="font-semibold">
              <span aria-hidden="true">{badge.emoji}</span> {badge.name}
            </p>
            <p className="mt-1 text-sm">{badge.description}</p>
            <p className="mt-1 text-xs">
              {badge.awardedAt
                ? `Earned ${new Date(badge.awardedAt).toLocaleDateString()}`
                : "Locked"}
            </p>
          </li>
        ))}
      </ul>
    </div>
  );
}

// Location: frontend/src/components/AchievementsView.tsx
// End of file: AchievementsView.tsx
