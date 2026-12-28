// Project: Inkwell
// Location: backend/tests/accountDeletion.test.ts
// Purpose: When an account may not be deleted.

import { beforeEach, describe, expect, it, vi } from "vitest";

const db = vi.hoisted(() => ({
  user: { findUnique: vi.fn() },
  ledgerEntry: { aggregate: vi.fn() },
  payoutRequest: { count: vi.fn() },
  $transaction: vi.fn(),
}));
vi.mock("../config/prisma", () => ({ prisma: db }));
vi.mock("../config/env", () => ({ env: {} }));
vi.mock("../services/email.service", () => ({ sendEmail: vi.fn() }));
vi.mock("../services/session.service", () => ({ isAccountBlocked: () => false }));
vi.mock("../services/token.service", () => ({ signToken: vi.fn() }));
vi.mock("bcryptjs", () => ({ default: { compare: vi.fn(async (given: string) => given === "right"), hash: vi.fn() } }));

import { deleteAccount } from "../services/account.service";

const me = { id: "me", adminRank: null } as never;

describe("deleting an account", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    db.user.findUnique.mockResolvedValue({ passwordHash: "stored" });
    db.ledgerEntry.aggregate.mockResolvedValue({ _sum: { amountCents: 0 } });
    db.payoutRequest.count.mockResolvedValue(0);
  });

  it("needs the right password and no admin role", async () => {
    await expect(deleteAccount(me, "wrong")).rejects.toThrow("password is not correct");
    await expect(deleteAccount({ id: "a", adminRank: "MODERATOR" } as never, "right")).rejects.toThrow("admin team");
    expect(db.$transaction).not.toHaveBeenCalled();
  });

  it("is refused while money is owed", async () => {
    db.ledgerEntry.aggregate.mockResolvedValue({ _sum: { amountCents: 100 } });
    await expect(deleteAccount(me, "right")).rejects.toThrow("still have money");
    db.ledgerEntry.aggregate.mockResolvedValue({ _sum: { amountCents: 0 } });
    db.payoutRequest.count.mockResolvedValue(1);
    await expect(deleteAccount(me, "right")).rejects.toThrow("still have money");
    expect(db.$transaction).not.toHaveBeenCalled();
  });
});
