// Project: Inkwell
// Location: frontend/src/components/ChallengeView.tsx
// Purpose: One challenge: its prompt, its entries (winners first), and for
// writers, entering a published story or withdrawing their own entry.

"use client";

import { useParams } from "next/navigation";
import { useState } from "react";
import { useAuth } from "@/components/AuthProvider";
import type { Challenge } from "@/components/ChallengeList";
import { StoryCard } from "@/components/StoryCard";
import { api, errorMessage } from "@/lib/api";
import type { MyStoriesReply, StoryCardData } from "@/lib/types";
import { useFetch } from "@/lib/useFetch";

type Reply = {
  challenge: Challenge;
  entries: { isWinner: boolean; story: StoryCardData }[];
};

export function ChallengeView() {
  const { slug } = useParams<{ slug: string }>();
  const { user } = useAuth();
  const [reloadKey, setReloadKey] = useState(0);
  const [storyId, setStoryId] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const page = useFetch<Reply>(`/challenges/${slug}`, {
    reloadKey,
    keepPrevious: true,
  });
  const canWrite =
    user?.writerStatus === "APPROVED" || user?.adminRank === "SUPER_ADMIN";
  const mine = useFetch<MyStoriesReply>(
    canWrite ? "/stories/mine?limit=50" : null
  );

  if (page.error) return <p className="p-8 text-red-700">{page.error}</p>;
  if (!page.data) return <p className="p-8 text-stone-500">Loading...</p>;

  const { challenge, entries } = page.data;
  const entered = new Set(entries.map((entry) => entry.story.id));
  const choices = (mine.data?.stories ?? []).filter(
    (story) => story.status === "PUBLISHED" && !entered.has(story.id)
  );

  async function change(path: string, method: "POST" | "DELETE", body?: object) {
    setError(null);
    setBusy(true);
    try {
      await api(path, { method, body });
      setStoryId("");
      setReloadKey((key) => key + 1);
    } catch (problem) {
      setError(errorMessage(problem));
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="mx-auto max-w-4xl px-4 py-12">
      <h1 className="font-serif text-4xl font-semibold sm:text-5xl">{challenge.title}</h1>
      <p className="mt-2 text-sm text-stone-500">
        {new Date(challenge.startsAt).toLocaleDateString()} to{" "}
        {new Date(challenge.endsAt).toLocaleDateString()}
      </p>
      <blockquote className="mt-6 whitespace-pre-line border-l-4 border-stone-900 pl-5 font-serif text-xl leading-relaxed">
        {challenge.prompt}
      </blockquote>

      {canWrite && challenge.status === "active" ? (
        <div className="mt-6 flex flex-wrap gap-2">
          <select
            aria-label="Story to enter"
            value={storyId}
            onChange={(event) => setStoryId(event.target.value)}
            className="rounded-lg border border-stone-300 bg-white px-3 py-2"
          >
            <option value="">Choose a published story</option>
            {choices.map((story) => (
              <option key={story.id} value={story.id}>
                {story.title}
              </option>
            ))}
          </select>
          <button
            type="button"
            disabled={!storyId || busy}
            onClick={() =>
              change(`/challenges/${slug}/entries`, "POST", { storyId })
            }
            className="rounded-lg bg-stone-900 px-5 py-2 text-white disabled:opacity-50"
          >
            Enter challenge
          </button>
        </div>
      ) : null}
      {error ? <p className="mt-3 text-red-700">{error}</p> : null}

      <h2 className="mt-12 border-b border-stone-300 pb-2 text-2xl font-semibold">
        Entries ({entries.length})
      </h2>
      {entries.length === 0 ? (
        <p className="mt-3 text-stone-500">No entries yet.</p>
      ) : (
        <ul className="mt-3 grid grid-cols-2 gap-x-5 gap-y-8 sm:grid-cols-3 lg:grid-cols-4">
          {entries.map(({ story, isWinner }) => (
            <li key={story.id} className="flex flex-col gap-2">
              {isWinner ? (
                <p className="text-sm font-semibold text-amber-700">Winner</p>
              ) : null}
              <StoryCard story={story} />
              {challenge.status !== "past" &&
              mine.data?.stories.some((own) => own.id === story.id) ? (
                <button
                  type="button"
                  disabled={busy}
                  onClick={() =>
                    change(`/challenges/${slug}/entries/${story.id}`, "DELETE")
                  }
                  className="text-sm text-red-700 hover:underline"
                >
                  Withdraw entry
                </button>
              ) : null}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

// Location: frontend/src/components/ChallengeView.tsx
// End of file: ChallengeView.tsx
