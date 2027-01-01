// Project: Inkwell
// Location: frontend/src/components/Comments.tsx
// Purpose: The comments section under a story or a chapter. Signed-in readers
// can write a comment, reply to a comment or a reply, like comments, and edit or
// delete their own. The first few replies are shown, with a button to see them
// all. Comments are plain text, so they are always safe to show. Pass a chapterId
// for chapter comments; leave it out for comments on the story itself.

"use client";

import Link from "next/link";
import { useState } from "react";
import { FormMessage } from "@/components/AuthCard";
import { useAuth } from "@/components/AuthProvider";
import { api, errorMessage } from "@/lib/api";
import { timeAgo } from "@/lib/time";
import { HideCommentButton } from "@/components/HideCommentButton";
import { ReportButton } from "@/components/ReportButton";
import { useFetch } from "@/lib/useFetch";
import type { CommentData } from "@/lib/types";

type Scope = { storyId: string; chapterId?: string };
type ListReply = { comments: CommentData[]; total: number; hasMore: boolean };

function CommentForm({
  scope,
  parentId,
  placeholder,
  submitLabel,
  onPosted,
  onCancel,
}: {
  scope: Scope;
  parentId?: string;
  placeholder: string;
  submitLabel: string;
  onPosted: () => void;
  onCancel?: () => void;
}) {
  const [body, setBody] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  async function handleSubmit(event: React.FormEvent) {
    event.preventDefault();
    if (!body.trim()) return;
    setError(null);
    setBusy(true);
    try {
      await api("/comments", {
        method: "POST",
        body: {
          storyId: scope.storyId,
          chapterId: scope.chapterId,
          parentId,
          body: body.trim(),
        },
      });
      setBody("");
      onPosted();
    } catch (problem) {
      setError(errorMessage(problem));
    } finally {
      setBusy(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-2">
      {error ? <FormMessage kind="error">{error}</FormMessage> : null}
      <textarea
        rows={3}
        maxLength={2000}
        required
        value={body}
        onChange={(event) => setBody(event.target.value)}
        placeholder={placeholder}
        onKeyDown={(event) => {
          if (event.key === "Enter" && (event.ctrlKey || event.metaKey) && !busy) {
            event.currentTarget.form?.requestSubmit();
          }
        }}
        className="w-full rounded-lg border border-stone-300 px-3 py-2 text-sm outline-none focus:border-stone-900"
      />
      <div className="flex gap-2">
        <button
          type="submit"
          disabled={busy}
          className="rounded-lg bg-stone-900 px-4 py-1.5 text-sm text-white hover:bg-stone-700 disabled:opacity-60"
        >
          {busy ? "Posting..." : submitLabel}
        </button>
        {onCancel ? (
          <button
            type="button"
            onClick={onCancel}
            className="rounded-lg border border-stone-300 px-4 py-1.5 text-sm hover:bg-stone-100"
          >
            Cancel
          </button>
        ) : null}
      </div>
    </form>
  );
}

function CommentItem({
  comment,
  scope,
  isReply,
  onChanged,
}: {
  comment: CommentData;
  scope: Scope;
  isReply: boolean;
  onChanged: () => void;
}) {
  const { user } = useAuth();
  const [body, setBody] = useState(comment.body);
  const [liked, setLiked] = useState(comment.likedByMe);
  const [likeCount, setLikeCount] = useState(comment.likeCount);
  const [replying, setReplying] = useState(false);
  const [editing, setEditing] = useState(false);
  const [draft, setDraft] = useState(comment.body);
  const [moreReplies, setMoreReplies] = useState<CommentData[] | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  const isMine = !!user && user.id === comment.author.id;
  const replies = moreReplies ?? comment.replies ?? [];
  const hasUnseenReplies =
    !isReply && moreReplies === null && comment.replyCount > replies.length;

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
      if (!user) throw new Error("Please sign in to like comments.");
      const reply = await api<{ liked: boolean; likeCount: number }>(
        `/likes/comments/${comment.id}`,
        { method: liked ? "DELETE" : "PUT" }
      );
      setLiked(reply.liked);
      setLikeCount(reply.likeCount);
    });

  const showAllReplies = () =>
    act(async () => {
      const reply = await api<{ replies: CommentData[] }>(
        `/comments/${comment.id}/replies?limit=50`
      );
      setMoreReplies(reply.replies);
    });

  const saveEdit = () =>
    act(async () => {
      await api(`/comments/${comment.id}`, {
        method: "PATCH",
        body: { body: draft.trim() },
      });
      setBody(draft.trim());
      setEditing(false);
    });

  const remove = () =>
    act(async () => {
      if (!window.confirm("Delete this comment?")) return;
      await api(`/comments/${comment.id}`, { method: "DELETE" });
      onChanged();
    });

  return (
    <div className={isReply ? "mt-4 border-l-2 border-stone-200 pl-4" : "mt-6"}>
      <p className="text-sm">
        <span className="font-semibold">{comment.author.displayName}</span>{" "}
        <span className="text-stone-500">{timeAgo(comment.createdAt)}</span>
      </p>

      {editing ? (
        <div className="mt-2 space-y-2">
          <textarea
            rows={3}
            maxLength={2000}
            value={draft}
            onChange={(event) => setDraft(event.target.value)}
            className="w-full rounded-lg border border-stone-300 px-3 py-2 text-sm"
          />
          <div className="flex gap-2">
            <button
              type="button"
              disabled={busy || !draft.trim()}
              onClick={saveEdit}
              className="rounded-lg bg-stone-900 px-4 py-1.5 text-sm text-white disabled:opacity-60"
            >
              Save
            </button>
            <button
              type="button"
              onClick={() => {
                setEditing(false);
                setDraft(body);
              }}
              className="rounded-lg border border-stone-300 px-4 py-1.5 text-sm"
            >
              Cancel
            </button>
          </div>
        </div>
      ) : (
        <p className="mt-1 whitespace-pre-line text-stone-800">{body}</p>
      )}

      {error ? (
        <div className="mt-2">
          <FormMessage kind="error">{error}</FormMessage>
        </div>
      ) : null}

      <div className="mt-2 flex flex-wrap gap-4 text-xs text-stone-500">
        <button
          type="button"
          disabled={busy}
          onClick={toggleLike}
          className={liked ? "font-bold text-stone-900" : "hover:underline"}
        >
          {liked ? "Liked" : "Like"} ({likeCount})
        </button>
        {user ? (
          <button
            type="button"
            onClick={() => setReplying((open) => !open)}
            className="hover:underline"
          >
            Reply
          </button>
        ) : null}
        {!isMine ? <HideCommentButton commentId={comment.id} onHidden={onChanged} /> : null}
        {user && !isMine ? (
          <ReportButton targetType="COMMENT" targetId={comment.id} />
        ) : null}
        {isMine && !editing ? (
          <>
            <button
              type="button"
              onClick={() => setEditing(true)}
              className="hover:underline"
            >
              Edit
            </button>
            <button
              type="button"
              disabled={busy}
              onClick={remove}
              className="hover:underline"
            >
              Delete
            </button>
          </>
        ) : null}
      </div>

      {replying ? (
        <div className="mt-3">
          <CommentForm
            scope={scope}
            parentId={comment.id}
            placeholder={`Reply to ${comment.author.displayName}`}
            submitLabel="Reply"
            onPosted={() => {
              setReplying(false);
              setMoreReplies(null);
              onChanged();
            }}
            onCancel={() => setReplying(false)}
          />
        </div>
      ) : null}

      {replies.map((reply) => (
        <CommentItem
          key={reply.id}
          comment={reply}
          scope={scope}
          isReply
          onChanged={onChanged}
        />
      ))}

      {hasUnseenReplies ? (
        <button
          type="button"
          disabled={busy}
          onClick={showAllReplies}
          className="mt-3 text-xs underline"
        >
          View all {comment.replyCount} replies
        </button>
      ) : null}
    </div>
  );
}

