// Project: Inkwell
// Location: frontend/src/app/about/page.tsx
// Purpose: The About page (/about).

import Link from "next/link";

export const metadata = { title: "About | Inkwell" };

export default function AboutPage() {
  return (
    <article className="mx-auto max-w-3xl px-4 py-10">
      <h1 className="text-3xl font-bold">About Inkwell</h1>
      <p className="mt-4">
        Inkwell is where stories find their readers. Writers publish chapter by
        chapter, and readers follow along, comment and support the work they love.
      </p>
      <h2 className="mt-8 text-lg font-semibold">For readers</h2>
      <p className="mt-2">
        Browse stories, save them to your library and follow the writers you enjoy.
      </p>
      <h2 className="mt-8 text-lg font-semibold">For writers</h2>
      <p className="mt-2">
        Apply to write, publish your chapters and watch your audience grow.
      </p>
      <div className="mt-8 flex gap-4">
        <Link href="/stories" className="rounded-lg bg-stone-900 px-5 py-2.5 text-white">
          Start reading
        </Link>
        <Link href="/write" className="rounded-lg border border-stone-300 px-5 py-2.5">
          Start writing
        </Link>
      </div>
    </article>
  );
}
