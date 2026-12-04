// Project: Inkwell
// Location: frontend/src/components/ResetPasswordForm.tsx
// Purpose: The form on the reset password page. The one-time code comes from the
// link in the email (?token=...). The person chooses a new password, and the
// backend checks the code.

"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useState } from "react";
import {
  AuthCard,
  Field,
  FormMessage,
  primaryButton,
} from "@/components/AuthCard";
import { api, errorMessage } from "@/lib/api";

export function ResetPasswordForm() {
  const token = useSearchParams().get("token") ?? "";
  const [password, setPassword] = useState("");
  const [message, setMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  async function handleSubmit(event: React.FormEvent) {
    event.preventDefault();
    setError(null);
    setBusy(true);
    try {
      const reply = await api<{ message: string }>("/account/reset-password", {
        method: "POST",
        body: { token, password },
      });
      setMessage(reply.message);
    } catch (problem) {
      setError(errorMessage(problem));
    } finally {
      setBusy(false);
    }
  }

  if (!token) {
    return (
      <AuthCard title="Choose a new password">
        <FormMessage kind="error">
          This link is missing its code. Please open the link from your email
          again, or ask for a new one.
        </FormMessage>
        <p className="mt-6 text-center text-sm">
          <Link href="/forgot-password" className="underline">
            Ask for a new link
          </Link>
        </p>
      </AuthCard>
    );
  }

  return (
    <AuthCard title="Choose a new password">
      {message ? (
        <div className="space-y-4">
          <FormMessage kind="success">{message}</FormMessage>
          <Link href="/login" className={`${primaryButton} block text-center`}>
            Sign in
          </Link>
        </div>
      ) : (
        <form onSubmit={handleSubmit} className="space-y-4">
          {error ? <FormMessage kind="error">{error}</FormMessage> : null}
          <Field
            label="New password (at least 8 characters)"
            type="password"
            autoComplete="new-password"
            required
            minLength={8}
            value={password}
            onChange={(event) => setPassword(event.target.value)}
          />
          <button type="submit" disabled={busy} className={primaryButton}>
            {busy ? "Saving..." : "Save new password"}
          </button>
        </form>
      )}
    </AuthCard>
  );
}

// Location: frontend/src/components/ResetPasswordForm.tsx
// End of file: ResetPasswordForm.tsx
