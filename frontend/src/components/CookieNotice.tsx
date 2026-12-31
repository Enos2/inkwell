// Project: Inkwell
// Location: frontend/src/components/CookieNotice.tsx
// Purpose: Tells visitors about cookies once, and remembers that they saw it. It
// sits at the bottom, and higher on chapter pages so that it never covers the
// Read aloud button.

"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState, useSyncExternalStore } from "react";

const KEY = "inkwell-cookie-notice";
const never = () => () => {};

function alreadySeen() {
  try {
    return localStorage.getItem(KEY) === "seen";
  } catch {
    return false;
  }
}

export function CookieNotice() {
  const seen = useSyncExternalStore(never, alreadySeen, () => true);
  const [closed, setClosed] = useState(false);
  const onChapter = usePathname().includes("/chapters/");
  if (seen || closed) return null;

  function close() {
    try {
      localStorage.setItem(KEY, "seen");
    } catch {
      // Storage is blocked: hide it for this visit only.
    }
    setClosed(true);
  }

  return (
    <div role="region" aria-label="Cookie notice" className={`fixed inset-x-3 ${onChapter ? "bottom-20" : "bottom-3"} z-40 mx-auto flex max-w-2xl flex-wrap items-center justify-between gap-3 rounded-xl border border-stone-200 bg-white p-4 text-sm text-stone-900 shadow-lg`}>
      <p>
        Inkwell uses cookies and browser storage to keep you signed in and to
        show ads. <Link href="/privacy" className="underline">Read more</Link>
      </p>
      <button type="button" onClick={close} className="rounded-lg bg-stone-900 px-4 py-2 text-white">
        Got it
      </button>
    </div>
  );
}

// Location: frontend/src/components/CookieNotice.tsx
// End of file: CookieNotice.tsx
