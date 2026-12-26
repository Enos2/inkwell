// Project: Inkwell
// Location: backend/tests/readingListOwnership.test.ts
// Purpose: Nobody can change another person's reading list.

import { beforeEach, describe, expect, it, vi } from "vitest";

const db = vi.hoisted(() => ({
  readingList: { findFirst: vi.fn(), delete: vi.fn() },
  readingListItem: { upsert: vi.fn(), deleteMany: vi.fn() },
  story: { findFirst: vi.fn() },
}));
vi.mock("../config/prisma", () => ({ prisma: db }));

import { addStory, deleteList, removeStory } from "../services/readingList.service";

describe("reading list ownership", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    db.readingList.findFirst.mockResolvedValue(null);
  });

  it("refuses changes from someone else and writes nothing", async () => {
    await expect(deleteList("other", "list")).rejects.toThrow("not found");
    await expect(addStory("other", "list", "story")).rejects.toThrow("not found");
    await expect(removeStory("other", "list", "story")).rejects.toThrow("not found");
    expect(db.readingList.delete).not.toHaveBeenCalled();
    expect(db.readingListItem.upsert).not.toHaveBeenCalled();
    expect(db.readingListItem.deleteMany).not.toHaveBeenCalled();
  });
});
