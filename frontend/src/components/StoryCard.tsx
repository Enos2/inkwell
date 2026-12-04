// Project: Inkwell
// Location: frontend/src/components/StoryCard.tsx
// Purpose: One story shown as a card: cover (or a coloured placeholder with the
// first letter), title, writer, a short synopsis, tags and the like and chapter
// counts. Used on the home page and in lists.

import Link from "next/link";
import type { StoryCardData } from "@/lib/types";

export function StoryCard({ story }: { story: StoryCardData }) {
  return (
    <Link
      href={`/stories/${story.slug}`}
      className="group flex flex-col overflow-hidden rounded-xl border border-stone-200 bg-white transition hover:shadow-md"
    >
      {story.coverUrl ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img
          src={story.coverUrl}
          alt=""
          loading="lazy"
          className="h-40 w-full object-cover"
        />
      ) : (
        <div className="flex h-40 w-full items-center justify-center bg-gradient-to-br from-stone-700 to-stone-900 text-5xl font-bold text-white/80">
          {story.title.slice(0, 1).toUpperCase()}
        </div>
      )}

      <div className="flex flex-1 flex-col p-4">
        <h3 className="font-semibold group-hover:underline">{story.title}</h3>
        <p className="mt-1 text-sm text-stone-500">by {story.author.displayName}</p>
        {story.synopsis ? (
          <p className="mt-2 line-clamp-3 text-sm text-stone-600">
            {story.synopsis}
          </p>
        ) : null}

        <div className="mt-3 flex flex-wrap gap-1">
          {story.isMature ? (
            <span className="rounded bg-red-100 px-2 py-0.5 text-xs text-red-800">
              Mature
            </span>
          ) : null}
          {story.tags.slice(0, 3).map((tag) => (
            <span
              key={tag.slug}
              className="rounded bg-stone-100 px-2 py-0.5 text-xs text-stone-600"
            >
              {tag.name}
            </span>
          ))}
        </div>

        <p className="mt-auto pt-3 text-xs text-stone-500">
          {story.chapterCount} {story.chapterCount === 1 ? "chapter" : "chapters"}{" "}
          &middot; {story.likeCount} {story.likeCount === 1 ? "like" : "likes"}
        </p>
      </div>
    </Link>
  );
}

// Location: frontend/src/components/StoryCard.tsx
// End of file: StoryCard.tsx
