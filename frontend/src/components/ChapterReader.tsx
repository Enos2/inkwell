// Project: Inkwell
// Location: frontend/src/components/ChapterReader.tsx
// Purpose: The reading page. Shows one chapter in comfortable type, with a
// settings panel (colour theme, text size, font, page width, alignment) that is
// saved to the person's account when they are logged in. For logged-in readers it
// also remembers where they stopped (saved every few seconds while scrolling),
// which powers "continue reading", streaks and badges. It plays an embedded
// video when the chapter has one, links to the previous and next chapters, and
// shows the chapter's comments at the end.

"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { useAuth } from "@/components/AuthProvider";
import { ChapterExtras } from "@/components/ChapterExtras";
import { ParagraphThread } from "@/components/ParagraphThread";
import { AdSlot } from "@/components/AdSlot";
import { Comments } from "@/components/Comments";
import { api } from "@/lib/api";
import { useFetch } from "@/lib/useFetch";
import {
  DEFAULT_READER_PREFS,
  type ChapterReply,
  type ReaderPrefs,
} from "@/lib/types";

const WIDTHS = { narrow: "36rem", medium: "44rem", wide: "56rem" } as const;

const FONTS = {
  serif: 'Georgia, "Times New Roman", serif',
  sans: "system-ui, -apple-system, sans-serif",
  mono: "ui-monospace, Menlo, Consolas, monospace",
  dyslexia: '"OpenDyslexic", "Comic Sans MS", "Trebuchet MS", sans-serif',
} as const;

const THEMES: ReaderPrefs["theme"][] = ["system", "light", "sepia", "dark"];

