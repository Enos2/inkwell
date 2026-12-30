// Project: Inkwell
// Location: frontend/src/components/ProfileView.tsx
// Purpose: A person's public page: name, bio, country, when they joined, their
// social links, how many followers and stories they have, a Follow button, and
// their published stories. The person is found from the web address
// (/writers/the-username).

"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import { useState } from "react";
import { FormMessage } from "@/components/AuthCard";
import { useAuth } from "@/components/AuthProvider";
import { ProfileExtras } from "@/components/ProfileExtras";
import { StoryCard } from "@/components/StoryCard";
import { SupportPanel } from "@/components/SupportPanel";
import { ReportButton } from "@/components/ReportButton";
import { api, errorMessage } from "@/lib/api";
import { useFetch } from "@/lib/useFetch";
import type { Profile, StoryCardData } from "@/lib/types";

type StoriesReply = { stories: StoryCardData[]; hasMore: boolean };

const PLATFORM_NAMES: Record<string, string> = {
  instagram: "Instagram",
  x: "X",
  youtube: "YouTube",
  tiktok: "TikTok",
  facebook: "Facebook",
  threads: "Threads",
  github: "GitHub",
  linkedin: "LinkedIn",
  website: "Website",
};

export function ProfileView() {
  const { username } = useParams<{ username: string }>();
  const { user, ready } = useAuth();
  const [page, setPage] = useState(1);
  const [following, setFollowing] = useState<boolean | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const reply = useFetch<{ profile: Profile }>(`/users/${username}`);
  const stories = useFetch<StoriesReply>(
    `/stories?author=${encodeURIComponent(username)}&limit=12&page=${page}`,
    { keepPrevious: true }
  );

  if (reply.loading) {
    return <p className="p-8 text-stone-500">Loading...</p>;
  }
  if (reply.error || !reply.data) {
    return (
      <div className="mx-auto max-w-2xl px-4 py-16 text-center">
        <p className="text-red-700">{reply.error ?? "Person not found."}</p>
        <Link href="/stories" className="mt-4 inline-block underline">
          Back to stories
        </Link>
      </div>
    );
  }

  const profile = reply.data.profile;
  const isFollowing = following ?? profile.followedByMe;
  const followerDelta = (isFollowing ? 1 : 0) - (profile.followedByMe ? 1 : 0);

  async function toggleFollow() {
    setError(null);
    setBusy(true);
    try {
      const result = await api<{ following: boolean }>(`/follows/${profile.id}`, {
        method: isFollowing ? "DELETE" : "PUT",
      });
      setFollowing(result.following);
    } catch (problem) {
      setError(errorMessage(problem));
    } finally {
      setBusy(false);
    }
  }

  const safeLinks = profile.socialLinks.filter((link) =>
    link.url.startsWith("https://")
  );

  return (
    <div className="mx-auto max-w-5xl px-4 py-10">
      <div className="flex flex-col gap-6 border-b border-stone-300 pb-8 sm:flex-row sm:items-start">
        {profile.avatarUrl ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={profile.avatarUrl}
            alt=""
            className="h-28 w-28 shrink-0 rounded-full object-cover"
          />
        ) : (
          <div className="flex h-28 w-28 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-stone-700 to-stone-900 text-5xl font-bold text-white/80">
            {profile.displayName.slice(0, 1).toUpperCase()}
          </div>
        )}

        <div className="flex-1">
          <h1 className="font-serif text-4xl font-semibold sm:text-5xl">{profile.displayName}</h1>
          <p className="text-stone-500">
            @{profile.username}
            {profile.country ? ` \u00b7 ${profile.country}` : ""}
            {profile.isWriter ? " \u00b7 Writer" : ""}
          </p>

          <p className="mt-3 text-sm text-stone-600">
            <strong>{profile.followerCount + followerDelta}</strong>{" "}
            {profile.followerCount + followerDelta === 1 ? "follower" : "followers"}{" "}
            &middot; <strong>{profile.followingCount}</strong> following &middot;{" "}
            <strong>{profile.storyCount}</strong>{" "}
            {profile.storyCount === 1 ? "story" : "stories"}
          </p>

          {profile.bio ? (
            <p className="mt-4 max-w-2xl whitespace-pre-line font-serif text-lg leading-relaxed text-stone-700">{profile.bio}</p>
          ) : null}

          {safeLinks.length > 0 ? (
            <ul className="mt-4 flex flex-wrap gap-3 text-sm">
              {safeLinks.map((link) => (
                <li key={link.platform}>
                  <a
                    href={link.url}
                    target="_blank"
                    rel="noopener noreferrer nofollow"
                    className="underline"
                  >
                    {PLATFORM_NAMES[link.platform] ?? link.platform}
                  </a>
                </li>
              ))}
            </ul>
          ) : null}

          <div className="mt-5 space-y-3">
            {error ? <FormMessage kind="error">{error}</FormMessage> : null}
            {profile.isMe ? (
              <p className="text-sm text-stone-500">This is your public page.</p>
            ) : !ready ? null : user ? (
              <button
                type="button"
                disabled={busy}
                onClick={toggleFollow}
                className={`rounded-md border px-6 py-2.5 font-semibold disabled:opacity-60 ${
                  isFollowing
                    ? "border-stone-300 hover:bg-stone-100"
                    : "border-stone-900 bg-stone-900 text-white hover:bg-stone-700"
                }`}
              >
                {isFollowing ? "Following" : "Follow"}
              </button>
            ) : (
              <Link
                href="/login"
                className="inline-block rounded-lg border border-stone-300 px-5 py-2 text-sm hover:bg-stone-100"
              >
                Sign in to follow
              </Link>
            )}
          </div>
        </div>
      </div>

      {!profile.isMe && user ? (
        <div className="mt-6 text-xs text-stone-500">
          <Link href={`/messages/with/${profile.username}`} className="mr-4 underline">
            Message {profile.displayName}
          </Link>
          <ReportButton targetType="USER" targetId={profile.id} label="Report this person" />
        </div>
      ) : null}

      {profile.isWriter && !profile.isMe ? <SupportPanel writer={profile} /> : null}

      <ProfileExtras username={profile.username} />

      <h2 className="mt-12 text-xl font-semibold">Stories</h2>
      <div className="mt-4">
        {stories.error ? (
          <p className="text-red-700">{stories.error}</p>
        ) : !stories.data ? (
          <p className="text-stone-500">Loading...</p>
        ) : stories.data.stories.length === 0 ? (
          <p className="text-stone-500">No published stories yet.</p>
        ) : (
          <div className="grid grid-cols-2 gap-x-5 gap-y-8 sm:grid-cols-3 lg:grid-cols-4">
            {stories.data.stories.map((story) => (
              <StoryCard key={story.id} story={story} />
            ))}
          </div>
        )}
      </div>

      {stories.data && (page > 1 || stories.data.hasMore) ? (
        <div className="mt-8 flex items-center justify-center gap-4 text-sm">
          <button
            type="button"
            disabled={page <= 1}
            onClick={() => setPage((current) => current - 1)}
            className="rounded-lg border border-stone-300 px-4 py-2 disabled:opacity-40"
          >
            Previous
          </button>
          <span className="text-stone-600">Page {page}</span>
          <button
            type="button"
            disabled={!stories.data.hasMore}
            onClick={() => setPage((current) => current + 1)}
            className="rounded-lg border border-stone-300 px-4 py-2 disabled:opacity-40"
          >
            Next
          </button>
        </div>
      ) : null}
    </div>
  );
}

// Location: frontend/src/components/ProfileView.tsx
// End of file: ProfileView.tsx
