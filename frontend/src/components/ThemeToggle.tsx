// Project: Inkwell
// Location: frontend/src/components/ThemeToggle.tsx
// Purpose: Switches the site between light and dark, and remembers the choice on
// this device.

"use client";

import { useSyncExternalStore } from "react";

const CHANGED = "inkwell-theme";

function subscribe(onChange: () => void) {
  window.addEventListener(CHANGED, onChange);
  return () => window.removeEventListener(CHANGED, onChange);
}

const isDark = () => document.documentElement.dataset.theme === "dark";

export function ThemeToggle() {
  const dark = useSyncExternalStore(subscribe, isDark, () => false);

  function toggle() {
    const next = dark ? "light" : "dark";
    document.documentElement.dataset.theme = next;
    try {
      localStorage.setItem("theme", next);
    } catch {
      // Storage can be blocked; the switch still works until the page reloads.
    }
    window.dispatchEvent(new Event(CHANGED));
  }

  return (
    <button type="button" onClick={toggle} className="block w-full rounded px-3 py-2 text-left hover:bg-stone-100">
      {dark ? "Light mode" : "Dark mode"}
    </button>
  );
}

// Location: frontend/src/components/ThemeToggle.tsx
// End of file: ThemeToggle.tsx
