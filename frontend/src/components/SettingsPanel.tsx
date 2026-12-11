// Project: Inkwell
// Location: frontend/src/components/SettingsPanel.tsx
// Purpose: The Settings page for a signed-in person, in four parts: Profile (name,
// bio, country and avatar), Social links (Instagram, YouTube and so on), Account
// (email verification, change password, log out of every other device) and
// Delete account (needs the password). Every save shows a clear success or error
// message from the backend.

"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import {
  Field,
  FormMessage,
  primaryButton,
} from "@/components/AuthCard";
import { useAuth } from "@/components/AuthProvider";
import { ImageUploader } from "@/components/ImageUploader";
import { api, errorMessage } from "@/lib/api";
import { useFetch } from "@/lib/useFetch";
import type { Profile, User } from "@/lib/types";

const PLATFORMS = [
  ["instagram", "Instagram"],
  ["x", "X (Twitter)"],
  ["youtube", "YouTube"],
  ["tiktok", "TikTok"],
  ["facebook", "Facebook"],
  ["threads", "Threads"],
  ["github", "GitHub"],
  ["linkedin", "LinkedIn"],
  ["website", "Website"],
] as const;

// Shared by every form: runs a save, remembers whether it is busy, and keeps the
// success or error message to show.
function useSubmit() {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [done, setDone] = useState<string | null>(null);

  async function run(work: () => Promise<string>) {
    setError(null);
    setDone(null);
    setBusy(true);
    try {
      setDone(await work());
    } catch (problem) {
      setError(errorMessage(problem));
    } finally {
      setBusy(false);
    }
  }

  return { busy, error, done, run };
}

function Feedback({ error, done }: { error: string | null; done: string | null }) {
  if (error) return <FormMessage kind="error">{error}</FormMessage>;
  if (done) return <FormMessage kind="success">{done}</FormMessage>;
  return null;
}

function Section({
  title,
  intro,
  children,
}: {
  title: string;
  intro?: string;
  children: React.ReactNode;
}) {
  return (
    <section className="mt-8 rounded-xl border border-stone-200 bg-white p-6">
      <h2 className="text-xl font-semibold">{title}</h2>
      {intro ? <p className="mt-1 text-sm text-stone-600">{intro}</p> : null}
      <div className="mt-4">{children}</div>
    </section>
  );
}

function ProfileForm({ user }: { user: User }) {
  const { refresh } = useAuth();
  const [displayName, setDisplayName] = useState(user.displayName);
  const [bio, setBio] = useState(user.bio ?? "");
  const [country, setCountry] = useState(user.country ?? "");
  const [avatarUrl, setAvatarUrl] = useState(user.avatarUrl ?? "");
  const submit = useSubmit();

  function handleSubmit(event: React.FormEvent) {
    event.preventDefault();
    void submit.run(async () => {
      await api("/users/me", {
        method: "PATCH",
        body: {
          displayName: displayName.trim(),
          bio: bio.trim() || null,
          avatarUrl: avatarUrl.trim() || null,
          country: country.trim().toUpperCase() || null,
        },
      });
      await refresh();
      return "Profile saved.";
    });
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <Feedback error={submit.error} done={submit.done} />

      <div className="flex items-center gap-4">
        {avatarUrl ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={avatarUrl} alt="" className="h-20 w-20 rounded-full object-cover" />
        ) : (
          <div className="flex h-20 w-20 items-center justify-center rounded-full bg-gradient-to-br from-stone-700 to-stone-900 text-3xl font-bold text-white/80">
            {displayName.slice(0, 1).toUpperCase() || "?"}
          </div>
        )}
        <ImageUploader
          purpose="AVATAR"
          label="Upload a new avatar"
          onUploaded={setAvatarUrl}
        />
      </div>

      <Field
        label="Avatar picture link (starts with https://, optional)"
        type="url"
        value={avatarUrl}
        onChange={(event) => setAvatarUrl(event.target.value)}
      />
      <Field
        label="Display name"
        required
        maxLength={50}
        value={displayName}
        onChange={(event) => setDisplayName(event.target.value)}
      />
      <label className="block">
        <span className="text-sm font-medium text-stone-700">Bio</span>
        <textarea
          rows={4}
          maxLength={500}
          value={bio}
          onChange={(event) => setBio(event.target.value)}
          className="mt-1 w-full rounded-lg border border-stone-300 px-3 py-2 outline-none focus:border-stone-900"
        />
      </label>
      <Field
        label="Country (2-letter code, for example KE)"
        maxLength={2}
        value={country}
        onChange={(event) => setCountry(event.target.value)}
      />

      <button type="submit" disabled={submit.busy} className={`${primaryButton} max-w-xs`}>
        {submit.busy ? "Saving..." : "Save profile"}
      </button>
      <p className="text-sm text-stone-500">
        <Link href={`/writers/${user.username}`} className="underline">
          See your public page
        </Link>
      </p>
    </form>
  );
}

