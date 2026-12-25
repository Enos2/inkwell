// Project: Inkwell
// Location: frontend/src/components/ShareButton.tsx
// Purpose: Shares the current page using the device's share sheet, or copies its
// address when there is no share sheet.

"use client";

import { useState } from "react";

export function ShareButton({ title }: { title: string }) {
  const [message, setMessage] = useState("");

  async function share() {
    const url = window.location.href;
    try {
      if (navigator.share) {
        await navigator.share({ title, url });
      } else {
        await navigator.clipboard.writeText(url);
        setMessage("Link copied");
      }
    } catch (error) {
      // Closing the share sheet is not a failure.
      if (error instanceof Error && error.name === "AbortError") return;
      setMessage("Copy the address from your browser to share it");
    }
  }

  return (
    <div className="my-4 flex items-center gap-3 text-sm">
      <button type="button" onClick={share} className="rounded-lg border border-stone-300 px-3 py-1.5 hover:bg-stone-100">
        Share
      </button>
      <span role="status" className="text-stone-500">{message}</span>
    </div>
  );
}

// Location: frontend/src/components/ShareButton.tsx
// End of file: ShareButton.tsx
