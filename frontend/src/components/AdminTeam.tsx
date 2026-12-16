// Project: Inkwell
// Location: frontend/src/components/AdminTeam.tsx
// Purpose: The admin team, for the Super Admin only. Make a person an admin with a
// rank (Senior Admin, Ad Manager, Moderator, Editor or Support), change a rank,
// remove an admin, and switch single abilities on or off for one person. Each rank
// has normal abilities; a switch that differs from the rank is marked "custom", and
// switching it back to the rank's normal setting removes the custom setting. The
// Super Admin account itself can never be changed here.

"use client";

import { useState } from "react";
import { AdminShell } from "@/components/AdminShell";
import { Field, FormMessage, primaryButton } from "@/components/AuthCard";
import {
  ASSIGNABLE_RANKS,
  overrideAction,
  RANK_NAMES,
} from "@/lib/adminTools";
import type { AdminMember, PermissionInfo } from "@/lib/adminTypes";
import { api, errorMessage } from "@/lib/api";
import type { AdminRank } from "@/lib/types";
import { useFetch } from "@/lib/useFetch";

type Catalog = {
  permissions: PermissionInfo[];
  rankDefaults: Record<string, string[]>;
};

function PromoteForm({ onDone }: { onDone: () => void }) {
  const [username, setUsername] = useState("");
  const [rank, setRank] = useState<(typeof ASSIGNABLE_RANKS)[number]>("MODERATOR");
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  async function handleSubmit(event: React.FormEvent) {
    event.preventDefault();
    setError(null);
    setBusy(true);
    try {
      await api("/admin/admins", {
        method: "POST",
        body: { username: username.trim().toLowerCase(), rank },
      });
      setUsername("");
      onDone();
    } catch (problem) {
      setError(errorMessage(problem));
    } finally {
      setBusy(false);
    }
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="space-y-3 rounded-xl border border-stone-200 bg-white p-5"
    >
      <h2 className="text-lg font-semibold">Make someone an admin</h2>
      {error ? <FormMessage kind="error">{error}</FormMessage> : null}
      <div className="grid gap-3 sm:grid-cols-2">
        <Field
          label="Their username"
          required
          maxLength={20}
          value={username}
          onChange={(event) => setUsername(event.target.value)}
        />
        <label className="block">
          <span className="text-sm font-medium text-stone-700">Rank</span>
          <select
            value={rank}
            onChange={(event) => setRank(event.target.value as typeof rank)}
            className="mt-1 w-full rounded-lg border border-stone-300 px-3 py-2"
          >
            {ASSIGNABLE_RANKS.map((value) => (
              <option key={value} value={value}>
                {RANK_NAMES[value]}
              </option>
            ))}
          </select>
        </label>
      </div>
      <button type="submit" disabled={busy} className={`${primaryButton} max-w-xs`}>
        {busy ? "Adding..." : "Make admin"}
      </button>
    </form>
  );
}

