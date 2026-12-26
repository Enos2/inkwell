// Project: Inkwell
// Location: frontend/src/app/series/[slug]/layout.tsx
// Purpose: The tab title and share preview for one series.

import type { Metadata } from "next";
import { preview, readPublic } from "@/lib/shareData";

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const reply = await readPublic<{ series: { title: string; description: string | null } }>(`/series/${encodeURIComponent(slug)}`);
  return reply ? preview(reply.series.title, reply.series.description) : { title: "Inkwell" };
}

export default function Layout({ children }: { children: React.ReactNode }) {
  return children;
}
