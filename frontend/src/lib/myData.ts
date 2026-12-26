// Project: Inkwell
// Location: frontend/src/lib/myData.ts
// Purpose: Gathers a signed-in person's information into one object, using the
// addresses the website already has.

import { api } from "@/lib/api";

// The server caps how much one request may ask for. Reading progress is capped
// lower than the rest, and has no further pages.
const PAGE_SIZE = 50;
const PROGRESS_SIZE = 20;

async function everything(path: string) {
  const size = path === "/progress" ? PROGRESS_SIZE : PAGE_SIZE;
  const pages: Record<string, unknown>[] = [];
  for (let page = 1; page <= 40; page++) {
    const reply = await api<Record<string, unknown>>(`${path}?page=${page}&limit=${size}`);
    pages.push(reply);
    const total = typeof reply.total === "number" ? reply.total : 0;
    if (total <= page * size) break;
  }
  return pages;
}

export async function collectMyData(username: string) {
  const sources: Record<string, string> = {
    account: "/auth/me",
    stories: "/stories/mine",
    series: "/series/mine",
    library: "/library",
    recentReading: "/progress",
    following: `/follows/${encodeURIComponent(username)}/following`,
    followers: `/follows/${encodeURIComponent(username)}/followers`,
    coWriting: "/collaborations/mine",
    blocked: "/blocks",
    reports: "/reports/mine",
    streakAndBadges: "/engagement/me",
  };

  const data: Record<string, unknown> = { exportedAt: new Date().toISOString() };
  const missing: string[] = [];
  // One at a time, to stay well inside the server's request limit.
  for (const [name, path] of Object.entries(sources)) {
    try {
      data[name] = await everything(path);
    } catch {
      missing.push(name);
    }
  }
  return { data, missing };
}
