// Project: Inkwell
// Location: frontend/src/components/ReportButton.tsx
// Purpose: A small "Report" button that opens a short form where a signed-in
// reader chooses what is wrong (spam, harassment, and so on) and can add details.
// The report goes to the admin queue. It is used for stories, comments and
// people. Visitors who are not signed in do not see it.

"use client";

import { useState } from "react";
import { FormMessage } from "@/components/AuthCard";
import { useAuth } from "@/components/AuthProvider";
import { api, errorMessage } from "@/lib/api";

const CATEGORIES = [
  ["SPAM", "Spam"],
  ["HARASSMENT", "Harassment or bullying"],
  ["HATE", "Hate speech"],
  ["SEXUAL_CONTENT", "Sexual content"],
  ["VIOLENCE", "Violence"],
  ["COPYRIGHT", "Copyright"],
  ["SCAM", "Scam"],
  ["OTHER", "Something else"],
] as const;

export function ReportButton({
  targetType,
  targetId,
  label = "Report",
}: {
  targetType: "STORY" | "CHAPTER" | "COMMENT" | "USER";
  targetId: string;
  label?: string;
}) {
  const { user, ready } = useAuth();
  const [open, setOpen] = useState(false);
  const [category, setCategory] = useState<string>("SPAM");
  const [details, setDetails] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [done, setDone] = useState<string | null>(null);

  if (!ready || !user) return null;

  async function handleSubmit(event: React.FormEvent) {
    event.preventDefault();
    setError(null);

    if (category === "OTHER" && details.trim().length < 10) {
      setError("Please describe the problem (at least 10 characters).");
      return;
    }

    setBusy(true);
    try {
      const reply = await api<{ message: string }>("/reports", {
        method: "POST",
        body: {
          targetType,
          targetId,
          category,
          details: details.trim() || undefined,
        },
      });
      setDone(reply.message);
      setDetails("");
    } catch (problem) {
      setError(errorMessage(problem));
    } finally {
      setBusy(false);
    }
  }

  return (
    <span className="relative inline-block">
      <button
        type="button"
        onClick={() => setOpen((current) => !current)}
        aria-expanded={open}
        className="hover:underline"
      >
        {label}
      </button>

      {open ? (
        <div className="absolute left-0 z-20 mt-2 w-72 rounded-xl border border-stone-200 bg-white p-4 text-sm text-stone-900 shadow-lg">
          {done ? (
            <div className="space-y-3">
              <FormMessage kind="success">{done}</FormMessage>
              <button
                type="button"
                onClick={() => {
                  setOpen(false);
                  setDone(null);
                }}
                className="rounded-lg border border-stone-300 px-3 py-1.5 hover:bg-stone-100"
              >
                Close
              </button>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-3">
              <p className="font-semibold">What is wrong?</p>
              {error ? <FormMessage kind="error">{error}</FormMessage> : null}
              <select
                value={category}
                onChange={(event) => setCategory(event.target.value)}
                className="w-full rounded-lg border border-stone-300 px-2 py-1.5"
              >
                {CATEGORIES.map(([value, name]) => (
                  <option key={value} value={value}>
                    {name}
                  </option>
                ))}
              </select>
              <textarea
                rows={3}
                maxLength={1000}
                value={details}
                onChange={(event) => setDetails(event.target.value)}
                placeholder="Details (optional, required for Something else)"
                className="w-full rounded-lg border border-stone-300 px-2 py-1.5"
              />
              <div className="flex gap-2">
                <button
                  type="submit"
                  disabled={busy}
                  className="rounded-lg bg-stone-900 px-3 py-1.5 text-white hover:bg-stone-700 disabled:opacity-60"
                >
                  {busy ? "Sending..." : "Send report"}
                </button>
                <button
                  type="button"
                  onClick={() => setOpen(false)}
                  className="rounded-lg border border-stone-300 px-3 py-1.5 hover:bg-stone-100"
                >
                  Cancel
                </button>
              </div>
            </form>
          )}
        </div>
      ) : null}
    </span>
  );
}

// Location: frontend/src/components/ReportButton.tsx
// End of file: ReportButton.tsx
