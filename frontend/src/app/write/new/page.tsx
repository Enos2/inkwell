// Project: Inkwell
// Location: frontend/src/app/write/new/page.tsx
// Purpose: The page for starting a new story. After the story is created, the
// writer is taken to its page to add the first chapter.

"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  EMPTY_STORY,
  StoryForm,
  type StoryFormValues,
} from "@/components/StoryForm";
import { WriterGate } from "@/components/WriterGate";
import { api } from "@/lib/api";

export default function NewStoryPage() {
  const router = useRouter();

  async function create(values: StoryFormValues) {
    const reply = await api<{ story: { slug: string } }>("/stories", {
      method: "POST",
      body: {
        title: values.title,
        synopsis: values.synopsis || undefined,
        coverUrl: values.coverUrl || undefined,
        language: values.language,
        kind: values.kind,
        isMature: values.isMature,
        tags: values.tags,
      },
    });
    router.push(`/write/${reply.story.slug}`);
  }

  return (
    <WriterGate>
      <div className="mx-auto max-w-2xl px-4 py-10">
        <Link href="/write" className="text-sm text-stone-500 underline">
          &larr; Your stories
        </Link>
        <h1 className="mb-6 mt-3 text-3xl font-bold">New story</h1>
        <div className="rounded-xl border border-stone-200 bg-white p-6">
          <StoryForm
            initial={EMPTY_STORY}
            submitLabel="Create story"
            onSubmit={create}
          />
        </div>
      </div>
    </WriterGate>
  );
}

// Location: frontend/src/app/write/new/page.tsx
// End of file: page.tsx
