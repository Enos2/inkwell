// Project: Inkwell
// Location: frontend/src/app/export/page.tsx
// Purpose: A writer downloads one of their stories, drafts included, as a text
// file (/export). Reading your own chapters does not count as a read.

"use client";

import { useState } from "react";
import { WriterGate } from "@/components/WriterGate";
import { api, errorMessage } from "@/lib/api";
import type { MyStoriesReply } from "@/lib/types";
import { useFetch } from "@/lib/useFetch";

type StoryReply = { story: { title: string }; chapters: { number: number }[] };
type ChapterReply = { chapter: { number: number; title: string; content: string } };

function save(name: string, text: string) {
  const url = URL.createObjectURL(new Blob([text], { type: "text/plain;charset=utf-8" }));
  const link = document.createElement("a");
  link.href = url;
  link.download = name;
  link.click();
  URL.revokeObjectURL(url);
}

function Exporter() {
  const mine = useFetch<MyStoriesReply>("/stories/mine?limit=50");
  const [busy, setBusy] = useState<string | null>(null);
  const [message, setMessage] = useState("");

  async function download(slug: string) {
    setBusy(slug);
    setMessage("");
    try {
      const { story, chapters } = await api<StoryReply>(`/stories/${slug}`);
      const parts = [story.title];
      // One at a time, to stay well inside the server's request limit.
      for (const [index, item] of chapters.entries()) {
        setMessage(`Collecting chapter ${index + 1} of ${chapters.length}...`);
        const { chapter } = await api<ChapterReply>(`/stories/${slug}/chapters/${item.number}`);
        parts.push(`Chapter ${chapter.number}: ${chapter.title}\n\n${chapter.content}`);
      }
      save(`${slug}.txt`, parts.join("\n\n\n"));
      setMessage("Downloaded.");
    } catch (problem) {
      setMessage(`Nothing was downloaded. ${errorMessage(problem)}`);
    }
    setBusy(null);
  }

  return (
    <div className="mx-auto max-w-2xl px-4 py-10">
      <h1 className="text-3xl font-bold">Export your writing</h1>
      <p className="mt-3 text-stone-600">Keep your own copy of each story.</p>
      {mine.error ? <p className="mt-6 text-red-700">{mine.error}</p> : null}
      {mine.data?.stories.length === 0 ? <p className="mt-6 text-stone-500">You have no stories yet.</p> : null}
      <ul className="mt-6 space-y-3">
        {mine.data?.stories.map((story) => (
          <li key={story.id} className="flex items-center justify-between gap-3 rounded-xl border border-stone-200 bg-white p-4">
            <span className="font-semibold">{story.title}</span>
            <button type="button" disabled={busy !== null} onClick={() => download(story.slug)} className="rounded-lg border border-stone-300 px-3 py-1.5 text-sm disabled:opacity-50">
              {busy === story.slug ? "Working..." : "Download"}
            </button>
          </li>
        ))}
      </ul>
      <p role="status" className="mt-4">{message}</p>
    </div>
  );
}

export default function ExportPage() {
  return (
    <WriterGate>
      <Exporter />
    </WriterGate>
  );
}
