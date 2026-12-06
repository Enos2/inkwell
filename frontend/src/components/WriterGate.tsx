// Project: Inkwell
// Location: frontend/src/components/WriterGate.tsx
// Purpose: Protects the writing pages. A person who is not signed in is asked to
// sign in. A signed-in person who is not yet an approved writer sees the
// "become a writer" card: they apply, and an admin approves them. Approved
// writers (and the Super Admin) see the page.

"use client";

import Link from "next/link";
import { useState } from "react";
import { FormMessage, primaryButton } from "@/components/AuthCard";
import { useAuth } from "@/components/AuthProvider";
import { api, errorMessage } from "@/lib/api";

function Notice({ children }: { children: React.ReactNode }) {
  return (
    <div className="mx-auto max-w-lg px-4 py-16 text-center">{children}</div>
  );
}

export function WriterGate({ children }: { children: React.ReactNode }) {
  const { user, ready, refresh } = useAuth();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  if (!ready) {
    return <p className="p-8 text-stone-500">Loading...</p>;
  }

  if (!user) {
    return (
      <Notice>
        <h1 className="text-2xl font-bold">Sign in to write</h1>
        <p className="mt-3 text-stone-600">
          You need an Inkwell account to write stories.
        </p>
        <div className="mt-6 flex justify-center gap-3">
          <Link
            href="/login"
            className="rounded-lg bg-stone-900 px-5 py-2.5 text-white hover:bg-stone-700"
          >
            Sign in
          </Link>
          <Link
            href="/register"
            className="rounded-lg border border-stone-300 px-5 py-2.5 hover:bg-stone-100"
          >
            Create account
          </Link>
        </div>
      </Notice>
    );
  }

  const canWrite =
    user.writerStatus === "APPROVED" || user.adminRank === "SUPER_ADMIN";
  if (canWrite) return <>{children}</>;

  async function apply() {
    setError(null);
    setBusy(true);
    try {
      await api("/writer/apply", { method: "POST" });
      await refresh();
    } catch (problem) {
      setError(errorMessage(problem));
    } finally {
      setBusy(false);
    }
  }

  if (user.writerStatus === "PENDING") {
    return (
      <Notice>
        <h1 className="text-2xl font-bold">Your application is on its way</h1>
        <p className="mt-3 text-stone-600">
          An admin will review your writer application soon. You will get a
          notification when it is approved.
        </p>
      </Notice>
    );
  }

  return (
    <Notice>
      <h1 className="text-2xl font-bold">Become a writer on Inkwell</h1>
      <p className="mt-3 text-stone-600">
        Writers publish stories in chapters, build a following and can receive
        tips, gifts and memberships. Apply now and an admin will approve you.
      </p>
      <div className="mt-6 space-y-3">
        {error ? <FormMessage kind="error">{error}</FormMessage> : null}
        <button
          type="button"
          onClick={apply}
          disabled={busy}
          className={`${primaryButton} max-w-xs`}
        >
          {busy ? "Sending..." : "Apply to become a writer"}
        </button>
      </div>
    </Notice>
  );
}

// Location: frontend/src/components/WriterGate.tsx
// End of file: WriterGate.tsx
