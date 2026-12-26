// Project: Inkwell
// Location: frontend/src/app/challenges/[slug]/layout.tsx
// Purpose: The tab title and share preview for one challenge.

import type { Metadata } from "next";
import { preview, readPublic } from "@/lib/shareData";

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const reply = await readPublic<{ challenge: { title: string; prompt: string | null } }>(`/challenges/${encodeURIComponent(slug)}`);
  return reply ? preview(reply.challenge.title, reply.challenge.prompt) : { title: "Inkwell" };
}

export default function Layout({ children }: { children: React.ReactNode }) {
  return children;
}
