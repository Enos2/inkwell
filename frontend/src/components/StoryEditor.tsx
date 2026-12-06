// Project: Inkwell
// Location: frontend/src/components/StoryEditor.tsx
// Purpose: The page where a writer manages one story: edit its details, publish
// or unpublish it (a story needs at least one published chapter first), delete
// it, and see its chapters with links to edit each one or add a new one. The
// story is found from the web address (/write/the-slug).

"use client";

import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { useState } from "react";
import { FormMessage } from "@/components/AuthCard";
import {
  StoryForm,
  type StoryFormValues,
} from "@/components/StoryForm";
import { api, errorMessage } from "@/lib/api";
import { useFetch } from "@/lib/useFetch";
import type { StoryDetailReply } from "@/lib/types";

export function StoryEditor() {
  const { slug } = useParams<{ slug: string }>();
  const router = useRouter();
  const [reload, setReload] = useState(0);
  const [problem, setProblem] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  const reply = useFetch<StoryDetailReply>(`/stories/${slug}?r=${reload}`);

  if (reply.loading) {
    return <p className="p-8 text-stone-500">Loading...</p>;
  }
  if (reply.error || !reply.data) {
    return (
      <div className="mx-auto max-w-2xl px-4 py-16 text-center">
        <p className="text-red-700">{reply.error ?? "Story not found."}</p>
        <Link href="/write" className="mt-4 inline-block underline">
          Back to your stories
        </Link>
      </div>
    );
  }

  const { story, chapters } = reply.data;

  async function run(action: () => Promise<unknown>) {
    setProblem(null);
    setBusy(true);
    try {
      await action();
      setReload((count) => count + 1);
    } catch (error) {
      setProblem(errorMessage(error));
    } finally {
      setBusy(false);
    }
  }

  async function saveDetails(values: StoryFormValues) {
    await api(`/stories/${story.id}`, {
      method: "PATCH",
      body: {
        title: values.title,
        synopsis: values.synopsis || null,
        coverUrl: values.coverUrl || null,
        language: values.language,
        kind: values.kind,
        isMature: values.isMature,
        tags: values.tags,
      },
    });
    setReload((count) => count + 1);
  }

  async function deleteStory() {
    if (!window.confirm(`Delete "${story.title}" and all its chapters? This cannot be undone.`)) {
      return;
    }
    setProblem(null);
    setBusy(true);
    try {
      await api(`/stories/${story.id}`, { method: "DELETE" });
      router.push("/write");
    } catch (error) {
      setProblem(errorMessage(error));
      setBusy(false);
    }
  }

  return (
    <div className="mx-auto max-w-3xl px-4 py-10">
      <Link href="/write" className="text-sm text-stone-500 underline">
        &larr; Your stories
      </Link>

      <div className="mt-3 flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-3xl font-bold">{story.title}</h1>
        <span className="rounded bg-stone-100 px-3 py-1 text-sm">
          {story.status.toLowerCase()}
        </span>
      </div>

      {problem ? (
        <div className="mt-4">
          <FormMessage kind="error">{problem}</FormMessage>
        </div>
      ) : null}

      {story.status === "HIDDEN" ? (
        <div className="mt-4">
          <FormMessage kind="error">
            A moderator hid this story, so it cannot be published. Contact the
            Inkwell team if you think this was a mistake.
          </FormMessage>
        </div>
      ) : (
        <div className="mt-4 flex flex-wrap gap-3">
          {story.status === "PUBLISHED" ? (
            <>
              <Link
                href={`/stories/${story.slug}`}
                className="rounded-lg border border-stone-300 px-4 py-2 text-sm hover:bg-stone-100"
              >
                View as a reader
              </Link>
              <button
                type="button"
                disabled={busy}
                onClick={() =>
                  run(() => api(`/stories/${story.id}/unpublish`, { method: "POST" }))
                }
                className="rounded-lg border border-stone-300 px-4 py-2 text-sm hover:bg-stone-100 disabled:opacity-60"
              >
                Unpublish
              </button>
            </>
          ) : (
            <button
              type="button"
              disabled={busy}
              onClick={() =>
                run(() => api(`/stories/${story.id}/publish`, { method: "POST" }))
              }
              className="rounded-lg bg-emerald-700 px-4 py-2 text-sm text-white hover:bg-emerald-800 disabled:opacity-60"
            >
              Publish story
            </button>
          )}
        </div>
      )}

      <h2 className="mt-10 text-xl font-semibold">Chapters</h2>
      {chapters.length === 0 ? (
        <p className="mt-3 text-stone-500">
          No chapters yet. Add your first chapter, then publish the story.
        </p>
      ) : (
        <ul className="mt-3 divide-y divide-stone-200 rounded-xl border border-stone-200 bg-white">
          {chapters.map((chapter) => (
            <li key={chapter.id}>
              <Link
                href={`/write/${story.slug}/chapters/${chapter.number}`}
                className="flex items-center justify-between px-4 py-3 hover:bg-stone-50"
              >
                <span>
                  <span className="text-stone-500">{chapter.number}.</span>{" "}
                  {chapter.title}
                  <span className="ml-2 rounded bg-stone-100 px-2 py-0.5 text-xs text-stone-600">
                    {chapter.status.toLowerCase()}
                  </span>
                  {chapter.isMembersOnly ? (
                    <span className="ml-2 rounded bg-violet-100 px-2 py-0.5 text-xs text-violet-800">
                      Members only
                    </span>
                  ) : null}
                </span>
                <span className="text-xs text-stone-400">
                  {chapter.wordCount} words
                </span>
              </Link>
            </li>
          ))}
        </ul>
      )}
      <Link
        href={`/write/${story.slug}/chapters/new`}
        className="mt-4 inline-block rounded-lg bg-stone-900 px-5 py-2.5 text-white hover:bg-stone-700"
      >
        Add a chapter
      </Link>

      <h2 className="mt-12 text-xl font-semibold">Story details</h2>
      <div className="mt-4 rounded-xl border border-stone-200 bg-white p-6">
        <StoryForm
          key={reload}
          initial={{
            title: story.title,
            synopsis: story.synopsis ?? "",
            coverUrl: story.coverUrl ?? "",
            language: story.language,
            kind: story.kind,
            isMature: story.isMature,
            tags: story.tags.map((tag) => tag.name),
          }}
          submitLabel="Save details"
          onSubmit={saveDetails}
        />
      </div>

      <h2 className="mt-12 text-xl font-semibold text-red-800">Danger zone</h2>
      <button
        type="button"
        disabled={busy}
        onClick={deleteStory}
        className="mt-3 rounded-lg border border-red-300 px-4 py-2 text-sm text-red-800 hover:bg-red-50 disabled:opacity-60"
      >
        Delete this story
      </button>
    </div>
  );
}

// Location: frontend/src/components/StoryEditor.tsx
// End of file: StoryEditor.tsx
