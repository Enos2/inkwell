// Project: Inkwell
// Location: frontend/src/components/AdminLog.tsx
// Purpose: The admin activity log: every action admins took (approving a writer,
// hiding a story, suspending someone, changing a rank, switching maintenance mode,
// and so on), newest first, with who did it, who it was done to, when, and the
// extra details. Only admins with the "view the activity log" ability can open it.

"use client";

import { useState } from "react";
import { AdminShell } from "@/components/AdminShell";
import { describeAction, RANK_NAMES, summarizeDetails } from "@/lib/adminTools";
import type { LogEntry } from "@/lib/adminTypes";
import { timeAgo } from "@/lib/time";
import { useFetch } from "@/lib/useFetch";

const PAGE_SIZE = 30;

function Body() {
  const [page, setPage] = useState(1);
  const list = useFetch<{ logs: LogEntry[]; total: number }>(
    `/admin/logs?page=${page}&limit=${PAGE_SIZE}`,
    { keepPrevious: true }
  );

  if (list.error) return <p className="text-red-700">{list.error}</p>;
  if (!list.data) return <p className="text-stone-500">Loading...</p>;

  const lastPage = Math.max(1, Math.ceil(list.data.total / PAGE_SIZE));

  return (
    <div className="space-y-4">
      {list.data.logs.length === 0 ? (
        <p className="text-stone-500">Nothing has been logged yet.</p>
      ) : (
        <ul className="divide-y divide-stone-200 rounded-xl border border-stone-200 bg-white">
          {list.data.logs.map((entry) => {
            const details = summarizeDetails(entry.details);
            return (
              <li key={entry.id} className="px-4 py-3 text-sm">
                <p>
                  <span className="font-medium">{describeAction(entry.action)}</span>
                  {entry.targetUser ? (
                    <span className="text-stone-600"> &middot; @{entry.targetUser.username}</span>
                  ) : null}
                </p>
                <p className="text-xs text-stone-500">
                  {entry.actor
                    ? `by @${entry.actor.username}${entry.actor.adminRank ? ` (${RANK_NAMES[entry.actor.adminRank]})` : ""}`
                    : "by the system"}{" "}
                  &middot; {timeAgo(entry.createdAt)}
                </p>
                {details ? (
                  <p className="mt-1 break-all font-mono text-xs text-stone-500">{details}</p>
                ) : null}
              </li>
            );
          })}
        </ul>
      )}

      <div className="flex items-center justify-center gap-4 text-sm">
        <button
          type="button"
          disabled={page <= 1}
          onClick={() => setPage((current) => current - 1)}
          className="rounded-lg border border-stone-300 px-4 py-2 disabled:opacity-40"
        >
          Newer
        </button>
        <span className="text-stone-600">
          Page {page} of {lastPage}
        </span>
        <button
          type="button"
          disabled={page >= lastPage}
          onClick={() => setPage((current) => current + 1)}
          className="rounded-lg border border-stone-300 px-4 py-2 disabled:opacity-40"
        >
          Older
        </button>
      </div>
    </div>
  );
}

export function AdminLog() {
  return (
    <AdminShell title="Activity log" allow={["VIEW_ACTIVITY_LOG"]}>
      <Body />
    </AdminShell>
  );
}

// Location: frontend/src/components/AdminLog.tsx
// End of file: AdminLog.tsx
