// Project: Inkwell
// Location: backend/tests/readingListVisibility.test.ts
// Purpose: Reading lists must not show strangers stories the rest of the site
// hides. The database is replaced with a stand-in.

import { beforeEach, describe, expect, it, vi } from "vitest";

const db = vi.hoisted(() => ({
  readingList: { findUnique: vi.fn() },
  readingListItem: { findMany: vi.fn() },
}));
vi.mock("../config/prisma", () => ({ prisma: db }));

import { getList } from "../services/readingList.service";

const asked = () => db.readingListItem.findMany.mock.calls[0][0].where.story;

describe("reading list visibility", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    db.readingList.findUnique.mockResolvedValue({ title: "Mine", userId: "owner", user: { displayName: "Owner" } });
    db.readingListItem.findMany.mockResolvedValue([]);
  });

  it("shows strangers only live, non-mature stories", async () => {
    await getList("list", null);
    expect(asked()).toEqual({ status: "PUBLISHED", author: { status: "ACTIVE" }, isMature: false });
  });

  it("lets the owner see mature stories, but not hidden or banned ones", async () => {
    await getList("list", "owner");
    expect(asked()).toEqual({ status: "PUBLISHED", author: { status: "ACTIVE" } });
  });
});
