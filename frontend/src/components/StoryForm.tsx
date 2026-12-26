// Project: Inkwell
// Location: frontend/src/components/StoryForm.tsx
// Purpose: The form for a story's details: title, synopsis, cover picture link,
// language, kind (story or article), a mature-content switch and tags. It is used
// both to create a new story and to edit an existing one. The parent page decides
// what happens when the form is saved.

"use client";

import { useState } from "react";
import { useUnsavedWarning } from "@/lib/useUnsavedWarning";
import { Field, FormMessage, primaryButton } from "@/components/AuthCard";
import { errorMessage } from "@/lib/api";

export type StoryFormValues = {
  title: string;
  synopsis: string;
  coverUrl: string;
  language: string;
  kind: "STORY" | "ARTICLE";
  isMature: boolean;
  tags: string[];
};

export const EMPTY_STORY: StoryFormValues = {
  title: "",
  synopsis: "",
  coverUrl: "",
  language: "en",
  kind: "STORY",
  isMature: false,
  tags: [],
};

export function StoryForm({
  initial,
  submitLabel,
  onSubmit,
}: {
  initial: StoryFormValues;
  submitLabel: string;
  onSubmit: (values: StoryFormValues) => Promise<void>;
}) {
  const [title, setTitle] = useState(initial.title);
  const [synopsis, setSynopsis] = useState(initial.synopsis);
  const [coverUrl, setCoverUrl] = useState(initial.coverUrl);
  const [language, setLanguage] = useState(initial.language);
  const [kind, setKind] = useState(initial.kind);
  const [isMature, setIsMature] = useState(initial.isMature);
  const [tagText, setTagText] = useState(initial.tags.join(", "));
  const [error, setError] = useState<string | null>(null);
  const [saved, setSaved] = useState(false);
  const [busy, setBusy] = useState(false);

  const unsaved = useUnsavedWarning(
    JSON.stringify([title, synopsis, coverUrl, language, kind, isMature, tagText])
  );

  async function handleSubmit(event: React.FormEvent) {
    event.preventDefault();
    setError(null);
    setSaved(false);
    setBusy(true);
    try {
      await onSubmit({
        title: title.trim(),
        synopsis: synopsis.trim(),
        coverUrl: coverUrl.trim(),
        language: language.trim() || "en",
        kind,
        isMature,
        tags: tagText
          .split(",")
          .map((tag) => tag.trim())
          .filter(Boolean),
      });
      setSaved(true);
      unsaved.markSaved();
    } catch (problem) {
      setError(errorMessage(problem));
    } finally {
      setBusy(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      {error ? <FormMessage kind="error">{error}</FormMessage> : null}
      {saved && !unsaved.dirty ? <FormMessage kind="success">Saved.</FormMessage> : null}
      {unsaved.dirty ? <p className="text-sm text-amber-700">You have unsaved changes.</p> : null}

      <Field
        label="Title"
        required
        maxLength={120}
        value={title}
        onChange={(event) => setTitle(event.target.value)}
      />

      <label className="block">
        <span className="text-sm font-medium text-stone-700">Synopsis</span>
        <textarea
          rows={5}
          maxLength={2000}
          value={synopsis}
          onChange={(event) => setSynopsis(event.target.value)}
          placeholder="A short description that makes people want to read."
          className="mt-1 w-full rounded-lg border border-stone-300 px-3 py-2 outline-none focus:border-stone-900"
        />
      </label>

      <Field
        label="Cover picture link (starts with https://, optional)"
        type="url"
        value={coverUrl}
        onChange={(event) => setCoverUrl(event.target.value)}
      />

      <Field
        label="Tags, separated by commas (for example romance, kenya)"
        value={tagText}
        onChange={(event) => setTagText(event.target.value)}
      />

      <div className="grid gap-4 sm:grid-cols-2">
        <Field
          label="Language code (en, sw, fr...)"
          maxLength={10}
          value={language}
          onChange={(event) => setLanguage(event.target.value)}
        />
        <label className="block">
          <span className="text-sm font-medium text-stone-700">Kind</span>
          <select
            value={kind}
            onChange={(event) =>
              setKind(event.target.value as StoryFormValues["kind"])
            }
            className="mt-1 w-full rounded-lg border border-stone-300 px-3 py-2"
          >
            <option value="STORY">Story</option>
            <option value="ARTICLE">Article</option>
          </select>
        </label>
      </div>

      <label className="flex items-center gap-2 text-sm">
        <input
          type="checkbox"
          checked={isMature}
          onChange={(event) => setIsMature(event.target.checked)}
        />
        This story contains mature content
      </label>

      <button type="submit" disabled={busy} className={`${primaryButton} max-w-xs`}>
        {busy ? "Saving..." : submitLabel}
      </button>
    </form>
  );
}

// Location: frontend/src/components/StoryForm.tsx
// End of file: StoryForm.tsx
