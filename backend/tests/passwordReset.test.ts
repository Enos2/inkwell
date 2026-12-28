// Project: Inkwell
// Location: backend/tests/passwordReset.test.ts
// Purpose: A password reset link works only when it is fresh, unused and of the
// right kind, and asking for one never reveals who has an account.

import { beforeEach, describe, expect, it, vi } from "vitest";

const db = vi.hoisted(() => ({
  emailToken: { findUnique: vi.fn() },
  user: { findUnique: vi.fn() },
  $transaction: vi.fn(),
}));
const sendEmail = vi.hoisted(() => vi.fn());
vi.mock("../config/prisma", () => ({ prisma: db }));
vi.mock("../config/env", () => ({ env: { FRONTEND_URL: "https://example.com" } }));
vi.mock("../services/email.service", () => ({ sendEmail }));
vi.mock("../services/session.service", () => ({ isAccountBlocked: () => false }));
vi.mock("../services/token.service", () => ({ signToken: vi.fn() }));

import { requestPasswordReset, resetPassword } from "../services/account.service";

const good = { id: "t", userId: "u", type: "RESET_PASSWORD", expiresAt: new Date(Date.now() + 60_000), usedAt: null };

describe("password reset", () => {
  beforeEach(() => vi.clearAllMocks());

  it.each([
    ["an unknown link", null],
    ["a used link", { ...good, usedAt: new Date() }],
    ["an expired link", { ...good, expiresAt: new Date(Date.now() - 1000) }],
    ["a link meant for something else", { ...good, type: "VERIFY_EMAIL" }],
  ])("refuses %s and changes nothing", async (_name, record) => {
    db.emailToken.findUnique.mockResolvedValue(record);
    await expect(resetPassword("token", "new-password-1")).rejects.toThrow("invalid or has expired");
    expect(db.$transaction).not.toHaveBeenCalled();
  });

  it("gives the same answer for an unknown email and sends nothing", async () => {
    db.user.findUnique.mockResolvedValue(null);
    await expect(requestPasswordReset("nobody@example.com")).resolves.toEqual({
      message: "If that email is registered, a reset link has been sent",
    });
    expect(sendEmail).not.toHaveBeenCalled();
  });
});
