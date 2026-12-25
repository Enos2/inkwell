// Project: Inkwell
// Location: frontend/src/components/CoAuthors.tsx
// Purpose: A writer picks one of their stories, invites co-authors by username,
// and removes people or cancels invitations.

"use client";

import { useState } from "react";
import { api, errorMessage } from "@/lib/api";
import type { MyStoriesReply } from "@/lib/types";
import { useFetch } from "@/lib/useFetch";

type Reply = {
  collaborators: { id: string; status: string; user: { id: string; username: string; displayName: string } }[];
};

const field = "w-full rounded-lg border border-stone-300 bg-white px-3 py-2";

export function CoAuthors() {
  const [storyId, setStoryId] = useState("");
  const [username, setUsername] = useState("");
  const [reloadKey, setReloadKey] = useState(0);
  const [error, setError] = useState<string | null>(null);
  const mine = useFetch<MyStoriesReply>("/stories/mine?limit=50");
  const base = `/collaborations/stories/${storyId}`;
  const list = useFetch<Reply>(storyId ? base : null, { reloadKey });

  async function send(path: string, method: "POST" | "DELETE", body?: object) {
    setError(null);
    try {
      await api(path, { method, body });
      setReloadKey((key) => key + 1);
      return true;
    } catch (problem) {
      setError(errorMessage(problem));
      return false;
    }
  }

  async function invite(event: React.SyntheticEvent) {
    event.preventDefault();
    if (await send(`${base}/invite`, "POST", { username: username.trim() })) setUsername("");
  }

  return (
    <div className="mx-auto max-w-3xl px-4 py-10">
      <h1 className="text-3xl font-bold">Co-authors</h1>
      <select
        aria-label="Story"
        value={storyId}
        onChange={(event) => {
          setStoryId(event.target.value);
          setError(null);
        }}
        className={`${field} mt-6`}
      >
        <option value="">Choose one of your stories</option>
        {mine.data?.stories.map((story) => (
          <option key={story.id} value={story.id}>{story.title}</option>
        ))}
      </select>
      {(error ?? mine.error ?? list.error) ? (
        <p className="mt-3 text-red-700">{error ?? mine.error ?? list.error}</p>
      ) : null}

      {storyId ? (
        <>
          <form onSubmit={invite} className="mt-4 flex gap-2">
            <input required placeholder="Username" aria-label="Username" value={username} onChange={(event) => setUsername(event.target.value)} className={field} />
            <button type="submit" className="rounded-lg bg-stone-900 px-5 py-2 text-white">Invite</button>
          </form>
          {list.data?.collaborators.length === 0 ? (
            <p className="mt-6 text-stone-500">No co-authors yet.</p>
          ) : null}
          <ul className="mt-6 space-y-3">
            {list.data?.collaborators.map((row) => (
              <li key={row.id} className="flex items-center justify-between gap-3 rounded-xl border border-stone-200 bg-white p-4">
                <span>
                  {row.user.displayName} <span className="text-sm text-stone-500">({row.status.toLowerCase()})</span>
                </span>
                <button
                  type="button"
                  className="text-sm text-red-700 underline"
                  onClick={() => {
                    if (window.confirm(`Remove ${row.user.displayName}?`)) {
                      send(`${base}/members/${row.user.id}`, "DELETE");
                    }
                  }}
                >
                  Remove
                </button>
              </li>
            ))}
          </ul>
        </>
      ) : null}
    </div>
  );
}

// Location: frontend/src/components/CoAuthors.tsx
// End of file: CoAuthors.tsx
