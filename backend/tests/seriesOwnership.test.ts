// Project: Inkwell
// Location: backend/tests/seriesOwnership.test.ts
// Purpose: A writer can change only their own series, and add only their own
// stories to it. The database is replaced with a stand-in.

import { beforeEach, describe, expect, it, vi } from "vitest";

const db = vi.hoisted(() => ({
  series: { findUnique: vi.fn(), update: vi.fn(), delete: vi.fn() },
  story: { findUnique: vi.fn(), update: vi.fn(), updateMany: vi.fn() },
  $transaction: vi.fn(),
}));
vi.mock("../config/prisma", () => ({ prisma: db }));
// Login checks need secret settings, and these tests do not use them.
vi.mock("../services/session.service", () => ({ isAccountBlocked: () => false }));
vi.mock("../services/storyAccess.service", () => ({ assertWriter: () => {} }));

import {
  addStoryToSeries,
  deleteSeries,
  removeStoryFromSeries,
  updateSeries,
} from "../services/series.service";

const me = { id: "me" } as never;

describe("series ownership", () => {
  beforeEach(() => vi.clearAllMocks());

  it("refuses every change to someone else's series", async () => {
    db.series.findUnique.mockResolvedValue({ id: "s", authorId: "them" });

    await expect(updateSeries(me, "s", { title: "New" })).rejects.toThrow("your own series");
    await expect(deleteSeries(me, "s")).rejects.toThrow("your own series");
    await expect(addStoryToSeries(me, "s", "story", 1)).rejects.toThrow("your own series");
    await expect(removeStoryFromSeries(me, "s", "story")).rejects.toThrow("your own series");

    expect(db.series.update).not.toHaveBeenCalled();
    expect(db.$transaction).not.toHaveBeenCalled();
    expect(db.story.update).not.toHaveBeenCalled();
    expect(db.story.updateMany).not.toHaveBeenCalled();
  });

  it("refuses to add another writer's story", async () => {
    db.series.findUnique.mockResolvedValue({ id: "s", authorId: "me" });
    db.story.findUnique.mockResolvedValue({ id: "story", authorId: "them" });

    await expect(addStoryToSeries(me, "s", "story", 1)).rejects.toThrow("your own stories");
    expect(db.story.update).not.toHaveBeenCalled();
  });
});
