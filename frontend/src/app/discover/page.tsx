// Project: Inkwell
// Location: frontend/src/app/discover/page.tsx
// Purpose: The discover page (/discover): recommended, trending and newly
// updated stories in one place.

import { StoryRow } from "@/components/StoryRow";

export const metadata = { title: "Discover | Inkwell" };

export default function DiscoverPage() {
  return (
    <div className="mx-auto max-w-6xl px-4 py-10">
      <h1 className="text-3xl font-bold">Discover</h1>
      <StoryRow
        title="Recommended for you"
        path="/discover/recommended?limit=8"
        emptyText="Nothing to recommend yet."
      />
      <StoryRow
        title="Trending this week"
        path="/discover/trending?limit=12"
        emptyText="Nothing is trending yet."
      />
      <StoryRow
        title="Latest updates"
        path="/discover/latest?limit=12"
        emptyText="No stories yet."
      />
    </div>
  );
}

// Location: frontend/src/app/discover/page.tsx
// End of file: page.tsx