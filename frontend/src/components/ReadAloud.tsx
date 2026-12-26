// Project: Inkwell
// Location: frontend/src/components/ReadAloud.tsx
// Purpose: A button on chapter pages that reads the chapter out with the
// device's own voice. Nothing is sent anywhere by this code.

"use client";

import { usePathname } from "next/navigation";
import { useEffect, useState, useSyncExternalStore } from "react";

// The chapter's paragraphs, as the chapter reader marks them up.
const PARAGRAPHS = "main div.mb-5 > p.whitespace-pre-line";

const never = () => () => {};
const canSpeak = () => "speechSynthesis" in window;

export function ReadAloud() {
  const supported = useSyncExternalStore(never, canSpeak, () => false);
  const path = usePathname();
  const [readingPath, setReadingPath] = useState<string | null>(null);
  const reading = readingPath === path;

  // Stop talking when the reader moves to another page.
  useEffect(() => {
    return () => {
      if (canSpeak()) window.speechSynthesis.cancel();
    };
  }, [path]);

  if (!supported) return null;

  function toggle() {
    window.speechSynthesis.cancel();
    if (reading) return setReadingPath(null);
    const texts = [...document.querySelectorAll(PARAGRAPHS)]
      .map((paragraph) => paragraph.textContent?.trim())
      .filter((text): text is string => !!text);
    if (texts.length === 0) return;
    // One utterance per paragraph: some browsers cut long ones short.
    texts.forEach((text, index) => {
      const utterance = new SpeechSynthesisUtterance(text);
      if (index === texts.length - 1) utterance.onend = () => setReadingPath(null);
      window.speechSynthesis.speak(utterance);
    });
    setReadingPath(path);
  }

  return (
    <button
      type="button"
      aria-pressed={reading}
      onClick={toggle}
      className="fixed bottom-4 left-4 z-30 rounded-full border border-stone-300 bg-white px-4 py-2 text-sm text-stone-900 shadow-lg"
    >
      {reading ? "Stop reading" : "Read aloud"}
    </button>
  );
}

// Location: frontend/src/components/ReadAloud.tsx
// End of file: ReadAloud.tsx
