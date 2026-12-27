// Project: Inkwell
// Location: frontend/src/app/desk/page.tsx
// Purpose: The writer's desk (/desk): drafts waiting, published stories and the
// writing tools in one place.

"use client";

import Link from "next/link";
import { WriterGate } from "@/components/WriterGate";
import type { MyStoriesReply } from "@/lib/types";
import { useFetch } from "@/lib/useFetch";

const TOOLS = [
  ["/write/new", "New story"],
  ["/check", "Chapter checker"],
  ["/analytics", "Analytics"],
  ["/series", "Series"],
  ["/coauthors", "Co-authors"],
  ["/export", "Export"],
];

function Desk() {
  const mine = useFetch<MyStoriesReply>("/stories/mine?limit=50");
  const stories = mine.data?.stories ?? [];
  const groups = [
    ["Drafts waiting", stories.filter((story) => story.status === "DRAFT")],
    ["Published", stories.filter((story) => story.status === "PUBLISHED")],
    ["Hidden", stories.filter((story) => story.status === "HIDDEN")],
  ] as const;

  return (
    <div className="mx-auto max-w-3xl px-4 py-10">
      <h1 className="text-3xl font-bold">Writer&apos;s desk</h1>
      <nav aria-label="Writing tools" className="mt-5 flex flex-wrap gap-2">
        {TOOLS.map(([href, label]) => (
          <Link key={href} href={href} className="rounded-lg border border-stone-300 px-3 py-1.5 text-sm hover:bg-stone-100">
            {label}
          </Link>
        ))}
      </nav>
      {mine.error ? <p className="mt-6 text-red-700">{mine.error}</p> : null}
      {mine.loading ? <p className="mt-6 text-stone-500">Loading...</p> : null}
      {groups.map(([title, list]) =>
        list.length ? (
          <section key={title} className="mt-8">
            <h2 className="text-lg font-semibold">{title} ({list.length})</h2>
            <ul className="mt-2 space-y-2">
              {list.map((story) => (
                <li key={story.id} className="flex justify-between gap-3 rounded-xl border border-stone-200 bg-white p-3">
                  <span>{story.title}</span>
                  <Link href={`/write/${story.slug}`} className="text-sm underline">Edit</Link>
                </li>
              ))}
            </ul>
          </section>
        ) : null
      )}
    </div>
  );
}

export default function DeskPage() {
  return (
    <WriterGate>
      <Desk />
    </WriterGate>
  );
}
