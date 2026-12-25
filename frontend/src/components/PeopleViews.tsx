// Project: Inkwell
// Location: frontend/src/components/PeopleViews.tsx
// Purpose: Three signed-in screens about other people: co-author invitations,
// blocked people, and your followers and the people you follow.

"use client";

import Link from "next/link";
import { useState } from "react";
import { useAuth } from "@/components/AuthProvider";
import { api, errorMessage } from "@/lib/api";
import { useFetch } from "@/lib/useFetch";

type Person = { id: string; username: string; displayName: string };

const button = "rounded-lg border border-stone-300 px-3 py-1.5 text-sm hover:bg-stone-100";
const card = "flex flex-wrap items-center justify-between gap-3 rounded-xl border border-stone-200 bg-white p-4";

function Frame({ title, children }: { title: string; children: React.ReactNode }) {
  const { user, ready } = useAuth();
  if (!ready) return <p className="p-8 text-stone-500">Loading...</p>;
  if (!user) {
    return (
      <p className="p-8 text-center">
        <Link href="/login" className="underline">Sign in</Link> to continue.
      </p>
    );
  }
  return (
    <div className="mx-auto max-w-3xl px-4 py-10">
      <h1 className="mb-6 text-3xl font-bold">{title}</h1>
      {children}
    </div>
  );
}

// Loads a list and reloads it after a change.
function useList<T>(path: string | null) {
  const [reloadKey, setReloadKey] = useState(0);
  const [error, setError] = useState<string | null>(null);
  const list = useFetch<T>(path, { reloadKey, keepPrevious: true });

  async function act(target: string, method: "POST" | "DELETE") {
    setError(null);
    try {
      await api(target, { method });
      setReloadKey((key) => key + 1);
    } catch (problem) {
      setError(errorMessage(problem));
    }
  }

  return { data: list.data, error: error ?? list.error, act };
}

function Status({ error, loading, empty }: { error: string | null; loading: boolean; empty: string | null }) {
  if (error) return <p className="mb-3 text-red-700">{error}</p>;
  if (loading) return <p className="text-stone-500">Loading...</p>;
  return empty ? <p className="text-stone-500">{empty}</p> : null;
}

function Name({ person }: { person: Person }) {
  return (
    <Link href={`/writers/${person.username}`} className="font-semibold hover:underline">
      {person.displayName}
    </Link>
  );
}

export function InvitationsView() {
  const { user } = useAuth();
  const list = useList<{ invitations: { id: string; story: { title: string }; invitedBy: Person }[] }>(
    user ? "/collaborations/invitations" : null
  );
  const items = list.data?.invitations;

  return (
    <Frame title="Co-author invitations">
      <Status error={list.error} loading={!items} empty={items?.length === 0 ? "No pending invitations." : null} />
      <ul className="space-y-3">
        {items?.map((invite) => (
          <li key={invite.id} className={card}>
            <span>
              <Name person={invite.invitedBy} /> invited you to co-write {invite.story.title}
            </span>
            <span className="flex gap-2">
              <button type="button" className={button} onClick={() => list.act(`/collaborations/${invite.id}/accept`, "POST")}>Accept</button>
              <button type="button" className={button} onClick={() => list.act(`/collaborations/${invite.id}/decline`, "POST")}>Decline</button>
            </span>
          </li>
        ))}
      </ul>
    </Frame>
  );
}

export function BlockedView() {
  const { user } = useAuth();
  const list = useList<{ blocked: Person[] }>(user ? "/blocks?limit=50" : null);
  const items = list.data?.blocked;

  return (
    <Frame title="Blocked people">
      <Status error={list.error} loading={!items} empty={items?.length === 0 ? "You have not blocked anyone." : null} />
      <ul className="space-y-3">
        {items?.map((person) => (
          <li key={person.id} className={card}>
            <Name person={person} />
            <button type="button" className={button} onClick={() => list.act(`/blocks/${person.id}`, "DELETE")}>Unblock</button>
          </li>
        ))}
      </ul>
    </Frame>
  );
}

export function ConnectionsView() {
  const { user } = useAuth();
  const [kind, setKind] = useState<"followers" | "following">("followers");
  const [page, setPage] = useState(1);
  const list = useFetch<{ users: Person[]; total: number }>(
    user ? `/follows/${user.username}/${kind}?page=${page}&limit=20` : null
  );
  const items = list.data?.users;

  return (
    <Frame title="Followers and following">
      <div className="mb-4 flex gap-2">
        {(["followers", "following"] as const).map((value) => (
          <button
            key={value}
            type="button"
            aria-pressed={kind === value}
            onClick={() => {
              setKind(value);
              setPage(1);
            }}
            className={`${button} capitalize ${kind === value ? "font-bold" : ""}`}
          >
            {value}
          </button>
        ))}
      </div>
      <Status error={list.error} loading={!items} empty={items?.length === 0 ? "Nobody here yet." : null} />
      <ul className="space-y-3">
        {items?.map((person) => (
          <li key={person.id} className={card}>
            <Name person={person} />
          </li>
        ))}
      </ul>
      {list.data && list.data.total > 20 ? (
        <div className="mt-4 flex gap-2">
          <button type="button" className={button} disabled={page === 1} onClick={() => setPage(page - 1)}>Previous</button>
          <button type="button" className={button} disabled={page * 20 >= list.data.total} onClick={() => setPage(page + 1)}>Next</button>
        </div>
      ) : null}
    </Frame>
  );
}

// Location: frontend/src/components/PeopleViews.tsx
// End of file: PeopleViews.tsx
