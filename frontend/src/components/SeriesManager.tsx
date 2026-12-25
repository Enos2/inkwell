// Project: Inkwell
// Location: frontend/src/components/SeriesManager.tsx
// Purpose: A writer's series: create, delete, and add or remove their stories.

"use client";

import Link from "next/link";
import { useState } from "react";
import { EditSeries, MoveUp } from "@/components/SeriesTools";
import { api, errorMessage } from "@/lib/api";
import type { MyStoriesReply, StoryCardData } from "@/lib/types";
import { useFetch } from "@/lib/useFetch";

export type Series = {
  id: string;
  title: string;
  slug: string;
  description: string | null;
  storyCount: number;
  author: { username: string; displayName: string };
};
export type SeriesReply = { series: Series; stories: StoryCardData[] };
type Send = (path: string, method: "POST" | "PUT" | "PATCH" | "DELETE", body?: object) => Promise<boolean>;

const field = "w-full rounded-lg border border-stone-300 bg-white px-3 py-2";
const small = "rounded-lg border border-stone-300 px-3 py-1.5 text-sm hover:bg-stone-100";

function Stories({ series, send, reloadKey }: { series: Series; send: Send; reloadKey: number }) {
  const inside = useFetch<SeriesReply>(`/series/${series.slug}`, { reloadKey, keepPrevious: true });
  const mine = useFetch<MyStoriesReply>("/stories/mine?limit=50");

  if (inside.error || mine.error) return <p className="mt-3 text-red-700">{inside.error ?? mine.error}</p>;
  if (!inside.data || !mine.data) return <p className="mt-3 text-stone-500">Loading...</p>;

  const added = new Set(inside.data.stories.map((story) => story.id));
  const base = `/series/${series.id}/stories`;

  return (
    <div className="mt-3 space-y-2">
      <ol className="list-decimal space-y-2 pl-5">
        {inside.data.stories.map((story, index, all) => (
          <li key={story.id}>
            <span className="mr-3">{story.title}</span>
            <MoveUp seriesId={series.id} ids={all.map((item) => item.id)} index={index} send={send} />
            <button type="button" className={small} onClick={() => send(`${base}/${story.id}`, "DELETE")}>
              Remove
            </button>
          </li>
        ))}
      </ol>
      <select
        aria-label="Add a story"
        value=""
        onChange={(event) => send(`${base}/${event.target.value}`, "PUT", {})}
        className={field}
      >
        <option value="" disabled>
          Add a story (it leaves any other series)
        </option>
        {mine.data.stories
          .filter((story) => !added.has(story.id))
          .map((story) => (
            <option key={story.id} value={story.id}>
              {story.title}
            </option>
          ))}
      </select>
    </div>
  );
}

export function SeriesManager() {
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [openId, setOpenId] = useState<string | null>(null);
  const [reloadKey, setReloadKey] = useState(0);
  const [error, setError] = useState<string | null>(null);
  const list = useFetch<{ series: Series[] }>("/series/mine", { reloadKey, keepPrevious: true });

  const send: Send = async (path, method, body) => {
    setError(null);
    try {
      await api(path, { method, body });
      setReloadKey((key) => key + 1);
      return true;
    } catch (problem) {
      setError(errorMessage(problem));
      return false;
    }
  };

  async function create(event: React.SyntheticEvent) {
    event.preventDefault();
    if (await send("/series", "POST", { title, description })) {
      setTitle("");
      setDescription("");
    }
  }

  return (
    <div className="mx-auto max-w-4xl px-4 py-10">
      <h1 className="text-3xl font-bold">Your series</h1>
      <form onSubmit={create} className="mt-6 space-y-3">
        <input required maxLength={100} placeholder="Series title" aria-label="Series title" value={title} onChange={(event) => setTitle(event.target.value)} className={field} />
        <textarea maxLength={1000} rows={3} placeholder="Description (optional)" aria-label="Description" value={description} onChange={(event) => setDescription(event.target.value)} className={field} />
        <button type="submit" className="rounded-lg bg-stone-900 px-5 py-2.5 text-white hover:bg-stone-700">
          Create series
        </button>
      </form>
      {error ? <p className="mt-3 text-red-700">{error}</p> : null}
      {list.error ? <p className="mt-6 text-red-700">{list.error}</p> : null}

      <ul className="mt-8 space-y-3">
        {list.data?.series.map((series) => (
          <li key={series.id} className="rounded-xl border border-stone-200 bg-white p-4">
            <Link href={`/series/${series.slug}`} className="font-semibold hover:underline">
              {series.title}
            </Link>
            <p className="text-sm text-stone-500">Stories: {series.storyCount}</p>
            <div className="mt-3 flex gap-2">
              <button type="button" className={small} onClick={() => setOpenId(openId === series.id ? null : series.id)}>
                {openId === series.id ? "Close" : "Manage stories"}
              </button>
              <button
                type="button"
                className={`${small} text-red-700`}
                onClick={() => {
                  if (window.confirm(`Delete "${series.title}"? The stories are kept.`)) {
                    send(`/series/${series.id}`, "DELETE");
                  }
                }}
              >
                Delete
              </button>
            </div>
            <EditSeries series={series} send={send} />
            {openId === series.id ? <Stories series={series} send={send} reloadKey={reloadKey} /> : null}
          </li>
        ))}
      </ul>
    </div>
  );
}

// Location: frontend/src/components/SeriesManager.tsx
// End of file: SeriesManager.tsx
