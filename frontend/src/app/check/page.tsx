// Project: Inkwell
// Location: frontend/src/app/check/page.tsx
// Purpose: Checks a chapter before publishing (/check). The text never leaves
// the device.

"use client";

import { useState } from "react";

const LONG_PARAGRAPH = 120;
const LONG_SENTENCE = 35;
const COMMON = new Set("the and that with from this have they there their would could were what when which into about then than them your been just like only over some more very said".split(" "));

const countWords = (text: string) => text.split(/\s+/).filter(Boolean).length;

function analyse(text: string) {
  const paragraphs = text.split(/\n+/).filter((part) => part.trim());
  const sentences = text.split(/[.!?]+/).filter((part) => part.trim());
  const counts = new Map<string, number>();
  for (const word of text.toLowerCase().match(/\p{L}{4,}/gu) ?? []) {
    if (!COMMON.has(word)) counts.set(word, (counts.get(word) ?? 0) + 1);
  }
  return {
    words: countWords(text),
    longParagraphs: paragraphs.filter((part) => countWords(part) > LONG_PARAGRAPH).length,
    longSentences: sentences.filter((part) => countWords(part) > LONG_SENTENCE).length,
    repeated: [...counts].filter(([, count]) => count > 3).sort((a, b) => b[1] - a[1]).slice(0, 8),
  };
}

export default function CheckPage() {
  const [text, setText] = useState("");
  const result = analyse(text);

  return (
    <div className="mx-auto max-w-3xl px-4 py-10">
      <h1 className="text-3xl font-bold">Chapter checker</h1>
      <p className="mt-2 text-stone-600">Paste a chapter. It stays on your device.</p>
      <textarea aria-label="Chapter text" value={text} onChange={(event) => setText(event.target.value)} rows={14} className="mt-4 w-full rounded-xl border border-stone-300 bg-white p-4" />
      {result.words ? (
        <ul className="mt-4 space-y-1">
          <li>{result.words} words, about {Math.max(1, Math.round(result.words / 230))} min to read</li>
          <li>Paragraphs over {LONG_PARAGRAPH} words: {result.longParagraphs} (hard to read on phones)</li>
          <li>Sentences over {LONG_SENTENCE} words: {result.longSentences}</li>
          <li>
            Often repeated: {result.repeated.length ? result.repeated.map(([word, count]) => `${word} (${count})`).join(", ") : "nothing stands out"}
          </li>
        </ul>
      ) : null}
    </div>
  );
}
