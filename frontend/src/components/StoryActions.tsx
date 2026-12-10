// Project: Inkwell
// Location: frontend/src/components/StoryActions.tsx
// Purpose: The buttons on a story's page: Like, Save to library, Follow the
// writer, and Continue reading (where the reader stopped). The buttons show the
// person's real state (already liked, already saved...) and update at once when
// pressed. People who are not signed in are asked to sign in.

"use client";

import Link from "next/link";
import { useState } from "react";
import { FormMessage } from "@/components/AuthCard";
import { useAuth } from "@/components/AuthProvider";
import { api, errorMessage } from "@/lib/api";
import { useFetch } from "@/lib/useFetch";
import type { StoryDetailReply, StoryState } from "@/lib/types";

type Choice = { liked?: boolean; inLibrary?: boolean; followingAuthor?: boolean };

const BASE_BUTTON = "rounded-lg border px-4 py-2 text-sm disabled:opacity-60";
const OFF = "border-stone-300 hover:bg-stone-100";
const ON = "border-stone-900 bg-stone-900 text-white";

export function StoryActions({ story }: { story: StoryDetailReply["story"] }) {
  const { user, ready } = useAuth();
  const state = useFetch<StoryState>(user ? `/story-state/${story.id}` : null);

  const [choice, setChoice] = useState<Choice>({});
  const [likeCount, setLikeCount] = useState<number | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  if (!ready) return null;

  if (!user) {
    return (
      <p className="mt-6 text-sm text-stone-600">
        <Link href="/login" className="underline">
          Sign in
        </Link>{" "}
        to like, save or follow.
      </p>
    );
  }

  const known = state.data;
  const liked = choice.liked ?? known?.liked ?? false;
  const inLibrary = choice.inLibrary ?? known?.inLibrary ?? false;
  const following = choice.followingAuthor ?? known?.followingAuthor ?? false;
  const isAuthor = known?.isAuthor ?? false;

  async function act(work: () => Promise<void>) {
    setError(null);
    setBusy(true);
    try {
      await work();
    } catch (problem) {
      setError(errorMessage(problem));
    } finally {
      setBusy(false);
    }
  }

  const toggleLike = () =>
    act(async () => {
      const reply = await api<{ liked: boolean; likeCount: number }>(
        `/likes/stories/${story.id}`,
        { method: liked ? "DELETE" : "PUT" }
      );
      setChoice((current) => ({ ...current, liked: reply.liked }));
      setLikeCount(reply.likeCount);
    });

  const toggleLibrary = () =>
    act(async () => {
      const reply = await api<{ inLibrary: boolean }>(`/library/${story.id}`, {
        method: inLibrary ? "DELETE" : "PUT",
      });
      setChoice((current) => ({ ...current, inLibrary: reply.inLibrary }));
    });

  const toggleFollow = () =>
    act(async () => {
      const reply = await api<{ following: boolean }>(
        `/follows/${story.author.id}`,
        { method: following ? "DELETE" : "PUT" }
      );
      setChoice((current) => ({ ...current, followingAuthor: reply.following }));
    });

  const progress = known?.progress ?? null;

  return (
    <div className="mt-6 space-y-3">
      {error ? <FormMessage kind="error">{error}</FormMessage> : null}
      <div className="flex flex-wrap gap-2">
        {progress ? (
          <Link
            href={`/stories/${story.slug}/chapters/${progress.chapterNumber}`}
            className="rounded-lg bg-emerald-700 px-4 py-2 text-sm text-white hover:bg-emerald-800"
          >
            Continue reading (chapter {progress.chapterNumber})
          </Link>
        ) : null}
        <button
          type="button"
          disabled={busy}
          onClick={toggleLike}
          className={`${BASE_BUTTON} ${liked ? ON : OFF}`}
        >
          {liked ? "Liked" : "Like"} ({likeCount ?? story.likeCount})
        </button>
        <button
          type="button"
          disabled={busy}
          onClick={toggleLibrary}
          className={`${BASE_BUTTON} ${inLibrary ? ON : OFF}`}
        >
          {inLibrary ? "Saved to library" : "Save to library"}
        </button>
        {!isAuthor ? (
          <button
            type="button"
            disabled={busy}
            onClick={toggleFollow}
            className={`${BASE_BUTTON} ${following ? ON : OFF}`}
          >
            {following ? "Following" : `Follow ${story.author.displayName}`}
          </button>
        ) : null}
      </div>
    </div>
  );
}

// Location: frontend/src/components/StoryActions.tsx
// End of file: StoryActions.tsx
