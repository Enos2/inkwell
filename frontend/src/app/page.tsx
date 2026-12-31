// Project: Inkwell
// Location: frontend/src/app/page.tsx
// Purpose: The Inkwell home page: a welcome message with two buttons, a continue
// reading banner for signed-in readers, and rows of featured, trending,
// recommended and newly updated stories.

import Link from "next/link";
import { ContinueBanner } from "@/components/ContinueBanner";
import { StoryRow } from "@/components/StoryRow";

// Cloth colour and height of each book in the decorative stack.
const BOOKS = [
  ["#1f3a5f", "h-72"],
  ["#5b2333", "h-60"],
  ["#1e4d45", "h-80"],
  ["#463866", "h-64"],
  ["#27343f", "h-72"],
];

export default function HomePage() {
  return (
    <div className="mx-auto max-w-6xl px-4 pb-16">
      <section className="grid items-center gap-10 py-10 sm:py-14 lg:grid-cols-[3fr_2fr]">
        <div>
        <h1 className="text-balance text-5xl font-semibold leading-[1.05] sm:text-6xl">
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
        </div>
        {/* A small stack of closed books, on wide screens only */}
        <div aria-hidden="true" className="hidden items-end justify-center gap-2 border-b-4 border-stone-900 lg:flex">
          {BOOKS.map(([color, size]) => (
            <span key={color} className={`relative w-14 rounded-t-sm ${size}`} style={{ backgroundColor: color }}>
              <span className="absolute inset-x-2 top-5 h-px bg-white/50" />
              <span className="absolute inset-x-2 top-7 h-px bg-white/50" />
            </span>
          ))}
          <span className="ml-3 h-56 w-14 origin-bottom-left -rotate-12 rounded-t-sm" style={{ backgroundColor: "#6b4a1f" }} />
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
