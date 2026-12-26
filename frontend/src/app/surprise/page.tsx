// Project: Inkwell
// Location: frontend/src/app/surprise/page.tsx
// Purpose: Opens a random recent story (/surprise).

"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { api, errorMessage } from "@/lib/api";

export default function SurprisePage() {
  const router = useRouter();
  const [message, setMessage] = useState("");

  async function pick() {
    setMessage("Looking...");
    try {
      const { stories } = await api<{ stories: { slug: string }[] }>("/stories?limit=50");
      if (stories.length === 0) return setMessage("There are no stories yet.");
      router.push(`/stories/${stories[Math.floor(Math.random() * stories.length)].slug}`);
    } catch (problem) {
      setMessage(errorMessage(problem));
    }
  }

  return (
    <div className="px-4 py-20 text-center">
      <h1 className="text-3xl font-bold">Surprise me</h1>
      <button type="button" onClick={pick} className="mt-6 rounded-lg bg-stone-900 px-5 py-2.5 text-white">
        Pick a story
      </button>
      <p role="status" className="mt-3">{message}</p>
    </div>
  );
}
