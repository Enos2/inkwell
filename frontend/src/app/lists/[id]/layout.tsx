// Project: Inkwell
// Location: frontend/src/app/lists/[id]/layout.tsx
// Purpose: The tab title and share preview for one reading list.

import type { Metadata } from "next";
import { preview, readPublic } from "@/lib/shareData";

export async function generateMetadata({ params }: { params: Promise<{ id: string }> }): Promise<Metadata> {
  const { id } = await params;
  const list = await readPublic<{ title: string; owner: string }>(`/lists/${encodeURIComponent(id)}`);
  return list ? preview(list.title, `A reading list by ${list.owner} on Inkwell.`) : { title: "Inkwell" };
}

export default function Layout({ children }: { children: React.ReactNode }) {
  return children;
}
