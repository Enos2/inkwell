// Project: Inkwell
// Location: backend/tests/challengeEntry.test.ts
// Purpose: Who may enter or withdraw a story from a writing challenge, and when.
// The database is replaced with a stand-in.

import { beforeEach, describe, expect, it, vi } from "vitest";

const db = vi.hoisted(() => ({
  challenge: { findUnique: vi.fn() },
  story: { findUnique: vi.fn() },
  challengeEntry: { count: vi.fn(), create: vi.fn(), deleteMany: vi.fn() },
}));
vi.mock("../config/prisma", () => ({ prisma: db }));
// These need secret settings, and the tests do not use them.
vi.mock("../services/notification.service", () => ({ createNotification: vi.fn() }));
vi.mock("../services/storyAccess.service", () => ({ assertWriter: () => {} }));

import { enterChallenge, withdrawEntry } from "../services/challenge.service";

const me = { id: "me" } as never;
const day = 24 * 60 * 60 * 1000;
const challenge = (startsIn: number, endsIn: number) => ({
  id: "c",
  startsAt: new Date(Date.now() + startsIn * day),
  endsAt: new Date(Date.now() + endsIn * day),
});

describe("challenge entries", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    db.challenge.findUnique.mockResolvedValue(challenge(-1, 1));
    db.story.findUnique.mockResolvedValue({ id: "story", authorId: "me", status: "PUBLISHED" });
    db.challengeEntry.count.mockResolvedValue(0);
  });

  it("accepts your own story while the challenge is running", async () => {
    await expect(enterChallenge(me, "slug", "story")).resolves.toMatchObject({ entered: true });
  });

  it("is closed before it starts and after it ends", async () => {
    for (const times of [challenge(1, 2), challenge(-2, -1)]) {
      db.challenge.findUnique.mockResolvedValue(times);
      await expect(enterChallenge(me, "slug", "story")).rejects.toThrow("not open");
    }
    expect(db.challengeEntry.create).not.toHaveBeenCalled();
  });

  it("refuses someone else's story and a fourth entry", async () => {
    db.story.findUnique.mockResolvedValue({ id: "story", authorId: "them" });
    await expect(enterChallenge(me, "slug", "story")).rejects.toThrow("your own stories");

    db.story.findUnique.mockResolvedValue({ id: "story", authorId: "me", status: "PUBLISHED" });
    db.challengeEntry.count.mockResolvedValue(3);
    await expect(enterChallenge(me, "slug", "story")).rejects.toThrow("up to 3");
    expect(db.challengeEntry.create).not.toHaveBeenCalled();
  });

  it("refuses a story that is not published", async () => {
    db.story.findUnique.mockResolvedValue({ id: "story", authorId: "me", status: "DRAFT" });
    await expect(enterChallenge(me, "slug", "story")).rejects.toThrow("Publish this story");
    expect(db.challengeEntry.create).not.toHaveBeenCalled();
  });

  it("keeps entries once the challenge has ended", async () => {
    db.challenge.findUnique.mockResolvedValue(challenge(-2, -1));
    await expect(withdrawEntry(me, "slug", "story")).rejects.toThrow("final");
    expect(db.challengeEntry.deleteMany).not.toHaveBeenCalled();
  });
});
