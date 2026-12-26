// Project: Inkwell
// Location: frontend/src/components/OfflineNotice.tsx
// Purpose: Warns when the device has lost its internet connection.

"use client";

import { useSyncExternalStore } from "react";

function subscribe(onChange: () => void) {
  window.addEventListener("online", onChange);
  window.addEventListener("offline", onChange);
  return () => {
    window.removeEventListener("online", onChange);
    window.removeEventListener("offline", onChange);
  };
}

export function OfflineNotice() {
  const online = useSyncExternalStore(subscribe, () => navigator.onLine, () => true);
  if (online) return null;

  return (
    <p role="alert" className="fixed inset-x-0 top-0 z-50 bg-stone-900 px-4 py-2 text-center text-sm text-white">
      You are offline. Changes may not be saved until you reconnect.
    </p>
  );
}

// Location: frontend/src/components/OfflineNotice.tsx
// End of file: OfflineNotice.tsx
