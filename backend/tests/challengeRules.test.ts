// Project: Inkwell
// Location: backend/tests/challengeRules.test.ts
// Purpose: What the writing challenge forms accept and refuse.

import { describe, expect, it } from "vitest";
import {
  createChallengeSchema,
  listChallengesQuerySchema,
  updateChallengeSchema,
} from "../validators/challenge.validator";

const good = {
  title: "Spring stories",
  prompt: "Write about a new beginning.",
  startsAt: "2026-03-01T00:00:00Z",
  endsAt: "2026-03-31T00:00:00Z",
};

describe("challenge rules", () => {
  it("accepts a complete challenge", () => {
    expect(createChallengeSchema.safeParse(good).success).toBe(true);
  });

  it("refuses an end before the start", () => {
    expect(createChallengeSchema.safeParse({ ...good, endsAt: "2026-02-01T00:00:00Z" }).success).toBe(false);
  });

  it("refuses a change with nothing in it", () => {
    expect(updateChallengeSchema.safeParse({}).success).toBe(false);
  });

  it("limits how many are listed at once", () => {
    expect(listChallengesQuerySchema.safeParse({ limit: "500" }).success).toBe(false);
    expect(listChallengesQuerySchema.parse({})).toMatchObject({ status: "all", page: 1, limit: 12 });
  });
});
