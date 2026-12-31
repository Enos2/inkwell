// Project: Inkwell
// Location: frontend/src/components/ReadingLists.tsx
// Purpose: Your reading lists, one list's page, and the "add to list" box.

"use client";

import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { useState } from "react";
import { useAuth } from "@/components/AuthProvider";
import { ShareButton } from "@/components/ShareButton";
import { StoryCard } from "@/components/StoryCard";
import { api, errorMessage } from "@/lib/api";
import type { StoryCardData } from "@/lib/types";
import { useFetch } from "@/lib/useFetch";

type Mine = { lists: { id: string; title: string; _count: { items: number } }[] };
type One = { title: string; owner: string; isMine: boolean; stories: StoryCardData[] };

const field = "rounded-lg border border-stone-300 bg-white px-3 py-2";

// Runs a change, reloads on success and keeps the error message.
function useChange() {
  const [reloadKey, setReloadKey] = useState(0);
  const [error, setError] = useState<string | null>(null);
  async function change(path: string, method: "POST" | "PUT" | "PATCH" | "DELETE", body?: object) {
    setError(null);
    try {
      await api(path, { method, body });
      setReloadKey((key) => key + 1);
      return true;
    } catch (problem) {
      setError(errorMessage(problem));
      return false;
    }
  }
  return { reloadKey, error, change };
}

export function MyLists() {
  const { user } = useAuth();
  const { reloadKey, error, change } = useChange();
  const [title, setTitle] = useState("");
  const list = useFetch<Mine>(user ? "/lists/mine" : null, { reloadKey, keepPrevious: true });

  if (!user) return <p className="p-8 text-center"><Link href="/login" className="underline">Sign in</Link> to make reading lists.</p>;

  return (
    <div className="mx-auto max-w-3xl px-4 py-12">
      <h1 className="font-serif text-4xl font-semibold sm:text-5xl">Reading lists</h1>
      <p className="mt-3 text-stone-600">Group stories your way, and share a list with its address.</p>
      <form
        className="mt-6 flex gap-2"
        onSubmit={async (event) => {
          event.preventDefault();
          if (await change("/lists", "POST", { title })) setTitle("");
        }}
      >
        <input required maxLength={80} aria-label="List name" placeholder="New list name" value={title} onChange={(event) => setTitle(event.target.value)} className={`${field} w-full`} />
        <button type="submit" className="rounded-lg bg-stone-900 px-5 py-2 text-white">Create</button>
      </form>
      {(error ?? list.error) ? <p className="mt-3 text-red-700">{error ?? list.error}</p> : null}
      {list.data?.lists.length === 0 ? <p className="mt-6 text-stone-500">No lists yet.</p> : null}
      <ul className="mt-8 grid gap-4 sm:grid-cols-2">
        {list.data?.lists.map((item) => (
          <li key={item.id} className="flex flex-col rounded-md border border-b-4 border-stone-200 border-b-stone-900 bg-white p-5">
            <Link href={`/lists/${item.id}`} className="font-serif text-2xl font-semibold hover:underline">
              {item.title}
            </Link>
            <p className="mb-4 mt-1 text-sm text-stone-500">
              {item._count.items} {item._count.items === 1 ? "story" : "stories"}
            </p>
            <button
              type="button"
              className="mt-auto self-start text-sm underline"
              onClick={() => {
                const next = window.prompt("New name", item.title)?.trim();
                if (next) change(`/lists/${item.id}`, "PATCH", { title: next });
              }}
            >
              Rename
            </button>
            <button
              type="button"
              className="mt-2 self-start text-sm text-red-700 underline"
              onClick={() => {
                if (window.confirm(`Delete "${item.title}"?`)) change(`/lists/${item.id}`, "DELETE");
              }}
            >
              Delete
            </button>
          </li>
        ))}
      </ul>
    </div>
  );
}

export function OneList() {
  const { id } = useParams<{ id: string }>();
  const router = useRouter();
  const { reloadKey, error, change } = useChange();
  const list = useFetch<One>(`/lists/${id}`, { reloadKey, keepPrevious: true });

  if (list.error) return <p className="p-8 text-red-700">{list.error}</p>;
  if (!list.data) return <p className="p-8 text-stone-500">Loading...</p>;
  const { title, owner, isMine, stories } = list.data;

  return (
    <div className="mx-auto max-w-5xl px-4 py-10">
      <button type="button" className="text-sm underline" onClick={() => router.push("/lists")}>Your lists</button>
      <h1 className="mt-4 font-serif text-4xl font-semibold sm:text-5xl">{title}</h1>
      <p className="text-sm text-stone-500">A list by {owner}</p>
      <ShareButton title={title} />
      {error ? <p className="text-red-700">{error}</p> : null}
      {stories.length === 0 ? <p className="text-stone-500">No stories in this list yet.</p> : null}
      <ul className="mt-6 grid grid-cols-2 gap-x-5 gap-y-10 sm:grid-cols-3 lg:grid-cols-4">
        {stories.map((story) => (
          <li key={story.id} className="flex flex-col gap-2">
            <StoryCard story={story} />
            {isMine ? (
              <button type="button" className="text-sm text-red-700 underline" onClick={() => change(`/lists/${id}/stories/${story.id}`, "DELETE")}>
                Remove
              </button>
            ) : null}
          </li>
        ))}
      </ul>
    </div>
  );
}

export function AddToList({ storyId }: { storyId: string }) {
  const { user } = useAuth();
  const { reloadKey, error, change } = useChange();
  const [added, setAdded] = useState("");
  const list = useFetch<Mine>(user ? "/lists/mine" : null, { reloadKey, keepPrevious: true });

  if (!user || !list.data) return null;
  if (list.data.lists.length === 0) {
    return <Link href="/lists" className="text-sm underline">Make a reading list</Link>;
  }

  return (
    <div className="my-3 text-sm">
      <select
        aria-label="Add to a reading list"
        value=""
        className={field}
        onChange={async (event) => {
          const chosen = list.data?.lists.find((item) => item.id === event.target.value);
          setAdded("");
          if (chosen && (await change(`/lists/${chosen.id}/stories/${storyId}`, "PUT"))) setAdded(`Added to ${chosen.title}`);
        }}
      >
        <option value="" disabled>Add to a reading list</option>
        {list.data.lists.map((item) => (
          <option key={item.id} value={item.id}>{item.title}</option>
        ))}
      </select>
      <span role="status" className="ml-3">{error ?? added}</span>
    </div>
  );
}

// Location: frontend/src/components/ReadingLists.tsx
// End of file: ReadingLists.tsx
