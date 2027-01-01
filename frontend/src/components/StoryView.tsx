// Project: Inkwell
// Location: frontend/src/components/StoryView.tsx
// Purpose: The page for one story: cover, title, writer and co-authors,
// synopsis, tags, the Like, Save and Follow buttons, a "Start reading" button,
// the list of chapters, and the comments. Members-only chapters are marked. The
// story is found from the web address (/stories/the-slug).

"use client";

import { ShareButton } from "@/components/ShareButton";
import { AddToList } from "@/components/ReadingLists";
import Link from "next/link";
import { useParams } from "next/navigation";
import { StoryRow } from "@/components/StoryRow";
import { BookCover } from "@/components/BookCover";
import { AdSlot } from "@/components/AdSlot";
import { Comments } from "@/components/Comments";
import { StoryActions } from "@/components/StoryActions";
import { ReportButton } from "@/components/ReportButton";
import { useFetch } from "@/lib/useFetch";
import type { Person, StoryDetailReply } from "@/lib/types";

export function StoryView() {
  const { slug } = useParams<{ slug: string }>();
  const story = useFetch<StoryDetailReply & { series: { title: string; slug: string } | null }>(`/stories/${slug}`);
  const coAuthors = useFetch<{ collaborators: Person[] }>(
    `/collaborations/public/${slug}`
  );

  if (story.loading) {
    return <p className="p-8 text-stone-500">Loading...</p>;
  }
  if (story.error || !story.data) {
    return (
      <div className="mx-auto max-w-2xl px-4 py-16 text-center">
        <p className="text-red-700">{story.error ?? "Story not found."}</p>
        <Link href="/stories" className="mt-4 inline-block underline">
          Back to stories
        </Link>
      </div>
    );
  }

  const { story: details, chapters } = story.data;
  const published = chapters.filter((chapter) => chapter.status === "PUBLISHED");
  const first = published[0] ?? chapters[0];
  const others = coAuthors.data?.collaborators ?? [];

  return (
    <div className="mx-auto max-w-4xl px-4 py-10">
      <AdSlot placement="TOP_BANNER" tags={details.tags.map((tag) => tag.slug)} />
      <div className="flex flex-col gap-6 sm:flex-row">
        <BookCover story={details} className="w-48 shrink-0 self-start" />

        <div>
          <h1 className="text-4xl font-semibold leading-tight sm:text-5xl">{details.title}</h1>
          {story.data.series ? (
            <Link href={`/series/${story.data.series.slug}`} className="text-sm underline">
              Part of the series: {story.data.series.title}
            </Link>
          ) : null}
          <p className="mt-2 text-stone-600">
            by{" "}
            <Link
              href={`/writers/${details.author.username}`}
              className="underline"
            >
              {details.author.displayName}
            </Link>
            {others.length > 0
              ? ` with ${others.map((person) => person.displayName).join(", ")}`
              : ""}
          </p>

          <div className="mt-3 flex flex-wrap gap-1">
            {details.isMature ? (
              <span className="rounded bg-red-100 px-2 py-0.5 text-xs text-red-800">
                Mature
              </span>
            ) : null}
            {details.tags.map((tag) => (
              <a
                key={tag.slug}
                href={`/tags#${tag.slug}`}
                className="rounded bg-stone-100 px-2 py-0.5 text-xs text-stone-600 hover:underline"
              >
                {tag.name}
              </a>
            ))}
          </div>

          <p className="mt-3 text-sm text-stone-500">
            {details.chapterCount}{" "}
            {details.chapterCount === 1 ? "chapter" : "chapters"} &middot;{" "}
            {details.viewCount} reads &middot; {details.likeCount}{" "}
            {details.likeCount === 1 ? "like" : "likes"}
          </p>

          {details.synopsis ? (
            <p className="mt-4 whitespace-pre-line text-stone-700">
              {details.synopsis}
            </p>
          ) : null}

          {first ? (
            <Link
              href={`/stories/${details.slug}/chapters/${first.number}`}
              className="mt-6 inline-block rounded-lg bg-stone-900 px-6 py-3 text-white hover:bg-stone-700"
            >
              Start reading
            </Link>
          ) : null}

          {published.length > 1 ? (
            <Link
              href={`/stories/${details.slug}/chapters/${published[published.length - 1].number}`}
              className="ml-3 mt-6 inline-block rounded-lg border border-stone-400 px-6 py-3 hover:bg-stone-100"
            >
              Latest chapter
            </Link>
          ) : null}

          <StoryActions story={details} />
          <div className="mt-3 text-xs text-stone-500">
            <ReportButton targetType="STORY" targetId={details.id} label="Report this story" />
          </div>
        </div>
      </div>

      <h2 className="mt-12 text-xl font-semibold">Chapters</h2>
      {chapters.length === 0 ? (
        <p className="mt-3 text-stone-500">No chapters have been published yet.</p>
      ) : (
        <ul className="mt-3 divide-y divide-stone-200 rounded-xl border border-stone-200 bg-white">
          {chapters.map((chapter) => (
            <li key={chapter.id}>
              <Link
                href={`/stories/${details.slug}/chapters/${chapter.number}`}
                className="flex items-center justify-between px-4 py-3 hover:bg-stone-50"
              >
                <span>
                  <span className="text-stone-500">{chapter.number}.</span>{" "}
                  {chapter.title}
                  {chapter.status !== "PUBLISHED" ? (
                    <span className="ml-2 rounded bg-amber-100 px-2 py-0.5 text-xs text-amber-800">
                      {chapter.status.toLowerCase()}
                    </span>
                  ) : null}
                  {chapter.isMembersOnly ? (
                    <span className="ml-2 rounded bg-violet-100 px-2 py-0.5 text-xs text-violet-800">
                      Members only
                    </span>
                  ) : null}
                </span>
                <span className="text-xs text-stone-400">
                  {chapter.wordCount} words
                </span>
              </Link>
            </li>
          ))}
        </ul>
      )}

      <AdSlot placement="UNDER_POST" tags={details.tags.map((tag) => tag.slug)} />

      <AddToList storyId={details.id} />
      <ShareButton title={details.title} />
      <StoryRow title="You might also like" path={`/discover/similar/${slug}?limit=4`} emptyText="No similar stories yet." />
      <Comments storyId={details.id} />
    </div>
  );
}

// Location: frontend/src/components/StoryView.tsx
// End of file: StoryView.tsx
