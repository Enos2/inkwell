// Project: Inkwell
// Location: frontend/src/app/forgot-password/page.tsx
// Purpose: The forgot password page. Asks the backend to email a reset link. The
// answer is always the same, whether or not the email is registered.

"use client";

import Link from "next/link";
import { useState } from "react";
import {
  AuthCard,
  Field,
  FormMessage,
  primaryButton,
} from "@/components/AuthCard";
import { api, errorMessage } from "@/lib/api";

export default function ForgotPasswordPage() {
  const [email, setEmail] = useState("");
  const [message, setMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  async function handleSubmit(event: React.FormEvent) {
    event.preventDefault();
    setError(null);
    setMessage(null);
    setBusy(true);
    try {
      const reply = await api<{ message: string }>("/account/forgot-password", {
        method: "POST",
        body: { email },
      });
      setMessage(reply.message);
    } catch (problem) {
      setError(errorMessage(problem));
    } finally {
      setBusy(false);
    }
  }

  return (
    <AuthCard
      title="Forgot your password?"
      subtitle="Enter your email and we will send you a link to choose a new one."
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        {error ? <FormMessage kind="error">{error}</FormMessage> : null}
        {message ? <FormMessage kind="success">{message}</FormMessage> : null}
        <Field
          label="Email"
          type="email"
          autoComplete="email"
          required
          value={email}
          onChange={(event) => setEmail(event.target.value)}
        />
        <button type="submit" disabled={busy} className={primaryButton}>
          {busy ? "Sending..." : "Send reset link"}
        </button>
      </form>

      <p className="mt-6 text-center text-sm text-stone-600">
        <Link href="/login" className="underline">
          Back to sign in
        </Link>
      </p>
    </AuthCard>
  );
}

// Location: frontend/src/app/forgot-password/page.tsx
// End of file: page.tsx
