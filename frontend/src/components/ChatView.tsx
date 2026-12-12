// Project: Inkwell
// Location: frontend/src/components/ChatView.tsx
// Purpose: One conversation. Messages from the other person appear on the left,
// yours on the right, oldest at the top. Type at the bottom and press Enter to
// send (Shift + Enter for a new line). New messages appear the moment they
// arrive, and opening the chat marks it as read. You can delete your own
// messages and block or unblock the other person. The conversation is found from
// the web address (/messages/the-id).

"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { FormMessage } from "@/components/AuthCard";
import { useAuth } from "@/components/AuthProvider";
import { api, errorMessage } from "@/lib/api";
import { subscribeLive } from "@/lib/live";
import type { ConversationReply } from "@/lib/messageTypes";
import { timeAgo } from "@/lib/time";
import { useFetch } from "@/lib/useFetch";

const PAGE_SIZE = 30;
const MAX_LIMIT = 100;

export function ChatView() {
  const { id } = useParams<{ id: string }>();
  const { user, ready } = useAuth();

  const [limit, setLimit] = useState(PAGE_SIZE);
  const [reload, setReload] = useState(0);
  const [draft, setDraft] = useState("");
  const [sending, setSending] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const chat = useFetch<ConversationReply>(
    user ? `/messages/conversations/${id}?limit=${limit}` : null,
    { reloadKey: reload, keepPrevious: true }
  );

  // A message for this conversation arrived: load it (which also marks it read).
  const userId = user?.id;
  useEffect(() => {
    if (!userId) return;
    return subscribeLive("message", (data) => {
      const payload = data as { conversationId?: string } | null;
      if (payload?.conversationId === id) setReload((current) => current + 1);
    });
  }, [userId, id]);

  // Scroll to the newest message when a new one appears (not when loading older).
  const bottom = useRef<HTMLDivElement>(null);
  const newestId = chat.data?.messages[0]?.id;
  useEffect(() => {
    bottom.current?.scrollIntoView({ block: "end" });
  }, [newestId]);

  if (!ready) return <p className="p-8 text-stone-500">Loading...</p>;

  if (!user) {
    return (
      <div className="mx-auto max-w-lg px-4 py-16 text-center">
        <h1 className="text-2xl font-bold">Messages</h1>
        <p className="mt-3 text-stone-600">Sign in to read your messages.</p>
        <Link
          href="/login"
          className="mt-6 inline-block rounded-lg bg-stone-900 px-5 py-2.5 text-white hover:bg-stone-700"
        >
          Sign in
        </Link>
      </div>
    );
  }

  if (chat.error && !chat.data) {
    return (
      <div className="mx-auto max-w-2xl px-4 py-16 text-center">
        <p className="text-red-700">{chat.error}</p>
        <Link href="/messages" className="mt-4 inline-block underline">
          Back to messages
        </Link>
      </div>
    );
  }
  if (!chat.data) return <p className="p-8 text-stone-500">Loading...</p>;

  const { otherUser, blockedByMe, hasMore } = chat.data;
  const ordered = [...chat.data.messages].reverse();

  async function send() {
    const body = draft.trim();
    if (!body || sending) return;
    setError(null);
    setSending(true);
    try {
      await api(`/messages/conversations/${id}/messages`, {
        method: "POST",
        body: { body },
      });
      setDraft("");
      setReload((current) => current + 1);
    } catch (problem) {
      setError(errorMessage(problem));
    } finally {
      setSending(false);
    }
  }

  async function removeMessage(messageId: string) {
    if (!window.confirm("Delete this message?")) return;
    setError(null);
    try {
      await api(`/messages/${messageId}`, { method: "DELETE" });
      setReload((current) => current + 1);
    } catch (problem) {
      setError(errorMessage(problem));
    }
  }

  async function toggleBlock() {
    if (
      !blockedByMe &&
      !window.confirm(`Block ${otherUser.displayName}? You will not be able to message each other.`)
    ) {
      return;
    }
    setError(null);
    try {
      await api(`/blocks/${otherUser.id}`, { method: blockedByMe ? "DELETE" : "PUT" });
      setReload((current) => current + 1);
    } catch (problem) {
      setError(errorMessage(problem));
    }
  }

  return (
    <div className="mx-auto flex max-w-2xl flex-col px-4 py-6">
      <div className="flex items-center justify-between gap-3 border-b border-stone-200 pb-3">
        <div>
          <Link href="/messages" className="text-sm text-stone-500 underline">
            &larr; Messages
          </Link>
          <h1 className="text-xl font-bold">
            <Link href={`/writers/${otherUser.username}`} className="hover:underline">
              {otherUser.displayName}
            </Link>
          </h1>
        </div>
        <button
          type="button"
          onClick={toggleBlock}
          className="rounded-lg border border-stone-300 px-3 py-1.5 text-sm hover:bg-stone-100"
        >
          {blockedByMe ? "Unblock" : "Block"}
        </button>
      </div>

      <div className="min-h-[50vh] space-y-3 py-4">
        {hasMore && limit < MAX_LIMIT ? (
          <div className="text-center">
            <button
              type="button"
              onClick={() => setLimit((current) => Math.min(MAX_LIMIT, current + PAGE_SIZE))}
              className="rounded-lg border border-stone-300 px-3 py-1.5 text-xs hover:bg-stone-100"
            >
              Load earlier messages
            </button>
          </div>
        ) : null}
        {hasMore && limit >= MAX_LIMIT ? (
          <p className="text-center text-xs text-stone-400">
            Older messages are not shown yet.
          </p>
        ) : null}

        {ordered.length === 0 ? (
          <p className="text-center text-stone-500">No messages yet. Say hello.</p>
        ) : (
          ordered.map((message) => {
            const mine = message.senderId === user.id;
            return (
              <div
                key={message.id}
                className={`flex ${mine ? "justify-end" : "justify-start"}`}
              >
                <div className="max-w-[80%]">
                  <div
                    className={`whitespace-pre-wrap break-words rounded-2xl px-4 py-2 text-sm ${
                      mine
                        ? "bg-stone-900 text-white"
                        : "border border-stone-200 bg-white text-stone-900"
                    }`}
                  >
                    {message.body}
                  </div>
                  <div
                    className={`mt-1 flex gap-3 text-xs text-stone-400 ${mine ? "justify-end" : ""}`}
                  >
                    <span>{timeAgo(message.createdAt)}</span>
                    {mine ? (
                      <button
                        type="button"
                        onClick={() => removeMessage(message.id)}
                        className="hover:underline"
                      >
                        Delete
                      </button>
                    ) : null}
                  </div>
                </div>
              </div>
            );
          })
        )}
        <div ref={bottom} />
      </div>

      {error ? (
        <div className="mb-3">
          <FormMessage kind="error">{error}</FormMessage>
        </div>
      ) : null}

      {blockedByMe ? (
        <p className="rounded-lg bg-stone-100 px-4 py-3 text-center text-sm text-stone-600">
          You blocked {otherUser.displayName}. Unblock them to send a message.
        </p>
      ) : (
        <div className="flex items-end gap-2">
          <textarea
            rows={2}
            maxLength={2000}
            value={draft}
            onChange={(event) => setDraft(event.target.value)}
            onKeyDown={(event) => {
              if (event.key === "Enter" && !event.shiftKey) {
                event.preventDefault();
                void send();
              }
            }}
            placeholder="Write a message..."
            className="w-full rounded-lg border border-stone-300 px-3 py-2 text-sm outline-none focus:border-stone-900"
          />
          <button
            type="button"
            disabled={sending || !draft.trim()}
            onClick={() => void send()}
            className="rounded-lg bg-stone-900 px-5 py-2.5 text-sm text-white hover:bg-stone-700 disabled:opacity-50"
          >
            {sending ? "..." : "Send"}
          </button>
        </div>
      )}
    </div>
  );
}

// Location: frontend/src/components/ChatView.tsx
// End of file: ChatView.tsx
