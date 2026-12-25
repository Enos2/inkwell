// Project: Inkwell
// Location: frontend/src/components/ProfileExtras.tsx
// Purpose: Two sections on a person's public page: the badges they have earned
// and their series. A section with nothing in it is not shown.

"use client";

import Link from "next/link";
import { useFetch } from "@/lib/useFetch";

type Badges = { badges: { code: string; name: string; description: string; emoji: string }[] };
type SeriesList = { series: { id: string; title: string; slug: string; storyCount: number }[] };

export function ProfileExtras({ username }: { username: string }) {
  const name = encodeURIComponent(username);
  const badges = useFetch<Badges>(`/engagement/users/${name}/badges`);
  const series = useFetch<SeriesList>(`/series/author/${name}`);

  return (
    <>
      {badges.data?.badges.length ? (
        <>
          <h2 className="mt-12 text-xl font-semibold">Badges</h2>
          <ul className="mt-4 flex flex-wrap gap-2">
            {badges.data.badges.map((badge) => (
              <li key={badge.code} title={badge.description} className="rounded-full border border-stone-200 bg-white px-3 py-1 text-sm">
                <span aria-hidden="true">{badge.emoji}</span> {badge.name}
              </li>
            ))}
          </ul>
        </>
      ) : null}

      {series.data?.series.length ? (
        <>
          <h2 className="mt-12 text-xl font-semibold">Series</h2>
          <ul className="mt-4 grid gap-3 sm:grid-cols-2">
            {series.data.series.map((item) => (
              <li key={item.id}>
                <Link href={`/series/${item.slug}`} className="block rounded-xl border border-stone-200 bg-white p-4 hover:shadow-md">
                  <span className="block font-semibold">{item.title}</span>
                  <span className="text-sm text-stone-500">Stories: {item.storyCount}</span>
                </Link>
              </li>
            ))}
          </ul>
        </>
      ) : null}
    </>
  );
}

// Location: frontend/src/components/ProfileExtras.tsx
// End of file: ProfileExtras.tsx