function SocialLinksForm({ initial }: { initial: Profile["socialLinks"] }) {
  const [values, setValues] = useState<Record<string, string>>(() =>
    Object.fromEntries(initial.map((link) => [link.platform, link.url]))
  );
  const submit = useSubmit();

  function handleSubmit(event: React.FormEvent) {
    event.preventDefault();
    void submit.run(async () => {
      const links = PLATFORMS.flatMap(([platform]) => {
        const url = (values[platform] ?? "").trim();
        return url ? [{ platform, url }] : [];
      });
      await api("/users/me/social-links", { method: "PUT", body: { links } });
      return "Links saved.";
    });
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-3">
      <Feedback error={submit.error} done={submit.done} />
      {PLATFORMS.map(([platform, name]) => (
        <Field
          key={platform}
          label={name}
          type="url"
          placeholder="https://..."
          value={values[platform] ?? ""}
          onChange={(event) =>
            setValues((current) => ({ ...current, [platform]: event.target.value }))
          }
        />
      ))}
      <button type="submit" disabled={submit.busy} className={`${primaryButton} max-w-xs`}>
        {submit.busy ? "Saving..." : "Save links"}
      </button>
    </form>
  );
}

function VerifyEmailBox({ user }: { user: User }) {
  const submit = useSubmit();

  return (
    <div className="space-y-3">
      <p className="text-sm">
        <span className="text-stone-600">Email:</span> {user.email}{" "}
        {user.emailVerifiedAt ? (
          <span className="ml-2 rounded bg-emerald-100 px-2 py-0.5 text-xs text-emerald-800">
            Verified
          </span>
        ) : (
          <span className="ml-2 rounded bg-amber-100 px-2 py-0.5 text-xs text-amber-800">
            Not verified
          </span>
        )}
      </p>
      {!user.emailVerifiedAt ? (
        <>
          <Feedback error={submit.error} done={submit.done} />
          <button
            type="button"
            disabled={submit.busy}
            onClick={() =>
              void submit.run(async () => {
                await api("/account/resend-verification", { method: "POST" });
                return "A verification link was sent to your email.";
              })
            }
            className="rounded-lg border border-stone-300 px-4 py-2 text-sm hover:bg-stone-100 disabled:opacity-60"
          >
            {submit.busy ? "Sending..." : "Send me a verification email"}
          </button>
        </>
      ) : null}
    </div>
  );
}

function PasswordForm() {
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const submit = useSubmit();

  function handleSubmit(event: React.FormEvent) {
    event.preventDefault();
    void submit.run(async () => {
      await api("/account/change-password", {
        method: "POST",
        body: { currentPassword, newPassword },
      });
      setCurrentPassword("");
      setNewPassword("");
      return "Password changed. Your other devices were signed out.";
    });
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-3">
      <h3 className="font-medium">Change password</h3>
      <Feedback error={submit.error} done={submit.done} />
      <Field
        label="Current password"
        type="password"
        autoComplete="current-password"
        required
        value={currentPassword}
        onChange={(event) => setCurrentPassword(event.target.value)}
      />
      <Field
        label="New password (at least 8 characters)"
        type="password"
        autoComplete="new-password"
        required
        minLength={8}
        value={newPassword}
        onChange={(event) => setNewPassword(event.target.value)}
      />
      <button type="submit" disabled={submit.busy} className={`${primaryButton} max-w-xs`}>
        {submit.busy ? "Saving..." : "Change password"}
      </button>
    </form>
  );
}

