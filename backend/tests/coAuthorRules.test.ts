// Project: Inkwell
// Location: backend/tests/coAuthorRules.test.ts
// Purpose: Who may edit a story, and who may manage its co-authors. The database
// is replaced with a stand-in.

import { beforeEach, describe, expect, it, vi } from "vitest";

const db = vi.hoisted(() => ({
  story: { findUnique: vi.fn() },
  user: { findUnique: vi.fn() },
  userBlock: { findFirst: vi.fn() },
  storyCollaborator: { findUnique: vi.fn(), findMany: vi.fn(), create: vi.fn(), deleteMany: vi.fn() },
}));
vi.mock("../config/prisma", () => ({ prisma: db }));
// These need secret settings, and the tests do not use them.
vi.mock("../services/notification.service", () => ({ createNotification: vi.fn() }));
vi.mock("../services/session.service", () => ({ isAccountBlocked: () => false }));

import { canEditStory, inviteCollaborator, removeCollaborator } from "../services/collaborator.service";

const me = { id: "me", displayName: "Me" } as never;
const writer = { id: "friend", username: "friend", writerStatus: "APPROVED", adminRank: null };

describe("co-author rules", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    db.story.findUnique.mockResolvedValue({ id: "s", authorId: "me", title: "Story" });
    db.user.findUnique.mockResolvedValue(writer);
    db.userBlock.findFirst.mockResolvedValue(null);
    db.storyCollaborator.findMany.mockResolvedValue([]);
  });

  it("lets only the writer and accepted co-authors edit", async () => {
    expect(await canEditStory("me", "s", "me")).toBe(true);
    for (const [link, allowed] of [[{ status: "ACCEPTED" }, true], [{ status: "PENDING" }, false], [null, false]] as const) {
      db.storyCollaborator.findUnique.mockResolvedValue(link);
      expect(await canEditStory("friend", "s", "me")).toBe(allowed);
    }
  });

  it("stops anyone else from inviting or removing", async () => {
    db.story.findUnique.mockResolvedValue({ id: "s", authorId: "them" });
    await expect(inviteCollaborator(me, "s", "friend")).rejects.toThrow("Only the writer");
    await expect(removeCollaborator(me, "s", "friend")).rejects.toThrow("Only the writer");
    expect(db.storyCollaborator.create).not.toHaveBeenCalled();
    expect(db.storyCollaborator.deleteMany).not.toHaveBeenCalled();
  });

  it("refuses blocked people, readers and a sixth co-author", async () => {
    db.userBlock.findFirst.mockResolvedValue({ id: "block" });
    await expect(inviteCollaborator(me, "s", "friend")).rejects.toThrow("cannot invite");

    db.userBlock.findFirst.mockResolvedValue(null);
    db.user.findUnique.mockResolvedValue({ ...writer, writerStatus: "NONE" });
    await expect(inviteCollaborator(me, "s", "friend")).rejects.toThrow("approved writers");

    db.user.findUnique.mockResolvedValue(writer);
    db.storyCollaborator.findMany.mockResolvedValue(Array.from({ length: 5 }, (_, i) => ({ userId: `u${i}`, status: "ACCEPTED" })));
    await expect(inviteCollaborator(me, "s", "friend")).rejects.toThrow("up to 5");
    expect(db.storyCollaborator.create).not.toHaveBeenCalled();
  });
});
