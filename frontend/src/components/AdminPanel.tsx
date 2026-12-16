// Project: Inkwell
// Location: frontend/src/components/AdminPanel.tsx
// Purpose: The admin area. Only people with an admin rank see it. Two tabs:
// Writer applications (approve or reject people who asked to become writers) and
// Reports (the queue of things readers reported, with Resolve and Dismiss, and
// quick actions to hide a story or suspend or ban a person). Each action needs
// its own admin ability; if an admin does not have it, the backend refuses and
// the reason is shown.

"use client";

import Link from "next/link";
import { useState } from "react";
import { AdminLinks } from "@/components/AdminShell";
import { FormMessage } from "@/components/AuthCard";
import { useAuth } from "@/components/AuthProvider";
import { api, errorMessage } from "@/lib/api";
import { timeAgo } from "@/lib/time";
import { useFetch } from "@/lib/useFetch";
import type { ReportItem, WriterApplication } from "@/lib/types";

type Tab = "applications" | "reports";

function Applications() {
  const [reload, setReload] = useState(0);
  const [error, setError] = useState<string | null>(null);
  const [busyId, setBusyId] = useState<string | null>(null);
  const list = useFetch<{ applications: WriterApplication[]; total: number }>(
    "/admin/writers",
    { reloadKey: reload, keepPrevious: true }
  );

  async function decide(id: string, decision: "approve" | "reject") {
    setError(null);
    setBusyId(id);
    try {
      await api(`/admin/writers/${id}/${decision}`, { method: "POST" });
      setReload((count) => count + 1);
    } catch (problem) {
      setError(errorMessage(problem));
    } finally {
      setBusyId(null);
    }
  }

  if (list.error) return <p className="text-red-700">{list.error}</p>;
  if (!list.data) return <p className="text-stone-500">Loading...</p>;

  return (
    <div className="space-y-4">
      {error ? <FormMessage kind="error">{error}</FormMessage> : null}
      {list.data.applications.length === 0 ? (
        <p className="text-stone-500">No applications are waiting.</p>
      ) : (
        <ul className="divide-y divide-stone-200 rounded-xl border border-stone-200 bg-white">
          {list.data.applications.map((person) => (
            <li
              key={person.id}
              className="flex flex-wrap items-start justify-between gap-3 px-4 py-4"
            >
              <div className="max-w-xl">
                <Link
                  href={`/writers/${person.username}`}
                  className="font-semibold hover:underline"
                >
                  {person.displayName}
                </Link>{" "}
                <span className="text-stone-500">
                  @{person.username}
                  {person.country ? ` \u00b7 ${person.country}` : ""} &middot;
                  applied {timeAgo(person.createdAt)}
                </span>
                {person.bio ? (
                  <p className="mt-1 text-sm text-stone-600">{person.bio}</p>
                ) : null}
              </div>
              <div className="flex gap-2 text-sm">
                <button
                  type="button"
                  disabled={busyId === person.id}
                  onClick={() => decide(person.id, "approve")}
                  className="rounded-lg bg-emerald-700 px-4 py-1.5 text-white hover:bg-emerald-800 disabled:opacity-60"
                >
                  Approve
                </button>
                <button
                  type="button"
                  disabled={busyId === person.id}
                  onClick={() => decide(person.id, "reject")}
                  className="rounded-lg border border-stone-300 px-4 py-1.5 hover:bg-stone-100 disabled:opacity-60"
                >
                  Reject
                </button>
              </div>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

function describeTarget(report: ReportItem): { text: string; href: string | null } {
  const target = report.target;
  if (!target) return { text: "This item was deleted.", href: null };

  switch (report.targetType) {
    case "STORY":
      return {
        text: `Story: ${target.title ?? ""} (${(target.status ?? "").toLowerCase()})`,
        href: target.status === "PUBLISHED" ? `/stories/${target.slug}` : null,
      };
    case "CHAPTER":
      return {
        text: `Chapter ${target.number ?? ""}: ${target.title ?? ""} of ${target.story?.title ?? "a story"}`,
        href: target.story ? `/stories/${target.story.slug}/chapters/${target.number}` : null,
      };
    case "COMMENT":
      return {
        text: `Comment by @${target.author?.username ?? "unknown"}: ${target.body ?? ""}`,
        href: target.story ? `/stories/${target.story.slug}` : null,
      };
    case "USER":
      return {
        text: `Person: ${target.displayName ?? ""} (@${target.username ?? ""}, ${(target.status ?? "").toLowerCase()})`,
        href: target.username ? `/writers/${target.username}` : null,
      };
  }
}

function ReportCard({
  report,
  onChanged,
}: {
  report: ReportItem;
  onChanged: () => void;
}) {
  const [note, setNote] = useState("");
  const [closeSimilar, setCloseSimilar] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [message, setMessage] = useState<string | null>(null);

  const description = describeTarget(report);
  const isOpen = report.status === "OPEN";

  async function act(work: () => Promise<string | null>) {
    setError(null);
    setMessage(null);
    setBusy(true);
    try {
      const done = await work();
      if (done) setMessage(done);
    } catch (problem) {
      setError(errorMessage(problem));
    } finally {
      setBusy(false);
    }
  }

  const decide = (decision: "RESOLVED" | "DISMISSED") =>
    act(async () => {
      await api(`/admin/moderation/reports/${report.id}/resolve`, {
        method: "POST",
        body: { decision, note: note.trim() || undefined, closeSimilar },
      });
      onChanged();
      return null;
    });

  const hideStory = () =>
    act(async () => {
      const id = report.target?.id;
      if (!id) return null;
      const reason = window.prompt("Why is this story being hidden? (kept in the admin log)");
      if (!reason || reason.trim().length < 3) return null;
      await api(`/admin/moderation/stories/${id}/hide`, {
        method: "POST",
        body: { reason: reason.trim() },
      });
      return "Story hidden.";
    });

  const suspendUser = () =>
    act(async () => {
      const id = report.target?.id;
      if (!id) return null;
      const days = Number(window.prompt("Suspend for how many days? (1 to 365)"));
      if (!Number.isInteger(days) || days < 1 || days > 365) return null;
      const reason = window.prompt("Reason (kept in the admin log)");
      if (!reason || reason.trim().length < 3) return null;
      await api(`/admin/moderation/users/${id}/suspend`, {
        method: "POST",
        body: { reason: reason.trim(), days },
      });
      return `Suspended for ${days} days.`;
    });

  const banUser = () =>
    act(async () => {
      const id = report.target?.id;
      if (!id) return null;
      if (!window.confirm("Ban this person? They will lose access to Inkwell.")) return null;
      const reason = window.prompt("Reason (kept in the admin log)");
      if (!reason || reason.trim().length < 3) return null;
      await api(`/admin/moderation/users/${id}/ban`, {
        method: "POST",
        body: { reason: reason.trim() },
      });
      return "Person banned.";
    });

  return (
    <li className="px-4 py-4">
      <div className="flex flex-wrap items-center gap-2 text-xs">
        <span className="rounded bg-red-100 px-2 py-0.5 text-red-800">
          {report.category.replace("_", " ").toLowerCase()}
        </span>
        <span className="rounded bg-stone-100 px-2 py-0.5">
          {report.targetType.toLowerCase()}
        </span>
        <span className="text-stone-500">
          reported by @{report.reporter.username} {timeAgo(report.createdAt)}
        </span>
        {!isOpen ? (
          <span className="rounded bg-emerald-100 px-2 py-0.5 text-emerald-800">
            {report.status.toLowerCase()}
            {report.handledBy ? ` by @${report.handledBy.username}` : ""}
          </span>
        ) : null}
      </div>

      <p className="mt-2">
        {description.href ? (
          <Link href={description.href} className="underline">
            {description.text}
          </Link>
        ) : (
          description.text
        )}
      </p>
      {report.details ? (
        <p className="mt-1 text-sm text-stone-600">&ldquo;{report.details}&rdquo;</p>
      ) : null}
      {report.handledNote ? (
        <p className="mt-1 text-sm text-stone-500">Note: {report.handledNote}</p>
      ) : null}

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

      {isOpen ? (
        <div className="mt-3 space-y-2">
          <input
            value={note}
            onChange={(event) => setNote(event.target.value)}
            maxLength={500}
            placeholder="Note about your decision (optional)"
            className="w-full rounded-lg border border-stone-300 px-3 py-1.5 text-sm"
          />
          <label className="flex items-center gap-2 text-sm">
            <input
              type="checkbox"
              checked={closeSimilar}
              onChange={(event) => setCloseSimilar(event.target.checked)}
            />
            Also close other open reports about the same item
          </label>
          <div className="flex flex-wrap gap-2 text-sm">
            <button
              type="button"
              disabled={busy}
              onClick={() => decide("RESOLVED")}
              className="rounded-lg bg-emerald-700 px-4 py-1.5 text-white hover:bg-emerald-800 disabled:opacity-60"
            >
              Resolve
            </button>
            <button
              type="button"
              disabled={busy}
              onClick={() => decide("DISMISSED")}
              className="rounded-lg border border-stone-300 px-4 py-1.5 hover:bg-stone-100 disabled:opacity-60"
            >
              Dismiss
            </button>
            {report.targetType === "STORY" && report.target ? (
              <button
                type="button"
                disabled={busy}
                onClick={hideStory}
                className="rounded-lg border border-red-300 px-4 py-1.5 text-red-800 hover:bg-red-50 disabled:opacity-60"
              >
                Hide story
              </button>
            ) : null}
            {report.targetType === "USER" && report.target ? (
              <>
                <button
                  type="button"
                  disabled={busy}
                  onClick={suspendUser}
                  className="rounded-lg border border-red-300 px-4 py-1.5 text-red-800 hover:bg-red-50 disabled:opacity-60"
                >
                  Suspend
                </button>
                <button
                  type="button"
                  disabled={busy}
                  onClick={banUser}
                  className="rounded-lg border border-red-300 px-4 py-1.5 text-red-800 hover:bg-red-50 disabled:opacity-60"
                >
                  Ban
                </button>
              </>
            ) : null}
          </div>
        </div>
      ) : null}
    </li>
  );
}

function Reports() {
  const [status, setStatus] = useState<"OPEN" | "RESOLVED" | "DISMISSED" | "all">("OPEN");
  const [reload, setReload] = useState(0);
  const list = useFetch<{ reports: ReportItem[]; total: number }>(
    `/admin/moderation/reports?status=${status}&limit=20`,
    { reloadKey: reload, keepPrevious: true }
  );

  return (
    <div className="space-y-4">
      <label className="flex items-center gap-2 text-sm">
        Show
        <select
          value={status}
          onChange={(event) => setStatus(event.target.value as typeof status)}
          className="rounded-lg border border-stone-300 px-2 py-1"
        >
          <option value="OPEN">Open</option>
          <option value="RESOLVED">Resolved</option>
          <option value="DISMISSED">Dismissed</option>
          <option value="all">All</option>
        </select>
      </label>

      {list.error ? (
        <p className="text-red-700">{list.error}</p>
      ) : !list.data ? (
        <p className="text-stone-500">Loading...</p>
      ) : list.data.reports.length === 0 ? (
        <p className="text-stone-500">No reports here.</p>
      ) : (
        <>
          <p className="text-sm text-stone-500">
            {list.data.total} {list.data.total === 1 ? "report" : "reports"}
            {list.data.total > list.data.reports.length ? ", showing the first 20" : ""}
          </p>
          <ul className="divide-y divide-stone-200 rounded-xl border border-stone-200 bg-white">
            {list.data.reports.map((report) => (
              <ReportCard
                key={report.id}
                report={report}
                onChanged={() => setReload((count) => count + 1)}
              />
            ))}
          </ul>
        </>
      )}
    </div>
  );
}

export function AdminPanel() {
  const { user, ready } = useAuth();
  const [tab, setTab] = useState<Tab>("applications");

  if (!ready) return <p className="p-8 text-stone-500">Loading...</p>;

  if (!user || user.adminRank === null) {
    return (
      <div className="mx-auto max-w-lg px-4 py-16 text-center">
        <h1 className="text-2xl font-bold">Admin area</h1>
        <p className="mt-3 text-stone-600">
          This area is only for the Inkwell team.
        </p>
        {!user ? (
          <Link
            href="/login"
            className="mt-6 inline-block rounded-lg bg-stone-900 px-5 py-2.5 text-white hover:bg-stone-700"
          >
            Sign in
          </Link>
        ) : null}
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-4xl px-4 py-10">
      <h1 className="text-3xl font-bold">Admin</h1>
      <AdminLinks home />
      <p className="mt-2 text-sm">
        <Link href="/admin/ads" className="underline">
          Ads
        </Link>
      </p>
      {user.adminRank === "SUPER_ADMIN" ? (
        <p className="mt-2 text-sm">
          <Link href="/admin/payments" className="underline">
            Payments, payouts and settings
          </Link>
        </p>
      ) : null}
      <p className="mt-1 text-sm text-stone-500">
        Signed in as {user.displayName} ({user.adminRank.replace("_", " ").toLowerCase()})
      </p>

      <div className="mt-6 flex gap-2 border-b border-stone-200">
        {(
          [
            ["applications", "Writer applications"],
            ["reports", "Reports"],
          ] as const
        ).map(([value, label]) => (
          <button
            key={value}
            type="button"
            onClick={() => setTab(value)}
            className={`-mb-px border-b-2 px-4 py-2 text-sm ${
              tab === value
                ? "border-stone-900 font-semibold"
                : "border-transparent text-stone-500 hover:text-stone-900"
            }`}
          >
            {label}
          </button>
        ))}
      </div>

      <div className="mt-6">
        {tab === "applications" ? <Applications /> : <Reports />}
      </div>
    </div>
  );
}

// Location: frontend/src/components/AdminPanel.tsx
// End of file: AdminPanel.tsx
