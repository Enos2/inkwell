// Project: Inkwell
// Location: frontend/src/app/page.tsx
// Purpose: The Inkwell home page: a welcome message with two buttons, a continue
// reading banner for signed-in readers, and rows of featured, trending,
// recommended and newly updated stories.

import Link from "next/link";
import { ContinueBanner } from "@/components/ContinueBanner";
import { StoryRow } from "@/components/StoryRow";

export default function HomePage() {
  return (
    <div className="mx-auto max-w-6xl px-4 pb-16">
      <section className="max-w-3xl py-14 sm:py-20">
        <h1 className="text-5xl font-semibold leading-[1.05] sm:text-7xl">
          Read a chapter. Come back for the next.
        </h1>
        <p className="mt-6 max-w-xl text-lg text-stone-600">
          Stories published one chapter at a time, by writers you can follow and
          support directly.
        </p>
        <div className="mt-8 flex flex-wrap gap-3">
          <Link href="/stories" className="rounded-md bg-stone-900 px-6 py-3 text-white hover:bg-stone-700">
            Browse stories
          </Link>
          <Link href="/write" className="rounded-md border border-stone-400 px-6 py-3 hover:bg-stone-100">
            Start writing
          </Link>
        </div>
      </section>

      <ContinueBanner />

      <StoryRow
        title="Featured"
        path="/featured?limit=4"
        emptyText="No featured stories yet."
      />
      <StoryRow
        title="Trending this week"
        path="/discover/trending?limit=4"
        emptyText="Nothing is trending yet. Be the first to publish a story."
      />
      <StoryRow
        title="Recommended for you"
        path="/discover/recommended?limit=4"
        emptyText="Nothing to recommend yet."
      />
      <StoryRow
        title="Latest updates"
        path="/discover/latest?limit=4"
        emptyText="No chapters have been published yet."
      />
    </div>
  );
}

// Location: frontend/src/app/page.tsx
// End of file: page.tsx
