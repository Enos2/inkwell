// Project: Inkwell
// Location: frontend/src/components/NewMessage.tsx
// Purpose: Start a conversation with a person (from the Message button on their
// page). The first message is sent here, and then the person is taken to the chat.
// If a conversation with them already exists, the message is added to it. The
// person is found from the web address (/messages/with/the-username).

"use client";

import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { useState } from "react";
import { FormMessage, primaryButton } from "@/components/AuthCard";
import { useAuth } from "@/components/AuthProvider";
import { api, errorMessage } from "@/lib/api";
import type { Profile } from "@/lib/types";
import { useFetch } from "@/lib/useFetch";

export function NewMessage() {
  const { username } = useParams<{ username: string }>();
  const { user, ready } = useAuth();
  const router = useRouter();
  const [body, setBody] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const person = useFetch<{ profile: Profile }>(`/users/${username}`);

  if (!ready) return <p className="p-8 text-stone-500">Loading...</p>;

  if (!user) {
    return (
      <div className="mx-auto max-w-lg px-4 py-16 text-center">
        <h1 className="text-2xl font-bold">New message</h1>
        <p className="mt-3 text-stone-600">Sign in to send a message.</p>
        <Link
          href="/login"
          className="mt-6 inline-block rounded-lg bg-stone-900 px-5 py-2.5 text-white hover:bg-stone-700"
        >
          Sign in
        </Link>
      </div>
    );
  }

  if (person.loading) return <p className="p-8 text-stone-500">Loading...</p>;
  if (person.error || !person.data) {
    return (
      <div className="mx-auto max-w-lg px-4 py-16 text-center">
        <p className="text-red-700">{person.error ?? "Person not found."}</p>
        <Link href="/messages" className="mt-4 inline-block underline">
          Back to messages
        </Link>
      </div>
    );
  }

  const profile = person.data.profile;

  async function handleSubmit(event: React.FormEvent) {
    event.preventDefault();
    if (!body.trim()) return;
    setError(null);
    setBusy(true);
    try {
      const reply = await api<{ conversationId: string }>("/messages/send", {
        method: "POST",
        body: { username: profile.username, body: body.trim() },
      });
      router.push(`/messages/${reply.conversationId}`);
    } catch (problem) {
      setError(errorMessage(problem));
      setBusy(false);
    }
  }

  if (profile.isMe) {
    return (
      <div className="mx-auto max-w-lg px-4 py-16 text-center">
        <p className="text-stone-600">You cannot send a message to yourself.</p>
        <Link href="/messages" className="mt-4 inline-block underline">
          Back to messages
        </Link>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-lg px-4 py-10">
      <Link href="/messages" className="text-sm text-stone-500 underline">
        &larr; Messages
      </Link>
      <h1 className="mb-6 mt-3 text-2xl font-bold">
        Message {profile.displayName}
      </h1>
      <form onSubmit={handleSubmit} className="space-y-4">
        {error ? <FormMessage kind="error">{error}</FormMessage> : null}
        <textarea
          required
          autoFocus
          rows={5}
          maxLength={2000}
          value={body}
          onChange={(event) => setBody(event.target.value)}
          placeholder={`Write your message to ${profile.displayName}...`}
          className="w-full rounded-lg border border-stone-300 px-3 py-2 outline-none focus:border-stone-900"
        />
        <button type="submit" disabled={busy} className={`${primaryButton} max-w-xs`}>
          {busy ? "Sending..." : "Send message"}
        </button>
      </form>
    </div>
  );
}

// Location: frontend/src/components/NewMessage.tsx
// End of file: NewMessage.tsx
