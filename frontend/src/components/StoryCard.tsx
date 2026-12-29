// Project: Inkwell
// Location: frontend/src/components/StoryCard.tsx
// Purpose: One story shown as a book, with its title, writer and counts.

import Link from "next/link";
import { BookCover } from "@/components/BookCover";
import type { StoryCardData } from "@/lib/types";

export function StoryCard({ story }: { story: StoryCardData }) {
  return (
    <Link href={`/stories/${story.slug}`} className="group block">
      <BookCover story={story} className="w-full max-w-56 transition-transform group-hover:-translate-y-1 motion-reduce:transition-none" />
      <h3 className="mt-3 font-semibold leading-snug group-hover:underline">{story.title}</h3>
      <p className="text-sm text-stone-600">{story.author.displayName}</p>
      {story.synopsis ? <p className="mt-1 line-clamp-2 text-sm text-stone-500">{story.synopsis}</p> : null}
      <p className="mt-1 text-xs text-stone-500">
        {story.isMature ? <span className="mr-2 font-semibold text-red-700">Mature</span> : null}
        {story.chapterCount} {story.chapterCount === 1 ? "chapter" : "chapters"}, {story.likeCount}{" "}
        {story.likeCount === 1 ? "like" : "likes"}
      </p>
    </Link>
  );
}

// Location: frontend/src/components/StoryCard.tsx
// End of file: StoryCard.tsx
