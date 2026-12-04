// Project: Inkwell
// Location: frontend/src/components/VerifyEmail.tsx
// Purpose: Confirms an email address. The one-time code comes from the link in
// the verification email (?token=...). It is sent to the backend once the page
// opens, and the result is shown.

"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useEffect, useState } from "react";
import { AuthCard, FormMessage } from "@/components/AuthCard";
import { useAuth } from "@/components/AuthProvider";
import { api, errorMessage } from "@/lib/api";

type Outcome = { kind: "success" | "error"; text: string } | null;

export function VerifyEmail() {
  const token = useSearchParams().get("token");
  const { refresh } = useAuth();
  const [outcome, setOutcome] = useState<Outcome>(null);

  useEffect(() => {
    if (!token) return;

    let cancelled = false;
    api<{ message: string }>("/account/verify-email", {
      method: "POST",
      body: { token },
    })
      .then(async (reply) => {
        if (cancelled) return;
        setOutcome({ kind: "success", text: reply.message });
        await refresh();
      })
      .catch((problem: unknown) => {
        if (!cancelled) {
          setOutcome({ kind: "error", text: errorMessage(problem) });
        }
      });

    return () => {
      cancelled = true;
    };
  }, [token, refresh]);

  const shown: Outcome = !token
    ? {
        kind: "error",
        text: "This link is missing its code. Please open the link from your email again.",
      }
    : outcome;

  return (
    <AuthCard title="Verify your email">
      {shown ? (
        <FormMessage kind={shown.kind}>{shown.text}</FormMessage>
      ) : (
        <p className="text-stone-600">Checking your link...</p>
      )}
      <p className="mt-6 text-center text-sm">
        <Link href="/" className="underline">
          Go to the home page
        </Link>
      </p>
    </AuthCard>
  );
}

// Location: frontend/src/components/VerifyEmail.tsx
// End of file: VerifyEmail.tsx
