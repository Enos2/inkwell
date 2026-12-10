// Project: Inkwell
// Location: frontend/src/lib/time.ts
// Purpose: Turns a saved time into friendly text like "5 min ago" or "2 d ago".

export function timeAgo(iso: string, now: number = Date.now()): string {
  const seconds = Math.max(0, Math.round((now - new Date(iso).getTime()) / 1000));
  if (seconds < 60) return "just now";

  const minutes = Math.floor(seconds / 60);
  if (minutes < 60) return `${minutes} min ago`;

  const hours = Math.floor(minutes / 60);
  if (hours < 24) return `${hours} h ago`;

  const days = Math.floor(hours / 24);
  if (days < 30) return `${days} d ago`;

  return new Date(iso).toLocaleDateString();
}

// Location: frontend/src/lib/time.ts
// End of file: time.ts
