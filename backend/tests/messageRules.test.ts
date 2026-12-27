// Project: Inkwell
// Location: backend/tests/messageRules.test.ts
// Purpose: Who may send a private message. The database is replaced with a
// stand-in.

import { beforeEach, describe, expect, it, vi } from "vitest";

const db = vi.hoisted(() => ({
  user: { findUnique: vi.fn() },
  userBlock: { findFirst: vi.fn() },
  message: { count: vi.fn() },
  conversation: { upsert: vi.fn() },
}));
const blocked = vi.hoisted(() => vi.fn());
vi.mock("../config/prisma", () => ({ prisma: db }));
// Login checks need secret settings, so the banned check is a stand-in too.
vi.mock("../services/session.service", () => ({ isAccountBlocked: blocked }));

import { sendMessageToUser } from "../services/message.service";

const me = { id: "me" } as never;
const send = () => sendMessageToUser(me, "friend", "Hello");

describe("private messages", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    blocked.mockReturnValue(false);
    db.user.findUnique.mockResolvedValue({ id: "friend" });
    db.userBlock.findFirst.mockResolvedValue(null);
    db.message.count.mockResolvedValue(0);
  });

  it("is refused when either person has blocked the other", async () => {
    db.userBlock.findFirst.mockResolvedValue({ blockerId: "me" });
    await expect(send()).rejects.toThrow("You have blocked this user");
    db.userBlock.findFirst.mockResolvedValue({ blockerId: "friend" });
    await expect(send()).rejects.toThrow("cannot message this user");
    expect(db.conversation.upsert).not.toHaveBeenCalled();
  });

  it("is refused to yourself or to a banned account", async () => {
    db.user.findUnique.mockResolvedValue({ id: "me" });
    await expect(send()).rejects.toThrow("yourself");
    db.user.findUnique.mockResolvedValue({ id: "friend" });
    blocked.mockReturnValue(true);
    await expect(send()).rejects.toThrow("User not found");
    expect(db.conversation.upsert).not.toHaveBeenCalled();
  });

  it("is limited to 20 a minute", async () => {
    db.message.count.mockResolvedValue(20);
    await expect(send()).rejects.toThrow("too fast");
    expect(db.conversation.upsert).not.toHaveBeenCalled();
  });
});
