// Project: Inkwell
// Location: frontend/src/components/AdminFeatured.tsx
// Purpose: Choose the stories featured on the home page. Needs the "feature
// stories" ability.

"use client";

import { useState } from "react";
import { AdminShell } from "@/components/AdminShell";
import { api, errorMessage } from "@/lib/api";
import type { StoryCardData } from "@/lib/types";
import { useFetch } from "@/lib/useFetch";

type Reply = { stories: StoryCardData[] };

const button = "rounded-lg border border-stone-300 px-3 py-1.5 text-sm hover:bg-stone-100";
const card = "flex items-center justify-between gap-3 rounded-xl border border-stone-200 bg-white p-4";

function Body() {
  const [text, setText] = useState("");
  const [query, setQuery] = useState("");
  const [reloadKey, setReloadKey] = useState(0);
  const [error, setError] = useState<string | null>(null);
  const featured = useFetch<Reply>("/featured?limit=20&mature=true", { reloadKey, keepPrevious: true });
  const found = useFetch<Reply>(query ? `/stories?q=${encodeURIComponent(query)}&mature=true&limit=10` : null);
  const chosen = new Set(featured.data?.stories.map((story) => story.id));

  async function change(id: string, action: "feature" | "unfeature") {
    setError(null);
    try {
      await api(`/admin/moderation/stories/${id}/${action}`, { method: "POST" });
      setReloadKey((key) => key + 1);
    } catch (problem) {
      setError(errorMessage(problem));
    }
  }

  return (
    <>
      {(error ?? featured.error ?? found.error) ? (
        <p className="mb-3 text-red-700">{error ?? featured.error ?? found.error}</p>
      ) : null}

      <h2 className="text-lg font-semibold">Featured now</h2>
      {featured.data?.stories.length === 0 ? <p className="mt-2 text-stone-500">Nothing is featured.</p> : null}
      <ul className="mt-3 space-y-2">
        {featured.data?.stories.map((story) => (
          <li key={story.id} className={card}>
            <span>{story.title}</span>
            <button type="button" className={button} onClick={() => change(story.id, "unfeature")}>Remove</button>
          </li>
        ))}
      </ul>

      <form
        className="mt-8 flex gap-2"
        onSubmit={(event) => {
          event.preventDefault();
          setQuery(text.trim());
        }}
      >
        <input required aria-label="Find a story" placeholder="Find a published story" value={text} onChange={(event) => setText(event.target.value)} className="w-full rounded-lg border border-stone-300 bg-white px-3 py-2" />
        <button type="submit" className={button}>Search</button>
      </form>
      {found.data?.stories.length === 0 ? <p className="mt-2 text-stone-500">No stories found.</p> : null}
      <ul className="mt-3 space-y-2">
        {found.data?.stories
          .filter((story) => !chosen.has(story.id))
          .map((story) => (
            <li key={story.id} className={card}>
              <span>{story.title}</span>
              <button type="button" className={button} onClick={() => change(story.id, "feature")}>Feature</button>
            </li>
          ))}
      </ul>
    </>
  );
}

export function AdminFeatured() {
  return (
    <AdminShell title="Featured stories" allow={["FEATURE_STORIES"]}>
      <Body />
    </AdminShell>
  );
}

// Location: frontend/src/components/AdminFeatured.tsx
// End of file: AdminFeatured.tsx
