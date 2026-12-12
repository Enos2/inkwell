// Project: Inkwell
// Location: frontend/src/components/MessagesLink.tsx
// Purpose: The "Messages" link in the top bar, with a red number showing how many
// conversations have something new. It updates the moment a message arrives (live)
// and whenever the person moves to another page.

"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { useAuth } from "@/components/AuthProvider";
import { subscribeLive } from "@/lib/live";
import { useFetch } from "@/lib/useFetch";

export function MessagesLink() {
  const { user } = useAuth();
  const pathname = usePathname();
  const [reload, setReload] = useState(0);

  // The page address is added so the number refreshes after reading a chat.
  const count = useFetch<{ unreadConversations: number }>(
    user ? `/messages/unread-count?p=${encodeURIComponent(pathname)}` : null,
    { reloadKey: reload, keepPrevious: true }
  );

  const userId = user?.id;
  useEffect(() => {
    if (!userId) return;
    return subscribeLive("message", () => setReload((current) => current + 1));
  }, [userId]);

  if (!user) return null;

  const unread = count.data?.unreadConversations ?? 0;

  return (
    <Link
      href="/messages"
      aria-label={`Messages, ${unread} with new messages`}
      className="rounded-lg border border-stone-300 px-3 py-1.5 hover:bg-stone-100"
    >
      Messages
      {unread > 0 ? (
        <span className="ml-2 rounded-full bg-red-600 px-1.5 py-0.5 text-xs text-white">
          {unread > 99 ? "99+" : unread}
        </span>
      ) : null}
    </Link>
  );
}

// Location: frontend/src/components/MessagesLink.tsx
// End of file: MessagesLink.tsx