export function ChapterReader() {
  const { slug, number } = useParams<{ slug: string; number: string }>();
  const { user } = useAuth();

  const chapterReply = useFetch<ChapterReply>(
    `/stories/${slug}/chapters/${number}`
  );
  const saved = useFetch<{ prefs: ReaderPrefs }>(
    user ? "/preferences/reader" : null
  );

  const [changes, setChanges] = useState<Partial<ReaderPrefs>>({});
  const [panelOpen, setPanelOpen] = useState(false);

  const prefs: ReaderPrefs = {
    ...DEFAULT_READER_PREFS,
    ...(saved.data?.prefs ?? {}),
    ...changes,
  };

  function change(update: Partial<ReaderPrefs>) {
    setChanges((current) => ({ ...current, ...update }));
    if (user) {
      void api("/preferences/reader", { method: "PUT", body: update }).catch(
        () => undefined
      );
    }
  }

  // Remember where a logged-in reader is: once after 3 seconds, then at most
  // every 5 seconds while they scroll.
  const chapterId = chapterReply.data?.chapter.id;
  const storyId = chapterReply.data?.chapter.storyId;
  const lastSent = useRef(0);

  useEffect(() => {
    if (!user || !chapterId || !storyId) return;

    function send() {
      const scrollable =
        document.documentElement.scrollHeight - window.innerHeight;
      const position =
        scrollable > 0
          ? Math.min(1, Math.max(0, window.scrollY / scrollable))
          : 1;
      void api("/progress", {
        method: "PUT",
        body: { storyId, chapterId, position },
      }).catch(() => undefined);
    }

    function onScroll() {
      const now = Date.now();
      if (now - lastSent.current < 5000) return;
      lastSent.current = now;
      send();
    }

    const first = window.setTimeout(send, 3000);
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      window.clearTimeout(first);
      window.removeEventListener("scroll", onScroll);
    };
  }, [user, chapterId, storyId]);

  if (chapterReply.loading) {
    return <p className="p-8 text-stone-500">Loading...</p>;
  }
  if (chapterReply.error || !chapterReply.data) {
    return (
      <div className="mx-auto max-w-2xl px-4 py-16 text-center">
        <p className="text-red-700">
          {chapterReply.error ?? "Chapter not found."}
        </p>
        <Link href={`/stories/${slug}`} className="mt-4 inline-block underline">
          Back to the story
        </Link>
      </div>
    );
  }

  const { story, chapter, previous, next } = chapterReply.data;
  const paragraphs = chapter.content
    .split(/\n{2,}/)
    .map((part) => part.trim())
    .filter(Boolean);

  return (
    <div className={`reader-${prefs.theme} min-h-screen pb-24`}>
      <div
        className="mx-auto px-4 pt-8"
        style={{ maxWidth: WIDTHS[prefs.pageWidth] }}
      >
        <div className="flex items-start justify-between gap-4">
          <div>
            <Link
              href={`/stories/${story.slug}`}
              className="text-sm underline opacity-80"
            >
              {story.title}
            </Link>
            <p className="text-sm opacity-60">by {story.author.displayName}</p>
          </div>
          <button
            type="button"
            onClick={() => setPanelOpen((open) => !open)}
            aria-expanded={panelOpen}
            className="rounded-lg border border-current px-3 py-1.5 text-sm opacity-80"
          >
            Aa
          </button>
        </div>

        {panelOpen ? (
          <div className="mt-4 space-y-4 rounded-xl border border-current p-4 text-sm opacity-90">
            <div>
              <p className="mb-2 font-medium">Theme</p>
              <div className="flex flex-wrap gap-2">
                {THEMES.map((theme) => (
                  <button
                    key={theme}
                    type="button"
                    onClick={() => change({ theme })}
                    className={`rounded-full border border-current px-3 py-1 ${prefs.theme === theme ? "font-bold underline" : ""}`}
                  >
                    {theme}
                  </button>
                ))}
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-4">
              <span className="font-medium">Text size</span>
              <button
                type="button"
                aria-label="Smaller text"
                onClick={() =>
                  change({ fontSize: Math.max(12, prefs.fontSize - 1) })
                }
                className="rounded border border-current px-3 py-1"
              >
                A-
              </button>
              <span>{prefs.fontSize}</span>
              <button
                type="button"
                aria-label="Larger text"
                onClick={() =>
                  change({ fontSize: Math.min(32, prefs.fontSize + 1) })
                }
                className="rounded border border-current px-3 py-1"
              >
                A+
              </button>
            </div>

            <div className="flex flex-wrap gap-4">
              <label className="flex items-center gap-2">
                Font
                <select
                  value={prefs.fontFamily}
                  onChange={(event) =>
                    change({
                      fontFamily: event.target.value as ReaderPrefs["fontFamily"],
                    })
                  }
                  className="rounded border border-current bg-transparent px-2 py-1"
                >
                  <option value="serif">Serif</option>
                  <option value="sans">Sans</option>
                  <option value="mono">Mono</option>
                  <option value="dyslexia">Easy to read</option>
                </select>
              </label>
              <label className="flex items-center gap-2">
                Width
                <select
                  value={prefs.pageWidth}
                  onChange={(event) =>
                    change({
                      pageWidth: event.target.value as ReaderPrefs["pageWidth"],
                    })
                  }
                  className="rounded border border-current bg-transparent px-2 py-1"
                >
                  <option value="narrow">Narrow</option>
                  <option value="medium">Medium</option>
                  <option value="wide">Wide</option>
                </select>
              </label>
              <label className="flex items-center gap-2">
                Align
                <select
                  value={prefs.textAlign}
                  onChange={(event) =>
                    change({
                      textAlign: event.target.value as ReaderPrefs["textAlign"],
                    })
                  }
                  className="rounded border border-current bg-transparent px-2 py-1"
                >
                  <option value="left">Left</option>
                  <option value="justify">Justified</option>
                </select>
              </label>
            </div>

            {!user ? (
              <p className="opacity-70">
                <Link href="/login" className="underline">
                  Sign in
                </Link>{" "}
                to keep these settings on every device.
              </p>
            ) : null}
          </div>
        ) : null}

        <header className="mt-14 text-center">
          <p className="opacity-70">Chapter {chapter.number}</p>
          <h1 className="mt-2 text-4xl font-semibold leading-tight sm:text-5xl">{chapter.title}</h1>
          <hr className="mx-auto mt-6 w-16 border-current opacity-40" />
        </header>

        <ChapterExtras
          content={chapter.content}
          previousHref={previous ? `/stories/${story.slug}/chapters/${previous.number}` : null}
          nextHref={next ? `/stories/${story.slug}/chapters/${next.number}` : null}
        />

        {chapter.videoEmbedUrl ? (
          <div className="mt-6 aspect-video overflow-hidden rounded-xl">
            <iframe
              src={chapter.videoEmbedUrl}
              title={`Video for ${chapter.title}`}
              loading="lazy"
              allowFullScreen
              referrerPolicy="strict-origin-when-cross-origin"
              className="h-full w-full"
            />
          </div>
        ) : null}

        <article
          className="mt-8"
          style={{
            fontSize: `${prefs.fontSize}px`,
            lineHeight: prefs.lineHeight,
            fontFamily: FONTS[prefs.fontFamily],
            textAlign: prefs.textAlign,
          }}
        >
          {paragraphs.map((paragraph, index) => (
            <div key={index} className="mb-5">
              <p className="whitespace-pre-line">
              {paragraph}</p>
              <ParagraphThread storyId={chapter.storyId} chapterId={chapter.id} index={index} />
            </div>
          ))}
        </article>

        <AdSlot placement="BETWEEN_CHAPTERS" />

        <nav className="mt-12 flex items-center justify-between gap-4 text-sm">
          {previous ? (
            <Link
              href={`/stories/${story.slug}/chapters/${previous.number}`}
              className="rounded-lg border border-current px-4 py-2"
            >
              Previous: {previous.title}
            </Link>
          ) : (
            <span />
          )}
          {next ? (
            <Link
              href={`/stories/${story.slug}/chapters/${next.number}`}
              className="rounded-md border-2 border-current px-6 py-3 text-base font-semibold"
            >
              Next chapter: {next.title}
            </Link>
          ) : (
            <Link
              href={`/stories/${story.slug}`}
              className="rounded-lg border border-current px-4 py-2"
            >
              Back to the story
            </Link>
          )}
        </nav>

        <div className="mt-16 rounded-xl bg-white p-6 text-stone-900">
          <Comments storyId={chapter.storyId} chapterId={chapter.id} />
        </div>
      </div>
    </div>
  );
}

// Location: frontend/src/components/ChapterReader.tsx
// End of file: ChapterReader.tsx
