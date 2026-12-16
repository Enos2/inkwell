// Project: Inkwell
// Location: frontend/src/components/AdminSite.tsx
// Purpose: Site notices, for the Super Admin only. The announcement banner (a short
// message shown at the top of every page: information, a warning or good news) and
// maintenance mode (everyone except admins sees a "back soon" page, while admins
// can still sign in and switch it off). Changes show on the website within a few
// seconds.

"use client";

import { useState } from "react";
import { AdminShell } from "@/components/AdminShell";
import { FormMessage, primaryButton } from "@/components/AuthCard";
import { api, errorMessage } from "@/lib/api";
import type { SiteStatus } from "@/lib/types";
import { useFetch } from "@/lib/useFetch";

type Level = "info" | "warning" | "success";

function AnnouncementForm({
  initial,
  onDone,
}: {
  initial: SiteStatus["announcement"];
  onDone: () => void;
}) {
  const [text, setText] = useState(initial?.text ?? "");
  const [level, setLevel] = useState<Level>(initial?.level ?? "info");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [done, setDone] = useState<string | null>(null);

  async function save(next: string | null) {
    setError(null);
    setDone(null);
    setBusy(true);
    try {
      await api("/admin/site/announcement", {
        method: "PUT",
        body: { text: next, level },
      });
      if (next === null) setText("");
      setDone(next === null ? "The announcement was removed." : "The announcement is live.");
      onDone();
    } catch (problem) {
      setError(errorMessage(problem));
    } finally {
      setBusy(false);
    }
  }

  return (
    <form
      onSubmit={(event) => {
        event.preventDefault();
        const trimmed = text.trim();
        if (!trimmed) {
          setError("Write the announcement first, or press Remove.");
          return;
        }
        void save(trimmed);
      }}
      className="space-y-3 rounded-xl border border-stone-200 bg-white p-5"
    >
      <h2 className="text-lg font-semibold">Announcement banner</h2>
      {error ? <FormMessage kind="error">{error}</FormMessage> : null}
      {done ? <FormMessage kind="success">{done}</FormMessage> : null}
      <label className="block">
        <span className="text-sm font-medium text-stone-700">
          Message (up to 300 characters)
        </span>
        <textarea
          rows={2}
          maxLength={300}
          value={text}
          onChange={(event) => setText(event.target.value)}
          className="mt-1 w-full rounded-lg border border-stone-300 px-3 py-2"
        />
      </label>
      <label className="block">
        <span className="text-sm font-medium text-stone-700">Colour</span>
        <select
          value={level}
          onChange={(event) => setLevel(event.target.value as Level)}
          className="mt-1 w-full rounded-lg border border-stone-300 px-3 py-2"
        >
          <option value="info">Information (blue)</option>
          <option value="warning">Warning (yellow)</option>
          <option value="success">Good news (green)</option>
        </select>
      </label>
      <div className="flex gap-2">
        <button type="submit" disabled={busy} className={`${primaryButton} max-w-xs`}>
          {busy ? "Saving..." : "Show announcement"}
        </button>
        <button
          type="button"
          disabled={busy || !initial}
          onClick={() => void save(null)}
          className="rounded-lg border border-stone-300 px-4 py-2.5 text-sm hover:bg-stone-100 disabled:opacity-50"
        >
          Remove
        </button>
      </div>
    </form>
  );
}

function MaintenanceForm({
  initial,
  onDone,
}: {
  initial: SiteStatus;
  onDone: () => void;
}) {
  const [message, setMessage] = useState(initial.maintenanceMessage ?? "");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [done, setDone] = useState<string | null>(null);

  async function set(enabled: boolean) {
    if (
      enabled &&
      !window.confirm(
        "Switch maintenance mode on? Everyone except admins will see a back-soon page."
      )
    ) {
      return;
    }
    setError(null);
    setDone(null);
    setBusy(true);
    try {
      await api("/admin/site/maintenance", {
        method: "PUT",
        body: { enabled, message: message.trim() || undefined },
      });
      setDone(enabled ? "Maintenance mode is ON." : "Maintenance mode is OFF.");
      onDone();
    } catch (problem) {
      setError(errorMessage(problem));
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="space-y-3 rounded-xl border border-stone-200 bg-white p-5">
      <h2 className="text-lg font-semibold">Maintenance mode</h2>
      <p className="text-sm">
        Right now:{" "}
        {initial.maintenance ? (
          <strong className="text-red-700">ON, visitors cannot use the site</strong>
        ) : (
          <strong className="text-emerald-700">OFF, the site is open</strong>
        )}
      </p>
      {error ? <FormMessage kind="error">{error}</FormMessage> : null}
      {done ? <FormMessage kind="success">{done}</FormMessage> : null}
      <label className="block">
        <span className="text-sm font-medium text-stone-700">
          Message people see (optional, up to 300 characters)
        </span>
        <textarea
          rows={2}
          maxLength={300}
          value={message}
          onChange={(event) => setMessage(event.target.value)}
          className="mt-1 w-full rounded-lg border border-stone-300 px-3 py-2"
        />
      </label>
      <div className="flex gap-2">
        {initial.maintenance ? (
          <button
            type="button"
            disabled={busy}
            onClick={() => void set(false)}
            className="rounded-lg bg-emerald-700 px-5 py-2.5 text-sm text-white hover:bg-emerald-800 disabled:opacity-60"
          >
            Switch maintenance OFF
          </button>
        ) : (
          <button
            type="button"
            disabled={busy}
            onClick={() => void set(true)}
            className="rounded-lg bg-red-700 px-5 py-2.5 text-sm text-white hover:bg-red-800 disabled:opacity-60"
          >
            Switch maintenance ON
          </button>
        )}
      </div>
    </div>
  );
}

function Body() {
  const [reload, setReload] = useState(0);
  const status = useFetch<{ status: SiteStatus }>("/site/status", {
    reloadKey: reload,
    keepPrevious: true,
  });

  if (status.error) return <p className="text-red-700">{status.error}</p>;
  if (!status.data) return <p className="text-stone-500">Loading...</p>;

  const current = status.data.status;
  const refresh = () => setReload((count) => count + 1);

  return (
    <div className="space-y-8">
      <AnnouncementForm
        key={`a-${current.announcement?.text ?? "none"}-${current.announcement?.level ?? ""}`}
        initial={current.announcement}
        onDone={refresh}
      />
      <MaintenanceForm
        key={`m-${current.maintenance}`}
        initial={current}
        onDone={refresh}
      />
    </div>
  );
}

export function AdminSite() {
  return (
    <AdminShell title="Site notices" allow="super">
      <Body />
    </AdminShell>
  );
}

// Location: frontend/src/components/AdminSite.tsx
// End of file: AdminSite.tsx
