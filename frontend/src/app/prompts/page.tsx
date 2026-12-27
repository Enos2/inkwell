// Project: Inkwell
// Location: frontend/src/app/prompts/page.tsx
// Purpose: Story ideas for writers who are stuck (/prompts).

"use client";

import Link from "next/link";
import { useState } from "react";

const PROMPTS = [
  "A letter arrives twenty years late, and it changes who gets the family land.",
  "The night bus makes one stop that is not on any route.",
  "Two rival food sellers have to share one stall for a week.",
  "Every clock in town stops, except the one your grandmother left you.",
  "A voice note meant for someone else reveals a plan.",
  "The rains come on the one day nobody wanted them.",
  "A phone repairer finds photos of a place that should not exist.",
  "Someone returns home and finds their room exactly as a stranger would keep it.",
  "A promise made as a joke is now being collected.",
  "The last person to see the missing goat is not telling the truth.",
];

export default function PromptsPage() {
  const [index, setIndex] = useState(0);

  // Jumps ahead by a random amount, never landing on the same prompt.
  function another() {
    setIndex((current) => (current + 1 + Math.floor(Math.random() * (PROMPTS.length - 1))) % PROMPTS.length);
  }

  return (
    <div className="mx-auto max-w-2xl px-4 py-16 text-center">
      <h1 className="text-3xl font-bold">Writing prompts</h1>
      <p aria-live="polite" className="mt-8 rounded-xl border border-stone-200 bg-white p-8 text-xl">
        {PROMPTS[index]}
      </p>
      <div className="mt-6 flex flex-wrap justify-center gap-3">
        <button type="button" onClick={another} className="rounded-lg border border-stone-300 px-5 py-2.5">
          Another one
        </button>
        <Link href="/sprint" className="rounded-lg bg-stone-900 px-5 py-2.5 text-white">
          Start a writing sprint
        </Link>
      </div>
    </div>
  );
}
