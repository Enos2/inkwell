// Project: Inkwell
// Location: frontend/src/app/error.tsx
// Purpose: Shown when a page crashes, with a button to try again.

"use client";

import { useEffect } from "react";

export default function ErrorPage({ error, retry }: { error: Error; retry: () => void }) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <div className="px-4 py-20 text-center">
      <h1 className="text-3xl font-bold">Something went wrong</h1>
      <p className="mt-3 text-stone-600">This page could not be shown.</p>
      <button type="button" onClick={() => retry()} className="mt-6 rounded-lg bg-stone-900 px-5 py-2.5 text-white">
        Try again
      </button>
    </div>
  );
}

// Location: frontend/src/app/error.tsx
// End of file: error.tsx
