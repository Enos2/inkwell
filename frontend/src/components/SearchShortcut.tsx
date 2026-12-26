// Project: Inkwell
// Location: frontend/src/components/SearchShortcut.tsx
// Purpose: Pressing "/" anywhere opens the search page.

"use client";

import { useRouter } from "next/navigation";
import { useEffect } from "react";

export function SearchShortcut() {
  const router = useRouter();

  useEffect(() => {
    function onKey(event: KeyboardEvent) {
      if (event.key !== "/" || event.ctrlKey || event.metaKey || event.altKey) return;
      // Leave the key alone while someone is typing.
      const target = event.target as HTMLElement;
      if (target.closest("input, textarea, select, [contenteditable]")) return;
      event.preventDefault();
      router.push("/search");
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [router]);

  return null;
}

// Location: frontend/src/components/SearchShortcut.tsx
// End of file: SearchShortcut.tsx
