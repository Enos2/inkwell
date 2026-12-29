// Project: Inkwell
// Location: backend/tests/readingListRename.test.ts
// Purpose: Only the owner can rename a reading list.

import { describe, expect, it, vi } from "vitest";

const db = vi.hoisted(() => ({ readingList: { findFirst: vi.fn(), update: vi.fn() } }));
vi.mock("../config/prisma", () => ({ prisma: db }));

import { renameList } from "../services/readingList.service";

describe("renaming a reading list", () => {
  it("works for the owner and nobody else", async () => {
    db.readingList.findFirst.mockResolvedValueOnce(null);
    await expect(renameList("other", "l", "Mine now")).rejects.toThrow("not found");
    expect(db.readingList.update).not.toHaveBeenCalled();

    db.readingList.findFirst.mockResolvedValueOnce({ id: "l" });
    await renameList("owner", "l", "Weekend reads");
    expect(db.readingList.update).toHaveBeenCalledWith({ where: { id: "l" }, data: { title: "Weekend reads" } });
  });
});
