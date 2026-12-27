// Project: Inkwell
// Location: frontend/src/app/status/page.tsx
// Purpose: Shows whether the server and database are answering (/status).

"use client";

import { useState } from "react";
import { useFetch } from "@/lib/useFetch";

export default function StatusPage() {
  const [reloadKey, setReloadKey] = useState(0);
  const check = useFetch<{ status: string }>("/health/ready", { reloadKey });

  const message = check.loading
    ? "Checking..."
    : check.error
      ? "Inkwell is having trouble right now. Please try again shortly."
      : "Everything is working.";

  return (
    <div className="mx-auto max-w-xl px-4 py-16 text-center">
      <h1 className="text-3xl font-bold">Status</h1>
      <p role="status" className="mt-6 text-lg">{message}</p>
      <button type="button" onClick={() => setReloadKey((key) => key + 1)} className="mt-6 rounded-lg border border-stone-300 px-5 py-2.5">
        Check again
      </button>
    </div>
  );
}
