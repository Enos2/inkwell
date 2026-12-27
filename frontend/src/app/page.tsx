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
      <section className="py-14 text-center">
        <h1 className="text-4xl font-bold sm:text-5xl">
          Where stories find their readers
        </h1>
        <p className="mx-auto mt-5 max-w-2xl text-lg text-stone-600">
          Read stories from writers around the world, or share your own, chapter
          by chapter. Follow your favourite authors and support them directly.
        </p>
        <div className="mt-8 flex justify-center gap-3">
          <Link
            href="/stories"
            className="rounded-lg bg-stone-900 px-6 py-3 text-white hover:bg-stone-700"
          >
            Start reading
          </Link>
          <Link
            href="/register"
            className="rounded-lg border border-stone-300 px-6 py-3 hover:bg-stone-100"
          >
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
