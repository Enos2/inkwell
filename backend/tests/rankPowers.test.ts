// Project: Inkwell
// Location: backend/tests/rankPowers.test.ts
// Purpose: Pins down which admin ranks hold the sensitive powers. If you change a
// rank on purpose, update this list too.

import { describe, expect, it } from "vitest";
import { ASSIGNABLE_RANKS, PERMISSION_LIST, RANK_DEFAULTS } from "../config/permissions";

const holders = (permission: (typeof PERMISSION_LIST)[number]) =>
  Object.entries(RANK_DEFAULTS)
    .filter(([, powers]) => powers.includes(permission))
    .map(([rank]) => rank)
    .sort();

const expected = [
  ["BAN_USERS", ["MODERATOR", "SENIOR_ADMIN", "SUPER_ADMIN"]],
  ["DELETE_STORIES", ["SENIOR_ADMIN", "SUPER_ADMIN"]],
  ["MANAGE_ADS", ["AD_MANAGER", "SUPER_ADMIN"]],
  ["TOGGLE_ADSENSE", ["AD_MANAGER", "SUPER_ADMIN"]],
  ["APPROVE_WRITERS", ["EDITOR", "SENIOR_ADMIN", "SUPER_ADMIN"]],
  ["VIEW_ACTIVITY_LOG", ["SENIOR_ADMIN", "SUPER_ADMIN"]],
] as const;

describe("admin rank powers", () => {
  it.each(expected)("%s belongs only to the intended ranks", (permission, ranks) => {
    expect(holders(permission)).toEqual(ranks);
  });

  it("never lets the top rank be handed out", () => {
    expect(ASSIGNABLE_RANKS as readonly string[]).not.toContain("SUPER_ADMIN");
  });
});
