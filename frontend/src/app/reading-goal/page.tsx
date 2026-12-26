// Project: Inkwell
// Location: frontend/src/app/reading-goal/page.tsx
// Purpose: Set a reading streak goal and watch progress towards it
// (/reading-goal). The goal is remembered on this device.

"use client";

import Link from "next/link";
import { useState, useSyncExternalStore } from "react";
import { useAuth } from "@/components/AuthProvider";
import { useFetch } from "@/lib/useFetch";

const KEY = "inkwell-reading-goal";
const never = () => () => {};

function savedGoal() {
  try {
    return Number(localStorage.getItem(KEY)) || 7;
  } catch {
    return 7;
  }
}

export default function ReadingGoalPage() {
  const { user } = useAuth();
  const stored = useSyncExternalStore(never, savedGoal, () => 7);
  const [chosen, setChosen] = useState<number | null>(null);
  const mine = useFetch<{ streak: { current: number; readToday: boolean } }>(user ? "/engagement/me" : null);
  const goal = chosen ?? stored;

  if (!user) {
    return (
      <p className="p-8 text-center">
        <Link href="/login" className="underline">Sign in</Link> to set a reading goal.
      </p>
    );
  }

  function choose(value: number) {
    setChosen(value);
    try {
      localStorage.setItem(KEY, String(value));
    } catch {
      // Storage is blocked: the goal lasts for this visit only.
    }
  }

  const current = mine.data?.streak.current ?? 0;

  return (
    <div className="mx-auto max-w-xl px-4 py-10">
      <h1 className="text-3xl font-bold">Reading goal</h1>
      <label className="mt-6 block">
        Days in a row
        <select value={goal} onChange={(event) => choose(Number(event.target.value))} className="ml-3 rounded-lg border border-stone-300 bg-white px-3 py-2">
          {[3, 7, 14, 30, 100].map((days) => (
            <option key={days} value={days}>{days}</option>
          ))}
        </select>
      </label>
      {mine.error ? <p className="mt-4 text-red-700">{mine.error}</p> : null}
      {mine.data ? (
        <>
          <progress className="mt-6 w-full" max={goal} value={Math.min(current, goal)} />
          <p className="mt-2">
            {current >= goal ? "Goal reached." : `${current} of ${goal} days.`}{" "}
            {mine.data.streak.readToday ? "You have read today." : "Read today to keep your streak."}
          </p>
        </>
      ) : null}
    </div>
  );
}
