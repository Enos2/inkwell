// Project: Inkwell
// Location: frontend/src/components/HideCommentButton.tsx
// Purpose: Lets a moderator with the "hide comments" ability hide a comment.

"use client";

import { useState } from "react";
import { useAuth } from "@/components/AuthProvider";
import { canUseSection } from "@/lib/adminTools";
import { api, errorMessage } from "@/lib/api";

export function HideCommentButton({ commentId, onHidden }: { commentId: string; onHidden: () => void }) {
  const { user, permissions } = useAuth();
  const [error, setError] = useState<string | null>(null);

  if (!user || !canUseSection(["HIDE_COMMENTS"], user.adminRank, permissions)) return null;

  async function hide() {
    if (!window.confirm("Hide this comment from everyone? This page cannot undo it.")) return;
    try {
      await api(`/comments/${commentId}/hide`, { method: "POST" });
      onHidden();
    } catch (problem) {
      setError(errorMessage(problem));
    }
  }

  return (
    <>
      <button type="button" onClick={hide} className="text-red-700 hover:underline">
        Hide
      </button>
      {error ? <span className="text-red-700">{error}</span> : null}
    </>
  );
}

// Location: frontend/src/components/HideCommentButton.tsx
// End of file: HideCommentButton.tsx
