// Project: Inkwell
// Location: frontend/src/components/AdminUsers.tsx
// Purpose: People moderation. Search everyone by name, filter by active,
// suspended or banned, open a person's details (stories, reports about them, recent
// admin actions, and their email if your rank allows it), and suspend, ban or
// restore them. Each action needs its own ability and asks for a reason that is
// kept in the activity log. Admins cannot be moderated here.

"use client";

import Link from "next/link";
import { useState } from "react";
import { FormMessage } from "@/components/AuthCard";
import { useAuth } from "@/components/AuthProvider";
import { AdminShell } from "@/components/AdminShell";
import { describeAction, RANK_NAMES } from "@/lib/adminTools";
import type { ModeratedUser, UserDetail } from "@/lib/adminTypes";
import { api, errorMessage } from "@/lib/api";
import { timeAgo } from "@/lib/time";
import { useFetch } from "@/lib/useFetch";

const PAGE_SIZE = 20;
type Filter = "" | "ACTIVE" | "SUSPENDED" | "BANNED";

const STATUS_STYLES: Record<ModeratedUser["status"], string> = {
  ACTIVE: "bg-emerald-100 text-emerald-800",
  SUSPENDED: "bg-amber-100 text-amber-800",
  BANNED: "bg-red-100 text-red-800",
};

function Details({ userId }: { userId: string }) {
  const detail = useFetch<UserDetail>(`/admin/directory/users/${userId}`);

  if (detail.error) return <p className="text-sm text-red-700">{detail.error}</p>;
  if (!detail.data) return <p className="text-sm text-stone-500">Loading...</p>;

  const { user, stories, reports, recentAdminActions } = detail.data;
  const storyText =
    Object.entries(stories)
      .map(([status, count]) => `${count} ${status.toLowerCase()}`)
      .join(", ") || "none";

  return (
    <div className="mt-3 space-y-1 rounded-lg bg-stone-50 p-3 text-xs text-stone-700">
      <p>
        Email: {user.email ?? "hidden for your rank"}
        {user.emailVerifiedAt ? " (verified)" : user.email ? " (not verified)" : ""}
        {user.country ? ` \u00b7 Country: ${user.country}` : ""}
      </p>
      <p>
        Joined {new Date(user.createdAt).toLocaleDateString()} &middot;{" "}
        {user.commentCount} comments &middot; {user.followerCount} followers &middot;{" "}
        {user.followingCount} following
      </p>
      <p>Stories: {storyText}</p>
      <p>
        Reports about this person: {reports.total} ({reports.open} open)
        {user.premiumUntil
          ? ` \u00b7 Premium until ${new Date(user.premiumUntil).toLocaleDateString()}`
          : ""}
      </p>
      {user.statusReason ? <p>Reason on file: {user.statusReason}</p> : null}
      {recentAdminActions.length > 0 ? (
        <div>
          <p className="font-medium">Recent admin actions</p>
          <ul>
            {recentAdminActions.map((action) => (
              <li key={action.id}>
                {describeAction(action.action)}
                {action.actor ? ` by @${action.actor.username}` : ""} &middot;{" "}
                {timeAgo(action.createdAt)}
              </li>
            ))}
          </ul>
        </div>
      ) : null}
    </div>
  );
}

