// Project: Inkwell
// Location: frontend/src/components/ChapterEditor.tsx
// Purpose: The page where a writer adds or edits one chapter: title, the text
// (a blank line starts a new paragraph), an optional YouTube or Vimeo link,
// whether it is for members only, and its status: draft, published now, or
// scheduled for a future time. An existing chapter can also be deleted. The
// story and chapter come from the web address (/write/the-slug/chapters/3, or
// /write/the-slug/chapters/new).

"use client";

import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { useState } from "react";
import { Field, FormMessage, primaryButton } from "@/components/AuthCard";
import { api, errorMessage } from "@/lib/api";
import { useUnsavedWarning } from "@/lib/useUnsavedWarning";
import { useFetch } from "@/lib/useFetch";
import type { ChapterReply, StoryDetailReply } from "@/lib/types";

type Chapter = ChapterReply["chapter"];

// Turns a saved time into the text a date-time input understands (local time).
function toLocalInput(iso: string | null): string {
  if (!iso) return "";
  const date = new Date(iso);
  const pad = (value: number) => String(value).padStart(2, "0");
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}T${pad(date.getHours())}:${pad(date.getMinutes())}`;
}

function countWords(text: string): number {
  return text.trim().split(/\s+/).filter(Boolean).length;
}

function ChapterForm({
  storyId,
  storySlug,
  chapter,
}: {
  storyId: string;
  storySlug: string;
  chapter: Chapter | null;
}) {
  const router = useRouter();
  const isEdit = chapter !== null;

  const [title, setTitle] = useState(chapter?.title ?? "");
  const [content, setContent] = useState(chapter?.content ?? "");
  const [videoUrl, setVideoUrl] = useState(chapter?.videoUrl ?? "");
  const [isMembersOnly, setIsMembersOnly] = useState(chapter?.isMembersOnly ?? false);
  const [status, setStatus] = useState<Chapter["status"]>(chapter?.status ?? "DRAFT");
  const [scheduledLocal, setScheduledLocal] = useState(
    toLocalInput(chapter?.scheduledAt ?? null)
  );
  const [error, setError] = useState<string | null>(null);
  const [saved, setSaved] = useState(false);
  const [busy, setBusy] = useState(false);

  const unsaved = useUnsavedWarning(
    JSON.stringify([title, content, videoUrl, isMembersOnly, status, scheduledLocal])
  );

  async function handleSubmit(event: React.FormEvent) {
    event.preventDefault();
    setError(null);
    setSaved(false);

    let scheduledAt: string | null = null;
    if (status === "SCHEDULED") {
      const when = new Date(scheduledLocal);
      if (!scheduledLocal || Number.isNaN(when.getTime())) {
        setError("Choose the date and time the chapter should go live.");
        return;
      }
      scheduledAt = when.toISOString();
    }

    setBusy(true);
    try {
      if (isEdit) {
        await api(`/chapters/${chapter.id}`, {
          method: "PATCH",
          body: {
            title: title.trim(),
            content,
            videoUrl: videoUrl.trim() || null,
            isMembersOnly,
            status,
            scheduledAt,
          },
        });
        setSaved(true);
        unsaved.markSaved();
      } else {
        await api(`/stories/${storyId}/chapters`, {
          method: "POST",
          body: {
            title: title.trim(),
            content,
            videoUrl: videoUrl.trim() || undefined,
            isMembersOnly,
            status,
            scheduledAt: scheduledAt ?? undefined,
          },
        });
        router.push(`/write/${storySlug}`);
      }
    } catch (problem) {
      setError(errorMessage(problem));
    } finally {
      setBusy(false);
    }
  }

  async function deleteChapter() {
    if (!chapter) return;
    if (!window.confirm("Delete this chapter? This cannot be undone.")) return;
    setError(null);
    setBusy(true);
    try {
      await api(`/chapters/${chapter.id}`, { method: "DELETE" });
      router.push(`/write/${storySlug}`);
    } catch (problem) {
      setError(errorMessage(problem));
      setBusy(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      {error ? <FormMessage kind="error">{error}</FormMessage> : null}
      {saved && !unsaved.dirty ? <FormMessage kind="success">Saved.</FormMessage> : null}
      {unsaved.dirty ? <p className="text-sm text-amber-700">You have unsaved changes.</p> : null}

      <Field
        label="Chapter title"
        required
        maxLength={150}
        value={title}
        onChange={(event) => setTitle(event.target.value)}
      />

      <label className="block">
        <span className="text-sm font-medium text-stone-700">
          Text ({countWords(content)} words). Leave a blank line between paragraphs.
        </span>
        <textarea
          required
          rows={22}
          value={content}
          onChange={(event) => setContent(event.target.value)}
          className="mt-1 w-full rounded-lg border border-stone-300 px-3 py-2 font-serif text-lg leading-relaxed outline-none focus:border-stone-900"
        />
      </label>

      <Field
        label="YouTube or Vimeo link (optional, starts with https://)"
        type="url"
        value={videoUrl}
        onChange={(event) => setVideoUrl(event.target.value)}
      />

      <div className="grid gap-4 sm:grid-cols-2">
        <label className="block">
          <span className="text-sm font-medium text-stone-700">Status</span>
          <select
            value={status}
            onChange={(event) => setStatus(event.target.value as Chapter["status"])}
            className="mt-1 w-full rounded-lg border border-stone-300 px-3 py-2"
          >
            <option value="DRAFT">Draft (only you can see it)</option>
            <option value="PUBLISHED">Published now</option>
            <option value="SCHEDULED">Scheduled for later</option>
          </select>
        </label>

        {status === "SCHEDULED" ? (
          <Field
            label="Goes live at"
            type="datetime-local"
            value={scheduledLocal}
            onChange={(event) => setScheduledLocal(event.target.value)}
          />
        ) : null}
      </div>

      <label className="flex items-center gap-2 text-sm">
        <input
          type="checkbox"
          checked={isMembersOnly}
          onChange={(event) => setIsMembersOnly(event.target.checked)}
        />
        Members only (readers need a membership with you)
      </label>

      <div className="flex flex-wrap items-center gap-3">
        <button type="submit" disabled={busy} className={`${primaryButton} max-w-xs`}>
          {busy ? "Saving..." : isEdit ? "Save chapter" : "Add chapter"}
        </button>
        <Link
          href={`/write/${storySlug}`}
          className="rounded-lg border border-stone-300 px-4 py-2.5 text-sm hover:bg-stone-100"
        >
          Back to the story
        </Link>
        {isEdit ? (
          <button
            type="button"
            disabled={busy}
            onClick={deleteChapter}
            className="ml-auto rounded-lg border border-red-300 px-4 py-2.5 text-sm text-red-800 hover:bg-red-50 disabled:opacity-60"
          >
            Delete chapter
          </button>
        ) : null}
      </div>
    </form>
  );
}

export function ChapterEditor() {
  const { slug, number } = useParams<{ slug: string; number?: string }>();
  const story = useFetch<StoryDetailReply>(`/stories/${slug}`);
  const chapter = useFetch<ChapterReply>(
    number ? `/stories/${slug}/chapters/${number}` : null
  );

  const loading = story.loading || (number ? chapter.loading : false);
  const error = story.error ?? (number ? chapter.error : null);

  if (loading) {
    return <p className="p-8 text-stone-500">Loading...</p>;
  }
  if (error || !story.data || (number && !chapter.data)) {
    return (
      <div className="mx-auto max-w-2xl px-4 py-16 text-center">
        <p className="text-red-700">{error ?? "Not found."}</p>
        <Link href="/write" className="mt-4 inline-block underline">
          Back to your stories
        </Link>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-3xl px-4 py-10">
      <Link href={`/write/${slug}`} className="text-sm text-stone-500 underline">
        &larr; {story.data.story.title}
      </Link>
      <h1 className="mb-6 mt-3 text-3xl font-bold">
        {number ? `Edit chapter ${number}` : "New chapter"}
      </h1>
      <div className="rounded-xl border border-stone-200 bg-white p-6">
        <ChapterForm
          key={chapter.data?.chapter.id ?? "new"}
          storyId={story.data.story.id}
          storySlug={slug}
          chapter={chapter.data?.chapter ?? null}
        />
      </div>
    </div>
  );
}

// Location: frontend/src/components/ChapterEditor.tsx
// End of file: ChapterEditor.tsx
