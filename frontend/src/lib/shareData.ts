// Project: Inkwell
// Location: frontend/src/lib/shareData.ts
// Purpose: Server-side reads used for share previews and the sitemap. They give
// back null, rather than failing the page, when the API cannot be reached.

const API_URL = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:4000/api";

export async function readPublic<T>(path: string): Promise<T | null> {
  try {
    const reply = await fetch(`${API_URL}${path}`, { signal: AbortSignal.timeout(3000) });
    return reply.ok ? ((await reply.json()) as T) : null;
  } catch {
    return null;
  }
}

export function preview(title: string, text: string | null | undefined) {
  const description = text?.slice(0, 160) || "On Inkwell, where stories find their readers.";
  return { title: `${title} | Inkwell`, description, openGraph: { title, description } };
}
