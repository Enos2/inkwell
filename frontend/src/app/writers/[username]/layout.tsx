// Project: Inkwell
// Location: frontend/src/app/writers/[username]/layout.tsx
// Purpose: The tab title and share preview for one writer.

import type { Metadata } from "next";
import { preview, readPublic } from "@/lib/shareData";

export async function generateMetadata({ params }: { params: Promise<{ username: string }> }): Promise<Metadata> {
  const { username } = await params;
  const reply = await readPublic<{ profile: { displayName: string; bio: string | null } }>(`/users/${encodeURIComponent(username)}`);
  return reply ? preview(reply.profile.displayName, reply.profile.bio) : { title: "Inkwell" };
}

export default function Layout({ children }: { children: React.ReactNode }) {
  return children;
}