function UserRow({ person, onChanged }: { person: ModeratedUser; onChanged: () => void }) {
  const { permissions } = useAuth();
  const [open, setOpen] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [message, setMessage] = useState<string | null>(null);

  const canSuspend = permissions.includes("SUSPEND_USERS");
  const canBan = permissions.includes("BAN_USERS");

  async function act(work: () => Promise<string | null>) {
    setError(null);
    setMessage(null);
    setBusy(true);
    try {
      const done = await work();
      if (done) {
        setMessage(done);
        onChanged();
      }
    } catch (problem) {
      setError(errorMessage(problem));
    } finally {
      setBusy(false);
    }
  }

  const suspend = () =>
    act(async () => {
      const days = Number(window.prompt("Suspend for how many days? (1 to 365)"));
      if (!Number.isInteger(days) || days < 1 || days > 365) return null;
      const reason = window.prompt("Reason (kept in the activity log)");
      if (!reason || reason.trim().length < 3) return null;
      await api(`/admin/moderation/users/${person.id}/suspend`, {
        method: "POST",
        body: { reason: reason.trim(), days },
      });
      return `Suspended for ${days} days.`;
    });

  const ban = () =>
    act(async () => {
      if (!window.confirm(`Ban ${person.displayName}? They will lose access to Inkwell.`)) {
        return null;
      }
      const reason = window.prompt("Reason (kept in the activity log)");
      if (!reason || reason.trim().length < 3) return null;
      await api(`/admin/moderation/users/${person.id}/ban`, {
        method: "POST",
        body: { reason: reason.trim() },
      });
      return "Person banned.";
    });

  const restore = () =>
    act(async () => {
      if (!window.confirm(`Restore ${person.displayName}'s account?`)) return null;
      await api(`/admin/moderation/users/${person.id}/restore`, { method: "POST" });
      return "Account restored.";
    });

  return (
    <li className="px-4 py-4">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <p className="font-semibold">
            <Link href={`/writers/${person.username}`} className="hover:underline">
              {person.displayName}
            </Link>{" "}
            <span className="font-normal text-stone-500">@{person.username}</span>
          </p>
          <p className="mt-1 flex flex-wrap items-center gap-2 text-xs">
            <span className={`rounded px-2 py-0.5 ${STATUS_STYLES[person.status]}`}>
              {person.status.toLowerCase()}
              {person.status === "SUSPENDED" && person.bannedUntil
                ? ` until ${new Date(person.bannedUntil).toLocaleDateString()}`
                : ""}
            </span>
            {person.writerStatus === "APPROVED" ? (
              <span className="rounded bg-stone-100 px-2 py-0.5">writer</span>
            ) : null}
            {person.adminRank ? (
              <span className="rounded bg-violet-100 px-2 py-0.5 text-violet-800">
                {RANK_NAMES[person.adminRank]}
              </span>
            ) : null}
            <span className="text-stone-500">joined {timeAgo(person.createdAt)}</span>
          </p>
          {person.statusReason ? (
            <p className="mt-1 text-xs text-stone-500">Reason: {person.statusReason}</p>
          ) : null}
        </div>

        <div className="flex flex-wrap gap-2 text-sm">
          <button
            type="button"
            onClick={() => setOpen((current) => !current)}
            className="rounded-lg border border-stone-300 px-3 py-1.5 hover:bg-stone-100"
          >
            {open ? "Hide details" : "Details"}
          </button>
          {person.status === "ACTIVE" ? (
            <>
              {canSuspend ? (
                <button
                  type="button"
                  disabled={busy}
                  onClick={suspend}
                  className="rounded-lg border border-red-300 px-3 py-1.5 text-red-800 hover:bg-red-50 disabled:opacity-60"
                >
                  Suspend
                </button>
              ) : null}
              {canBan ? (
                <button
                  type="button"
                  disabled={busy}
                  onClick={ban}
                  className="rounded-lg border border-red-300 px-3 py-1.5 text-red-800 hover:bg-red-50 disabled:opacity-60"
                >
                  Ban
                </button>
              ) : null}
            </>
          ) : (
            <button
              type="button"
              disabled={busy}
              onClick={restore}
              className="rounded-lg bg-emerald-700 px-3 py-1.5 text-white hover:bg-emerald-800 disabled:opacity-60"
            >
              Restore
            </button>
          )}
        </div>
      </div>

      {error ? (
        <div className="mt-2">
          <FormMessage kind="error">{error}</FormMessage>
        </div>
      ) : null}
      {message ? (
        <div className="mt-2">
          <FormMessage kind="success">{message}</FormMessage>
        </div>
      ) : null}
      {open ? <Details userId={person.id} /> : null}
    </li>
  );
}

function Body() {
  const [typed, setTyped] = useState("");
  const [q, setQ] = useState("");
  const [status, setStatus] = useState<Filter>("");
  const [page, setPage] = useState(1);
  const [reload, setReload] = useState(0);

  const path = `/admin/moderation/users?page=${page}&limit=${PAGE_SIZE}${
    q ? `&q=${encodeURIComponent(q)}` : ""
  }${status ? `&status=${status}` : ""}`;
  const list = useFetch<{ users: ModeratedUser[]; total: number }>(path, {
    reloadKey: reload,
    keepPrevious: true,
  });

  const lastPage = list.data ? Math.max(1, Math.ceil(list.data.total / PAGE_SIZE)) : 1;

  return (
    <div className="space-y-4">
      <form
        onSubmit={(event) => {
          event.preventDefault();
          setQ(typed.trim().toLowerCase());
          setPage(1);
        }}
        className="flex flex-wrap gap-2"
      >
        <input
          type="search"
          value={typed}
          onChange={(event) => setTyped(event.target.value)}
          maxLength={30}
          placeholder="Search by name or username"
          className="min-w-0 flex-1 rounded-lg border border-stone-300 px-3 py-2"
        />
        <select
          value={status}
          onChange={(event) => {
            setStatus(event.target.value as Filter);
            setPage(1);
          }}
          className="rounded-lg border border-stone-300 px-2 py-2 text-sm"
        >
          <option value="">Everyone</option>
          <option value="ACTIVE">Active</option>
          <option value="SUSPENDED">Suspended</option>
          <option value="BANNED">Banned</option>
        </select>
        <button
          type="submit"
          className="rounded-lg bg-stone-900 px-5 py-2 text-sm text-white hover:bg-stone-700"
        >
          Search
        </button>
      </form>

      {list.error ? (
        <p className="text-red-700">{list.error}</p>
      ) : !list.data ? (
        <p className="text-stone-500">Loading...</p>
      ) : list.data.users.length === 0 ? (
        <p className="text-stone-500">Nobody found.</p>
      ) : (
        <>
          <p className="text-sm text-stone-500">
            {list.data.total} {list.data.total === 1 ? "person" : "people"}
          </p>
          <ul className="divide-y divide-stone-200 rounded-xl border border-stone-200 bg-white">
            {list.data.users.map((person) => (
              <UserRow
                key={person.id}
                person={person}
                onChanged={() => setReload((count) => count + 1)}
              />
            ))}
          </ul>
          <div className="flex items-center justify-center gap-4 text-sm">
            <button
              type="button"
              disabled={page <= 1}
              onClick={() => setPage((current) => current - 1)}
              className="rounded-lg border border-stone-300 px-4 py-2 disabled:opacity-40"
            >
              Previous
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
              Next
            </button>
          </div>
        </>
      )}
    </div>
  );
}

export function AdminUsers() {
  return (
    <AdminShell title="People" allow={["SUSPEND_USERS", "BAN_USERS"]}>
      <Body />
    </AdminShell>
  );
}

// Location: frontend/src/components/AdminUsers.tsx
// End of file: AdminUsers.tsx
