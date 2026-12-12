// Project: Inkwell
// Location: frontend/src/components/InboxView.tsx
// Purpose: The inbox: every conversation, newest first, with the other person's
// name, a preview of the last message, how long ago it was, and a red number when
// there are unread messages. It updates the moment a new message arrives.

"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { useAuth } from "@/components/AuthProvider";
import { subscribeLive } from "@/lib/live";
import type { ConversationItem } from "@/lib/messageTypes";
import { timeAgo } from "@/lib/time";
import { useFetch } from "@/lib/useFetch";

export function InboxView() {
  const { user, ready } = useAuth();
  const [reload, setReload] = useState(0);

  const list = useFetch<{ conversations: ConversationItem[]; total: number }>(
    user ? "/messages/conversations?limit=50" : null,
    { reloadKey: reload, keepPrevious: true }
  );

  const userId = user?.id;
  useEffect(() => {
    if (!userId) return;
    return subscribeLive("message", () => setReload((current) => current + 1));
  }, [userId]);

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

  return (
    <div className="mx-auto max-w-2xl px-4 py-10">
      <h1 className="text-3xl font-bold">Messages</h1>

      <div className="mt-6">
        {list.error ? (
          <p className="text-red-700">{list.error}</p>
        ) : !list.data ? (
          <p className="text-stone-500">Loading...</p>
        ) : list.data.conversations.length === 0 ? (
          <div className="rounded-xl border border-dashed border-stone-300 p-10 text-center">
            <p className="text-stone-600">
              No messages yet. Open someone&apos;s page and press Message to start a
              conversation.
            </p>
          </div>
        ) : (
          <ul className="divide-y divide-stone-200 rounded-xl border border-stone-200 bg-white">
            {list.data.conversations.map((conversation) => {
              const last = conversation.lastMessage;
              const unread = conversation.unreadCount > 0;
              return (
                <li key={conversation.id}>
                  <Link
                    href={`/messages/${conversation.id}`}
                    className="flex items-center gap-3 px-4 py-4 hover:bg-stone-50"
                  >
                    <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-stone-700 to-stone-900 font-bold text-white/80">
                      {conversation.otherUser.displayName.slice(0, 1).toUpperCase()}
                    </div>
                    <div className="min-w-0 flex-1">
                      <div className="flex items-baseline justify-between gap-2">
                        <span className={unread ? "font-bold" : "font-semibold"}>
                          {conversation.otherUser.displayName}
                        </span>
                        <span className="shrink-0 text-xs text-stone-500">
                          {timeAgo(conversation.lastMessageAt)}
                        </span>
                      </div>
                      <p
                        className={`truncate text-sm ${unread ? "font-medium text-stone-900" : "text-stone-500"}`}
                      >
                        {last
                          ? `${last.senderId === user.id ? "You: " : ""}${last.body}`
                          : "No messages yet"}
                      </p>
                    </div>
                    {unread ? (
                      <span className="rounded-full bg-red-600 px-2 py-0.5 text-xs text-white">
                        {conversation.unreadCount}
                      </span>
                    ) : null}
                  </Link>
                </li>
              );
            })}
          </ul>
        )}
      </div>
    </div>
  );
}

// Location: frontend/src/components/InboxView.tsx
// End of file: InboxView.tsx