function AdminCard({
  admin,
  catalog,
  onChanged,
}: {
  admin: AdminMember;
  catalog: Catalog;
  onChanged: () => void;
}) {
  const [open, setOpen] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const isSuper = admin.adminRank === "SUPER_ADMIN";
  const custom = new Set(admin.overrides.map((item) => item.permission));

  async function run(work: () => Promise<unknown>) {
    setError(null);
    setBusy(true);
    try {
      await work();
      onChanged();
    } catch (problem) {
      setError(errorMessage(problem));
    } finally {
      setBusy(false);
    }
  }

  const toggle = (permission: string, wanted: boolean) =>
    run(() => {
      const action = overrideAction(
        catalog.rankDefaults,
        admin.adminRank,
        permission,
        wanted
      );
      return action === "clear"
        ? api(`/admin/admins/${admin.id}/permissions/${permission}`, {
            method: "DELETE",
          })
        : api(`/admin/admins/${admin.id}/permissions/${permission}`, {
            method: "PUT",
            body: { allowed: wanted },
          });
    });

  return (
    <li className="px-4 py-4">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <p className="font-semibold">
            {admin.displayName}{" "}
            <span className="font-normal text-stone-500">@{admin.username}</span>
          </p>
          <p className="text-xs text-stone-500">{admin.email}</p>
        </div>

        {isSuper ? (
          <span className="rounded bg-violet-100 px-3 py-1 text-sm text-violet-800">
            Super Admin (cannot be changed)
          </span>
        ) : (
          <div className="flex flex-wrap items-center gap-2 text-sm">
            <select
              value={admin.adminRank}
              disabled={busy}
              onChange={(event) =>
                void run(() =>
                  api(`/admin/admins/${admin.id}/rank`, {
                    method: "PATCH",
                    body: { rank: event.target.value as AdminRank },
                  })
                )
              }
              className="rounded-lg border border-stone-300 px-2 py-1.5"
            >
              {ASSIGNABLE_RANKS.map((value) => (
                <option key={value} value={value}>
                  {RANK_NAMES[value]}
                </option>
              ))}
            </select>
            <button
              type="button"
              onClick={() => setOpen((current) => !current)}
              className="rounded-lg border border-stone-300 px-3 py-1.5 hover:bg-stone-100"
            >
              {open ? "Hide abilities" : `Abilities (${admin.effectivePermissions.length})`}
            </button>
            <button
              type="button"
              disabled={busy}
              onClick={() => {
                if (
                  window.confirm(
                    `Remove ${admin.displayName} as an admin? They keep their normal account.`
                  )
                ) {
                  void run(() => api(`/admin/admins/${admin.id}`, { method: "DELETE" }));
                }
              }}
              className="rounded-lg border border-red-300 px-3 py-1.5 text-red-800 hover:bg-red-50 disabled:opacity-60"
            >
              Remove
            </button>
          </div>
        )}
      </div>

      {error ? (
        <div className="mt-2">
          <FormMessage kind="error">{error}</FormMessage>
        </div>
      ) : null}

      {open && !isSuper ? (
        <ul className="mt-3 grid gap-2 rounded-lg bg-stone-50 p-3 sm:grid-cols-2">
          {catalog.permissions.map((permission) => {
            const on = admin.effectivePermissions.includes(permission.name);
            return (
              <li key={permission.name}>
                <label className="flex items-start gap-2 text-sm">
                  <input
                    type="checkbox"
                    checked={on}
                    disabled={busy}
                    onChange={() => void toggle(permission.name, !on)}
                    className="mt-1"
                  />
                  <span>
                    {permission.description}
                    {custom.has(permission.name) ? (
                      <span className="ml-2 rounded bg-amber-100 px-1.5 py-0.5 text-xs text-amber-800">
                        custom
                      </span>
                    ) : null}
                  </span>
                </label>
              </li>
            );
          })}
        </ul>
      ) : null}
    </li>
  );
}

function Body() {
  const [reload, setReload] = useState(0);
  const team = useFetch<{ admins: AdminMember[] }>("/admin/admins", {
    reloadKey: reload,
    keepPrevious: true,
  });
  const catalog = useFetch<Catalog>("/admin/permissions");

  const refresh = () => setReload((count) => count + 1);

  return (
    <div className="space-y-8">
      {team.error ? (
        <p className="text-red-700">{team.error}</p>
      ) : !team.data || !catalog.data ? (
        <p className="text-stone-500">Loading...</p>
      ) : (
        <ul className="divide-y divide-stone-200 rounded-xl border border-stone-200 bg-white">
          {team.data.admins.map((admin) => (
            <AdminCard
              key={admin.id}
              admin={admin}
              catalog={catalog.data as Catalog}
              onChanged={refresh}
            />
          ))}
        </ul>
      )}

      <PromoteForm onDone={refresh} />
    </div>
  );
}

export function AdminTeam() {
  return (
    <AdminShell title="Admin team" allow="super">
      <Body />
    </AdminShell>
  );
}

// Location: frontend/src/components/AdminTeam.tsx
// End of file: AdminTeam.tsx
