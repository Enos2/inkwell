// Project: Inkwell
// Location: frontend/src/components/SeriesTools.tsx
// Purpose: Two tools for the series manager: rename or re-describe a series, and
// move a story one part earlier.

"use client";

import { useState } from "react";
import type { Series } from "@/components/SeriesManager";

type Send = (path: string, method: "PUT" | "PATCH", body: object) => Promise<boolean>;

const field = "w-full rounded-lg border border-stone-300 bg-white px-3 py-2";

export function EditSeries({ series, send }: { series: Series; send: Send }) {
  const [form, setForm] = useState<{ title: string; description: string } | null>(null);

  if (!form) {
    return (
      <button type="button" className="mt-2 text-sm underline" onClick={() => setForm({ title: series.title, description: series.description ?? "" })}>
        Edit details
      </button>
    );
  }

  async function save(event: React.SyntheticEvent) {
    event.preventDefault();
    if (form && (await send(`/series/${series.id}`, "PATCH", form))) setForm(null);
  }

  return (
    <form onSubmit={save} className="mt-3 space-y-2">
      <input required maxLength={100} aria-label="Series title" value={form.title} onChange={(event) => setForm({ ...form, title: event.target.value })} className={field} />
      <textarea maxLength={1000} rows={3} aria-label="Description" value={form.description} onChange={(event) => setForm({ ...form, description: event.target.value })} className={field} />
      <div className="flex gap-3 text-sm">
        <button type="submit" className="rounded-lg bg-stone-900 px-4 py-2 text-white">Save</button>
        <button type="button" className="underline" onClick={() => setForm(null)}>Cancel</button>
      </div>
    </form>
  );
}

export function MoveUp({ seriesId, ids, index, send }: { seriesId: string; ids: string[]; index: number; send: Send }) {
  const [busy, setBusy] = useState(false);
  if (index === 0) return null;

  async function move() {
    setBusy(true);
    const order = [...ids];
    [order[index - 1], order[index]] = [order[index], order[index - 1]];
    // Renumber every part, so old gaps or ties cannot upset the order.
    for (const [position, storyId] of order.entries()) {
      if (!(await send(`/series/${seriesId}/stories/${storyId}`, "PUT", { order: position + 1 }))) break;
    }
    setBusy(false);
  }

  return (
    <button type="button" disabled={busy} className="mr-2 text-sm underline disabled:opacity-50" onClick={move}>
      Move up
    </button>
  );
}

// Location: frontend/src/components/SeriesTools.tsx
// End of file: SeriesTools.tsx
