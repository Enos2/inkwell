// Project: Inkwell
// Location: frontend/src/app/not-found.tsx
// Purpose: Shown when an address matches no page.

import Link from "next/link";

export default function NotFound() {
  return (
    <div className="px-4 py-20 text-center">
      <h1 className="text-3xl font-bold">Page not found</h1>
      <p className="mt-3 text-stone-600">That address leads nowhere on Inkwell.</p>
      <Link href="/" className="mt-6 inline-block underline">Go to the home page</Link>
    </div>
  );
}

// Location: frontend/src/app/not-found.tsx
// End of file: not-found.tsx
