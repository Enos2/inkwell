// Project: Inkwell
// Location: frontend/src/components/ParagraphThread.tsx
// Purpose: Comments on one paragraph of a chapter, opened from under it.

"use client";

import { useState } from "react";
import { useAuth } from "@/components/AuthProvider";
import { api, errorMessage } from "@/lib/api";
import type { CommentData } from "@/lib/types";
import { useFetch } from "@/lib/useFetch";

type Props = { storyId: string; chapterId: string; index: number };

export function ParagraphThread({ storyId, chapterId, index }: Props) {
  const { user } = useAuth();
  const [open, setOpen] = useState(false);
  const [body, setBody] = useState("");
  const [reloadKey, setReloadKey] = useState(0);
  const [error, setError] = useState<string | null>(null);
  const list = useFetch<{ comments: CommentData[] }>(
    open ? `/comments?storyId=${storyId}&chapterId=${chapterId}&paragraphIndex=${index}` : null,
    { reloadKey, keepPrevious: true }
  );

  async function post(event: React.SyntheticEvent) {
    event.preventDefault();
    setError(null);
    try {
      await api("/comments", { method: "POST", body: { storyId, chapterId, paragraphIndex: index, body: body.trim() } });
      setBody("");
      setReloadKey((key) => key + 1);
    } catch (problem) {
      setError(errorMessage(problem));
    }
  }

  return (
    <div className="mt-1 text-sm">
      <button type="button" aria-expanded={open} onClick={() => setOpen(!open)} className="opacity-50 hover:underline hover:opacity-100">
        {open ? "Close notes" : "Notes"}
      </button>
      {open ? (
        <div className="mt-2 space-y-2 border-l-2 border-stone-300 pl-3">
          {(error ?? list.error) ? <p className="text-red-700">{error ?? list.error}</p> : null}
          {list.data?.comments.length === 0 ? <p className="opacity-70">No notes on this paragraph yet.</p> : null}
          {list.data?.comments.map((comment) => (
            <p key={comment.id}>
              <strong>{comment.author.displayName}:</strong> {comment.body}
            </p>
          ))}
          {user ? (
            <form onSubmit={post} className="flex gap-2">
              <input required maxLength={2000} aria-label="Your note" placeholder="Add a note" value={body} onChange={(event) => setBody(event.target.value)} className="w-full rounded-lg border border-stone-300 bg-white px-3 py-1.5 text-stone-900" />
              <button type="submit" className="rounded-lg border border-stone-300 px-3 py-1.5">Post</button>
            </form>
          ) : null}
        </div>
      ) : null}
    </div>
  );
}

// Location: frontend/src/components/ParagraphThread.tsx
// End of file: ParagraphThread.tsx