function LogoutEverywhere() {
  const submit = useSubmit();

  return (
    <div className="space-y-3">
      <h3 className="font-medium">Sign out everywhere else</h3>
      <p className="text-sm text-stone-600">
        Use this if you lost a phone or used a shared computer. You stay signed in
        here.
      </p>
      <Feedback error={submit.error} done={submit.done} />
      <button
        type="button"
        disabled={submit.busy}
        onClick={() =>
          void submit.run(async () => {
            await api("/account/logout-everywhere", { method: "POST" });
            return "Done. Every other device was signed out.";
          })
        }
        className="rounded-lg border border-stone-300 px-4 py-2 text-sm hover:bg-stone-100 disabled:opacity-60"
      >
        {submit.busy ? "Working..." : "Sign out of all other devices"}
      </button>
    </div>
  );
}

function DeleteAccountForm() {
  const { refresh } = useAuth();
  const router = useRouter();
  const [password, setPassword] = useState("");
  const [sure, setSure] = useState(false);
  const submit = useSubmit();

  function handleSubmit(event: React.FormEvent) {
    event.preventDefault();
    if (!sure) return;
    void submit.run(async () => {
      await api("/account/delete", { method: "POST", body: { password } });
      await refresh();
      router.push("/");
      return "Your account was deleted.";
    });
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-3">
      <p className="text-sm text-stone-600">
        This removes your profile and your stories from Inkwell, and your comments
        will show as &ldquo;Deleted user&rdquo;. It cannot be undone.
      </p>
      <Feedback error={submit.error} done={submit.done} />
      <Field
        label="Your password"
        type="password"
        autoComplete="current-password"
        required
        value={password}
        onChange={(event) => setPassword(event.target.value)}
      />
      <label className="flex items-center gap-2 text-sm">
        <input
          type="checkbox"
          checked={sure}
          onChange={(event) => setSure(event.target.checked)}
        />
        I understand that this cannot be undone
      </label>
      <button
        type="submit"
        disabled={submit.busy || !sure}
        className="rounded-lg bg-red-700 px-4 py-2 text-sm text-white hover:bg-red-800 disabled:opacity-50"
      >
        {submit.busy ? "Deleting..." : "Delete my account"}
      </button>
    </form>
  );
}

export function SettingsPanel() {
  const { user, ready } = useAuth();
  const mine = useFetch<{ profile: Profile }>(user ? "/users/me" : null);

  if (!ready) return <p className="p-8 text-stone-500">Loading...</p>;

  if (!user) {
    return (
      <div className="mx-auto max-w-lg px-4 py-16 text-center">
        <h1 className="text-2xl font-bold">Settings</h1>
        <p className="mt-3 text-stone-600">Sign in to change your settings.</p>
        <Link
          href="/login"
          className="mt-6 inline-block rounded-lg bg-stone-900 px-5 py-2.5 text-white hover:bg-stone-700"
        >
          Sign in
        </Link>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-2xl px-4 py-10">
      <h1 className="text-3xl font-bold">Settings</h1>

      <Section title="Profile" intro="This is what other people see on your public page.">
        <ProfileForm key={user.id} user={user} />
      </Section>

      <Section title="Social links" intro="Each link must start with https:// and belong to that site.">
        {mine.error ? (
          <p className="text-red-700">{mine.error}</p>
        ) : !mine.data ? (
          <p className="text-stone-500">Loading...</p>
        ) : (
          <SocialLinksForm initial={mine.data.profile.socialLinks} />
        )}
      </Section>

      <Section title="Account">
        <div className="space-y-8">
          <VerifyEmailBox user={user} />
          <PasswordForm />
          <LogoutEverywhere />
        </div>
      </Section>

      <Section title="Delete account">
        <DeleteAccountForm />
      </Section>
    </div>
  );
}

// Location: frontend/src/components/SettingsPanel.tsx
// End of file: SettingsPanel.tsx
