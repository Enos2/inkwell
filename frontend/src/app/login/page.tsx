// Project: Inkwell
// Location: frontend/src/app/login/page.tsx
// Purpose: The sign in page. Checks the email and password with the backend,
// then takes the person to the home page.

"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import {
  AuthCard,
  Field,
  FormMessage,
  primaryButton,
} from "@/components/AuthCard";
import { useAuth } from "@/components/AuthProvider";
import { errorMessage } from "@/lib/api";

export default function LoginPage() {
  const { login } = useAuth();
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  async function handleSubmit(event: React.FormEvent) {
    event.preventDefault();
    setError(null);
    setBusy(true);
    try {
      await login(email, password);
      router.push("/");
    } catch (problem) {
      setError(errorMessage(problem));
      setBusy(false);
    }
  }

  return (
    <AuthCard title="Sign in" subtitle="Welcome back to Inkwell.">
      <form onSubmit={handleSubmit} className="space-y-4">
        {error ? <FormMessage kind="error">{error}</FormMessage> : null}
        <Field
          label="Email"
          type="email"
          autoComplete="email"
          required
          value={email}
          onChange={(event) => setEmail(event.target.value)}
        />
        <Field
          label="Password"
          type="password"
          autoComplete="current-password"
          required
          value={password}
          onChange={(event) => setPassword(event.target.value)}
        />
        <button type="submit" disabled={busy} className={primaryButton}>
          {busy ? "Signing in..." : "Sign in"}
        </button>
      </form>

      <div className="mt-6 flex justify-between text-sm text-stone-600">
        <Link href="/forgot-password" className="underline">
          Forgot your password?
        </Link>
        <Link href="/register" className="underline">
          Create an account
        </Link>
      </div>
    </AuthCard>
  );
}

// Location: frontend/src/app/login/page.tsx
// End of file: page.tsx
