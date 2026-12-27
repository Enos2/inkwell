// Project: Inkwell
// Location: frontend/src/app/notifications/page.tsx
// Purpose: Every notification, newest first, with pages (/notifications).

"use client";

import Link from "next/link";
import { useState } from "react";
import { useAuth } from "@/components/AuthProvider";
import { api, errorMessage } from "@/lib/api";
import { timeAgo } from "@/lib/time";
import type { NotificationItem } from "@/lib/types";
import { useFetch } from "@/lib/useFetch";

const SIZE = 20;
const button = "rounded-lg border border-stone-300 px-3 py-1.5 text-sm disabled:opacity-50";

// The same rule as the bell: some older links are named differently.
function pageFor(link: string) {
  if (!link.startsWith("/") || link.startsWith("//") || link.includes("\\")) return null;
  if (link === "/collaborations/invitations") return "/invitations";
  return link.replace(/^\/users\//, "/writers/");
}

export default function NotificationsPage() {
  const { user } = useAuth();
  const [page, setPage] = useState(1);
  const [reloadKey, setReloadKey] = useState(0);
  const [problem, setProblem] = useState<string | null>(null);
  const list = useFetch<{ notifications: NotificationItem[]; total: number }>(
    user ? `/notifications?page=${page}&limit=${SIZE}` : null,
    { reloadKey, keepPrevious: true }
  );

  if (!user) {
    return (
      <p className="p-8 text-center">
        <Link href="/login" className="underline">Sign in</Link> to see your notifications.
      </p>
    );
  }

  async function markAll() {
    setProblem(null);
    try {
      await api("/notifications/read-all", { method: "POST" });
      setReloadKey((key) => key + 1);
    } catch (error) {
      setProblem(errorMessage(error));
    }
  }

  const items = list.data?.notifications ?? [];
  const last = Math.max(1, Math.ceil((list.data?.total ?? 0) / SIZE));

  return (
    <div className="mx-auto max-w-2xl px-4 py-10">
      <div className="flex items-center justify-between gap-3">
        <h1 className="text-3xl font-bold">Notifications</h1>
        <button type="button" onClick={markAll} className={button}>Mark all as read</button>
      </div>
      {(problem ?? list.error) ? <p className="mt-4 text-red-700">{problem ?? list.error}</p> : null}
      {list.data && items.length === 0 ? <p className="mt-6 text-stone-500">Nothing yet.</p> : null}
      <ul className="mt-6 space-y-2">
        {items.map((item) => {
          const target = item.link ? pageFor(item.link) : null;
          return (
            <li key={item.id} className={`rounded-xl border border-stone-200 bg-white p-3 ${item.isRead ? "" : "font-semibold"}`}>
              {target ? (
                <Link
                  href={target}
                  className="hover:underline"
                  onClick={() => api(`/notifications/${item.id}/read`, { method: "POST" }).catch(() => undefined)}
                >
                  {item.message}
                </Link>
              ) : (
                item.message
              )}
              <span className="block text-xs font-normal text-stone-500">{timeAgo(item.createdAt)}</span>
            </li>
          );
        })}
      </ul>
      {last > 1 ? (
        <div className="mt-4 flex items-center justify-between">
          <button type="button" className={button} disabled={page <= 1} onClick={() => setPage(page - 1)}>Newer</button>
          <span className="text-sm text-stone-500">Page {page} of {last}</span>
          <button type="button" className={button} disabled={page >= last} onClick={() => setPage(page + 1)}>Older</button>
        </div>
      ) : null}
    </div>
  );
}