export function Comments({ storyId, chapterId }: Scope) {
  const { user, ready } = useAuth();
  const [limit, setLimit] = useState(10);
  const [reload, setReload] = useState(0);

  const path = `/comments?storyId=${storyId}${
    chapterId ? `&chapterId=${chapterId}` : ""
  }&limit=${limit}`;
  const list = useFetch<ListReply>(path, { reloadKey: reload, keepPrevious: true });

  const scope: Scope = { storyId, chapterId };
  const refresh = () => setReload((count) => count + 1);

  return (
    <section className="mt-12">
      <h2 className="text-xl font-semibold">
        Comments{list.data ? ` (${list.data.total})` : ""}
      </h2>

      <div className="mt-4">
        {!ready ? null : user ? (
          <CommentForm
            scope={scope}
            placeholder="Write a comment..."
            submitLabel="Post comment"
            onPosted={refresh}
          />
        ) : (
          <p className="text-sm text-stone-600">
            <Link href="/login" className="underline">
              Sign in
            </Link>{" "}
            to join the conversation.
          </p>
        )}
      </div>

      {list.error ? (
        <p className="mt-4 text-red-700">{list.error}</p>
      ) : !list.data ? (
        <p className="mt-4 text-stone-500">Loading comments...</p>
      ) : list.data.comments.length === 0 ? (
        <p className="mt-4 text-stone-500">No comments yet. Be the first.</p>
      ) : (
        <>
          {list.data.comments.map((comment) => (
            <CommentItem
              key={comment.id}
              comment={comment}
              scope={scope}
              isReply={false}
              onChanged={refresh}
            />
          ))}
          {list.data.hasMore ? (
            <button
              type="button"
              onClick={() => setLimit((current) => Math.min(50, current + 10))}
              className="mt-6 rounded-lg border border-stone-300 px-4 py-2 text-sm hover:bg-stone-100"
            >
              Load more comments
            </button>
          ) : null}
        </>
      )}
    </section>
  );
}

// Location: frontend/src/components/Comments.tsx
// End of file: Comments.tsx
