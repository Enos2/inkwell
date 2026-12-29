// Project: Inkwell
// Location: frontend/src/app/not-found.tsx
// Purpose: Shown when an address matches no page.

import Link from "next/link";

export default function NotFound() {
  return (
    <div className="mx-auto max-w-xl px-4 py-24 text-center">
      <h1 className="font-serif text-4xl font-semibold">This page is missing from the book</h1>
      <p className="mt-4 text-stone-600">
        The address may be wrong, or the story may have been taken down.
      </p>
      <div className="mt-8 flex flex-wrap justify-center gap-3">
        <Link href="/stories" className="rounded-md bg-stone-900 px-6 py-3 text-white">Browse stories</Link>
        <Link href="/search" className="rounded-md border border-stone-400 px-6 py-3">Search</Link>
      </div>
    </div>
  );
}

// Location: frontend/src/app/not-found.tsx
// End of file: not-found.tsx
