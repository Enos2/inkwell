// Project: Inkwell
// Location: frontend/src/components/AdminChallenges.tsx
// Purpose: The admin screen for writing challenges: create one, delete one, and
// mark or unmark winning entries. Needs the "manage challenges" ability.

"use client";

import { useState } from "react";
import { EditChallenge } from "@/components/EditChallenge";
import { AdminShell } from "@/components/AdminShell";
import type { Challenge } from "@/components/ChallengeList";
import { api, errorMessage } from "@/lib/api";
import type { StoryCardData } from "@/lib/types";
import { useFetch } from "@/lib/useFetch";

const field = "w-full rounded-lg border border-stone-300 bg-white px-3 py-2";
const small = "rounded-lg border border-stone-300 px-3 py-1.5 text-sm hover:bg-stone-100";
const empty = { title: "", prompt: "", startsAt: "", endsAt: "" };

type Send = (path: string, method: "POST" | "PUT" | "PATCH" | "DELETE", body?: object) => Promise<boolean>;

function Entries({ slug, id, send, reloadKey }: { slug: string; id: string; send: Send; reloadKey: number }) {
  const detail = useFetch<{ entries: { isWinner: boolean; story: StoryCardData }[] }>(
    `/challenges/${slug}`,
    { reloadKey, keepPrevious: true }
  );

  if (detail.error) return <p className="mt-3 text-red-700">{detail.error}</p>;
  if (!detail.data) return <p className="mt-3 text-stone-500">Loading...</p>;
  if (detail.data.entries.length === 0) {
    return <p className="mt-3 text-sm text-stone-500">No entries yet.</p>;
  }

  return (
    <ul className="mt-3 space-y-2">
      {detail.data.entries.map(({ story, isWinner }) => (
        <li key={story.id} className="flex items-center justify-between gap-3">
          <a href={`/stories/${story.slug}`} className="underline">
            {story.title}
          </a>
          <button
            type="button"
            className={small}
            onClick={() =>
              send(`/admin/challenges/${id}/entries/${story.id}/winner`, "PUT", {
                isWinner: !isWinner,
              })
            }
          >
            {isWinner ? "Remove winner" : "Make winner"}
          </button>
        </li>
      ))}
    </ul>
  );
}

function Body() {
  const [form, setForm] = useState(empty);
  const [openId, setOpenId] = useState<string | null>(null);
  const [reloadKey, setReloadKey] = useState(0);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const list = useFetch<{ challenges: Challenge[] }>("/challenges?limit=50", {
    reloadKey,
    keepPrevious: true,
  });

  const send: Send = async (path, method, body) => {
    setError(null);
    setBusy(true);
    try {
      await api(path, { method, body });
      setReloadKey((key) => key + 1);
      return true;
    } catch (problem) {
      setError(errorMessage(problem));
      return false;
    } finally {
      setBusy(false);
    }
  };

  async function create(event: React.SyntheticEvent) {
    event.preventDefault();
    const done = await send("/admin/challenges", "POST", {
      ...form,
      startsAt: new Date(form.startsAt).toISOString(),
      endsAt: new Date(form.endsAt).toISOString(),
    });
    if (done) setForm(empty);
  }

  const set = (name: keyof typeof empty) => (
    event: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>
  ) => setForm({ ...form, [name]: event.target.value });

  return (
    <>
      <form onSubmit={create} className="space-y-3">
        <h2 className="text-lg font-semibold">New challenge</h2>
        <input required minLength={3} maxLength={100} placeholder="Title" aria-label="Title" value={form.title} onChange={set("title")} className={field} />
        <textarea required minLength={10} maxLength={5000} rows={4} placeholder="Writing prompt" aria-label="Writing prompt" value={form.prompt} onChange={set("prompt")} className={field} />
        <div className="grid gap-3 sm:grid-cols-2">
          <label className="text-sm">
            Starts
            <input required type="datetime-local" value={form.startsAt} onChange={set("startsAt")} className={field} />
          </label>
          <label className="text-sm">
            Ends
            <input required type="datetime-local" value={form.endsAt} onChange={set("endsAt")} className={field} />
          </label>
        </div>
        <button type="submit" disabled={busy} className="rounded-lg bg-stone-900 px-5 py-2.5 text-white disabled:opacity-50">
          Create challenge
        </button>
      </form>

      {error ? <p className="mt-3 text-red-700">{error}</p> : null}
      {list.error ? <p className="mt-6 text-red-700">{list.error}</p> : null}

      <ul className="mt-8 space-y-3">
        {list.data?.challenges.map((challenge) => (
          <li key={challenge.id} className="rounded-xl border border-stone-200 bg-white p-4">
            <p className="font-semibold">{challenge.title}</p>
            <p className="mt-1 text-sm text-stone-500">
              {challenge.status} &middot; entries: {challenge.entryCount} &middot; ends{" "}
              {new Date(challenge.endsAt).toLocaleString()}
            </p>
            <div className="mt-3 flex gap-2">
              <button type="button" className={small} onClick={() => setOpenId(openId === challenge.id ? null : challenge.id)}>
                {openId === challenge.id ? "Hide entries" : "Show entries"}
              </button>
              <button
                type="button"
                disabled={busy}
                className={`${small} text-red-700`}
                onClick={() => {
                  if (window.confirm(`Delete "${challenge.title}"?`)) {
                    send(`/admin/challenges/${challenge.id}`, "DELETE");
                  }
                }}
              >
                Delete
              </button>
            </div>
            <EditChallenge challenge={challenge} send={send} />
            {openId === challenge.id ? (
              <Entries slug={challenge.slug} id={challenge.id} send={send} reloadKey={reloadKey} />
            ) : null}
          </li>
        ))}
      </ul>
    </>
  );
}

export function AdminChallenges() {
  return (
    <AdminShell title="Challenges" allow={["MANAGE_CHALLENGES"]}>
      <Body />
    </AdminShell>
  );
}

// Location: frontend/src/components/AdminChallenges.tsx
// End of file: AdminChallenges.tsx
