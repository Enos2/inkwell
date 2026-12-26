// Project: Inkwell
// Location: frontend/src/components/EditChallenge.tsx
// Purpose: The admin form that changes a challenge's title, prompt and dates
// without touching its entries.

"use client";

import { useState } from "react";
import type { Challenge } from "@/components/ChallengeList";

type Props = {
  challenge: Challenge;
  send: (path: string, method: "PATCH", body: object) => Promise<boolean>;
};

const field = "w-full rounded-lg border border-stone-300 bg-white px-3 py-2";

// The date box wants local time without a time zone.
function toLocal(iso: string) {
  const date = new Date(iso);
  return new Date(date.getTime() - date.getTimezoneOffset() * 60000).toISOString().slice(0, 16);
}

export function EditChallenge({ challenge, send }: Props) {
  const [form, setForm] = useState<{ title: string; prompt: string; startsAt: string; endsAt: string } | null>(null);

  if (!form) {
    return (
      <button
        type="button"
        className="mt-3 text-sm underline"
        onClick={() =>
          setForm({
            title: challenge.title,
            prompt: challenge.prompt,
            startsAt: toLocal(challenge.startsAt),
            endsAt: toLocal(challenge.endsAt),
          })
        }
      >
        Edit challenge
      </button>
    );
  }

  async function save(event: React.SyntheticEvent) {
    event.preventDefault();
    if (!form) return;
    const saved = await send(`/admin/challenges/${challenge.id}`, "PATCH", {
      ...form,
      startsAt: new Date(form.startsAt).toISOString(),
      endsAt: new Date(form.endsAt).toISOString(),
    });
    if (saved) setForm(null);
  }

  return (
    <form onSubmit={save} className="mt-3 space-y-2">
      <input required minLength={3} maxLength={100} aria-label="Title" value={form.title} onChange={(event) => setForm({ ...form, title: event.target.value })} className={field} />
      <textarea required minLength={10} maxLength={5000} rows={4} aria-label="Writing prompt" value={form.prompt} onChange={(event) => setForm({ ...form, prompt: event.target.value })} className={field} />
      <input required type="datetime-local" aria-label="Starts" value={form.startsAt} onChange={(event) => setForm({ ...form, startsAt: event.target.value })} className={field} />
      <input required type="datetime-local" aria-label="Ends" value={form.endsAt} onChange={(event) => setForm({ ...form, endsAt: event.target.value })} className={field} />
      <div className="flex gap-3 text-sm">
        <button type="submit" className="rounded-lg bg-stone-900 px-4 py-2 text-white">Save</button>
        <button type="button" className="underline" onClick={() => setForm(null)}>Cancel</button>
      </div>
    </form>
  );
}

// Location: frontend/src/components/EditChallenge.tsx
// End of file: EditChallenge.tsx
