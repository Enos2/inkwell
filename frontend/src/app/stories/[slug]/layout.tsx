// Project: Inkwell
// Location: frontend/src/app/stories/[slug]/layout.tsx
// Purpose: Gives each story its own tab title, description and picture, so that
// shared links and search results show the story rather than just "Inkwell".

import type { Metadata } from "next";

const API_URL = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:4000/api";

type Story = { title: string; synopsis: string | null; coverUrl: string | null };

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  try {
    const reply = await fetch(`${API_URL}/stories/${encodeURIComponent(slug)}`, {
      signal: AbortSignal.timeout(3000),
    });
    if (!reply.ok) return { title: "Story | Inkwell" };
    const { story } = (await reply.json()) as { story: Story };
    const description = story.synopsis?.slice(0, 160) ?? "A story on Inkwell.";
    return {
      title: `${story.title} | Inkwell`,
      description,
      openGraph: {
        title: story.title,
        description,
        images: story.coverUrl ? [story.coverUrl] : undefined,
      },
    };
  } catch {
    return { title: "Story | Inkwell" };
  }
}

export default function StoryLayout({ children }: { children: React.ReactNode }) {
  return children;
}
