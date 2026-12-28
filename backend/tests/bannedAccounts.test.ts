// Project: Inkwell
// Location: backend/tests/bannedAccounts.test.ts
// Purpose: Which accounts may not use the site.

import { describe, expect, it, vi } from "vitest";

vi.mock("../config/env", () => ({ env: {} }));
vi.mock("../config/prisma", () => ({ prisma: {} }));
vi.mock("../services/token.service", () => ({ verifyToken: vi.fn() }));

import { isAccountBlocked } from "../services/session.service";

const later = new Date(Date.now() + 60_000);
const earlier = new Date(Date.now() - 60_000);

describe("blocked accounts", () => {
  it.each([
    ["an active account", "ACTIVE", null, false],
    ["a banned account", "BANNED", null, true],
    ["a banned account with an old date", "BANNED", earlier, true],
    ["a suspension with no end", "SUSPENDED", null, true],
    ["a running suspension", "SUSPENDED", later, true],
    ["a finished suspension", "SUSPENDED", earlier, false],
  ])("%s", (_name, status, bannedUntil, blocked) => {
    expect(isAccountBlocked({ status, bannedUntil })).toBe(blocked);
  });
});
