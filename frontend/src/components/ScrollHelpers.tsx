// Project: Inkwell
// Location: frontend/src/components/ScrollHelpers.tsx
// Purpose: A progress bar across the top of chapter pages, and a "Back to top"
// button on any page once you have scrolled well down.

"use client";

import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";

export function ScrollHelpers() {
  const isChapter = usePathname().includes("/chapters/");
  const [scroll, setScroll] = useState({ percent: 0, far: false });

  useEffect(() => {
    function measure() {
      const room = document.documentElement.scrollHeight - window.innerHeight;
      const percent = room > 0 ? Math.min(100, Math.round((window.scrollY / room) * 100)) : 0;
      setScroll({ percent, far: window.scrollY > window.innerHeight });
    }
    measure();
    window.addEventListener("scroll", measure, { passive: true });
    window.addEventListener("resize", measure);
    return () => {
      window.removeEventListener("scroll", measure);
      window.removeEventListener("resize", measure);
    };
  }, [isChapter]);

  return (
    <>
      {isChapter ? (
        <div
          role="progressbar"
          aria-label="Reading progress"
          aria-valuemin={0}
          aria-valuemax={100}
          aria-valuenow={scroll.percent}
          className="fixed left-0 top-0 z-30 h-1 bg-amber-700"
          style={{ width: `${scroll.percent}%` }}
        />
      ) : null}
      {scroll.far ? (
        <button
          type="button"
          onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
          className="fixed bottom-4 right-4 z-30 rounded-full border border-stone-300 bg-white px-4 py-2 text-sm text-stone-900 shadow-lg"
        >
          Back to top
        </button>
      ) : null}
    </>
  );
}

// Location: frontend/src/components/ScrollHelpers.tsx
// End of file: ScrollHelpers.tsx
