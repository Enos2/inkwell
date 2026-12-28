// Project: Inkwell
// Location: backend/tests/chapterAccess.test.ts
// Purpose: Drafts stay private and members-only chapters stay locked.

import { beforeEach, describe, expect, it, vi } from "vitest";

const db = vi.hoisted(() => ({ membership: { count: vi.fn() } }));
vi.mock("../config/prisma", () => ({ prisma: db }));
vi.mock("../services/notification.service", () => ({ notifyFollowersOfChapter: vi.fn() }));
vi.mock("../services/session.service", () => ({ isAccountBlocked: () => false }));

import { assertCanAccessChapter } from "../services/storyAccess.service";

const story = { authorId: "author" };
const locked = { status: "PUBLISHED", isMembersOnly: true };
const draft = { status: "DRAFT", isMembersOnly: false };
const person = (id: string) => ({ id, adminRank: null }) as never;

describe("chapter access", () => {
  beforeEach(() => db.membership.count.mockReset().mockResolvedValue(0));

  it("hides drafts from everyone but the author", async () => {
    await expect(assertCanAccessChapter(draft, story, person("reader"))).rejects.toThrow("not found");
    await expect(assertCanAccessChapter(draft, story, person("author"))).resolves.toBeUndefined();
  });

  it("locks members-only chapters for visitors and non-members", async () => {
    await expect(assertCanAccessChapter(locked, story, null)).rejects.toThrow("members only");
    await expect(assertCanAccessChapter(locked, story, person("reader"))).rejects.toThrow("members only");
  });

  it("opens them for members", async () => {
    db.membership.count.mockResolvedValue(1);
    await expect(assertCanAccessChapter(locked, story, person("reader"))).resolves.toBeUndefined();
  });
});
