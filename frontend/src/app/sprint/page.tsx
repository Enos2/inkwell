// Project: Inkwell
// Location: frontend/src/app/sprint/page.tsx
// Purpose: A timed writing sprint (/sprint). The text stays on this device until
// the writer copies it into a chapter.

"use client";

import { useEffect, useState, useSyncExternalStore } from "react";

const KEY = "inkwell-sprint";
const MINUTES = [10, 15, 25, 45];
const never = () => () => {};

function saved() {
  try {
    return localStorage.getItem(KEY) ?? "";
  } catch {
    return "";
  }
}

export default function SprintPage() {
  const stored = useSyncExternalStore(never, saved, () => "");
  const [typed, setTyped] = useState<string | null>(null);
  const [minutes, setMinutes] = useState(15);
  const [endsAt, setEndsAt] = useState<number | null>(null);
  const [left, setLeft] = useState(0);
  const text = typed ?? stored;
  const words = text.split(/\s+/).filter(Boolean).length;

  useEffect(() => {
    if (endsAt === null) return;
    // Counting from the end time stays right even if the tab was in the background.
    const timer = window.setInterval(() => {
      const seconds = Math.max(0, Math.round((endsAt - Date.now()) / 1000));
      setLeft(seconds);
      if (seconds === 0) setEndsAt(null);
    }, 250);
    return () => window.clearInterval(timer);
  }, [endsAt]);

  function write(value: string) {
    setTyped(value);
    try {
      localStorage.setItem(KEY, value);
    } catch {
      // Storage is blocked: the text lasts while the page stays open.
    }
  }

  function start() {
    setLeft(minutes * 60);
    setEndsAt(Date.now() + minutes * 60_000);
  }

  return (
    <div className="mx-auto max-w-3xl px-4 py-10">
      <h1 className="text-3xl font-bold">Writing sprint</h1>
      <div className="mt-4 flex flex-wrap items-center gap-3">
        <select aria-label="Minutes" value={minutes} disabled={endsAt !== null} onChange={(event) => setMinutes(Number(event.target.value))} className="rounded-lg border border-stone-300 bg-white px-3 py-2">
          {MINUTES.map((value) => (
            <option key={value} value={value}>{value} minutes</option>
          ))}
        </select>
        <button type="button" onClick={endsAt === null ? start : () => setEndsAt(null)} className="rounded-lg bg-stone-900 px-5 py-2 text-white">
          {endsAt === null ? "Start" : "Stop"}
        </button>
        <span role="timer" className="text-2xl font-bold">
          {Math.floor(left / 60)}:{String(left % 60).padStart(2, "0")}
        </span>
        <span className="text-stone-500">{words} words</span>
      </div>
      <textarea aria-label="Your writing" value={text} onChange={(event) => write(event.target.value)} rows={18} placeholder="Start writing..." className="mt-4 w-full rounded-xl border border-stone-300 bg-white p-4" />
      <div className="mt-2 flex gap-4 text-sm">
        <button type="button" className="underline" onClick={() => navigator.clipboard.writeText(text)}>Copy text</button>
        <button type="button" className="text-red-700 underline" onClick={() => window.confirm("Clear the text?") && write("")}>Clear</button>
      </div>
      <p className="mt-3 text-sm text-stone-500">Saved in this browser only. Copy it into a chapter when you are done.</p>
    </div>
  );
}
