// Project: Inkwell
// Location: frontend/src/components/NotificationBell.tsx
// Purpose: The bell in the top bar. It shows how many notifications are unread,
// opens a list of the latest ones, and lets the person open one (which marks it
// as read) or mark them all as read. While the person is signed in it listens on
// the shared live connection, so a new notification appears at once without
// reloading the page.

"use client";

import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { useAuth } from "@/components/AuthProvider";
import { api } from "@/lib/api";
import { subscribeLive } from "@/lib/live";
import { timeAgo } from "@/lib/time";
import { useFetch } from "@/lib/useFetch";
import type { NotificationItem } from "@/lib/types";

// Turns a notification's link into a page on this website. Some older links are
// named differently, and anything that is not a path on this site is ignored.
function pageFor(link: string) {
  if (!link.startsWith("/") || link.startsWith("//") || link.includes("\\")) return null;
  if (link === "/collaborations/invitations") return "/invitations";
  return link.replace(/^\/users\//, "/writers/");
}

export function NotificationBell() {
  const { user } = useAuth();
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [reload, setReload] = useState(0);

  const count = useFetch<{ unreadCount: number }>(
    user ? "/notifications/unread-count" : null,
    { reloadKey: reload, keepPrevious: true }
  );
  const list = useFetch<{ notifications: NotificationItem[] }>(
    user && open ? "/notifications?limit=10" : null,
    { reloadKey: reload, keepPrevious: true }
  );

  // Live updates: the backend pushes an event the moment something new arrives.
  const userId = user?.id;
  useEffect(() => {
    if (!userId) return;
    return subscribeLive("notification", () =>
      setReload((current) => current + 1)
    );
  }, [userId]);

  if (!user) return null;

  const unread = count.data?.unreadCount ?? 0;

  async function openItem(item: NotificationItem) {
    setOpen(false);
    if (!item.isRead) {
      await api(`/notifications/${item.id}/read`, { method: "POST" }).catch(
        () => undefined
      );
      setReload((current) => current + 1);
    }
    const page = item.link ? pageFor(item.link) : null;
    if (page) router.push(page);
  }

  async function markAllRead() {
    await api("/notifications/read-all", { method: "POST" }).catch(
      () => undefined
    );
    setReload((current) => current + 1);
  }

  return (
    <div className="relative">
      <button
        type="button"
        onClick={() => setOpen((current) => !current)}
        aria-label={`Notifications, ${unread} unread`}
        aria-expanded={open}
        className="relative rounded-lg border border-stone-300 px-3 py-1.5 hover:bg-stone-100"
      >
        Alerts
        {unread > 0 ? (
          <span className="ml-2 rounded-full bg-red-600 px-1.5 py-0.5 text-xs text-white">
            {unread > 99 ? "99+" : unread}
          </span>
        ) : null}
      </button>

      {open ? (
        <>
          <button
            type="button"
            aria-label="Close notifications"
            onClick={() => setOpen(false)}
            className="fixed inset-0 z-10 cursor-default"
          />
          <div className="absolute right-0 z-20 mt-2 w-80 max-w-[90vw] rounded-xl border border-stone-200 bg-white shadow-lg">
            <div className="flex items-center justify-between border-b border-stone-200 px-4 py-2">
              <span className="font-semibold">Notifications</span>
              <button
                type="button"
                onClick={markAllRead}
                className="text-xs text-stone-500 underline"
              >
                Mark all as read
              </button>
            </div>
            <ul className="max-h-96 overflow-y-auto">
              {!list.data ? (
                <li className="px-4 py-6 text-center text-stone-500">Loading...</li>
              ) : list.data.notifications.length === 0 ? (
                <li className="px-4 py-6 text-center text-stone-500">
                  Nothing new yet.
                </li>
              ) : (
                list.data.notifications.map((item) => (
                  <li key={item.id}>
                    <button
                      type="button"
                      onClick={() => openItem(item)}
                      className={`block w-full px-4 py-3 text-left text-sm hover:bg-stone-50 ${item.isRead ? "" : "bg-sky-50"}`}
                    >
                      <span className="block">{item.message}</span>
                      <span className="mt-1 block text-xs text-stone-500">
                        {timeAgo(item.createdAt)}
                      </span>
                    </button>
                  </li>
                ))
              )}
            </ul>
          </div>
        </>
      ) : null}
    </div>
  );
}

// Location: frontend/src/components/NotificationBell.tsx
// End of file: NotificationBell.tsx
