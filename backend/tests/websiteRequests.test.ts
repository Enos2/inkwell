// Project: Inkwell
// Location: backend/tests/websiteRequests.test.ts
// Purpose: The website's list requests must stay within the server's limits.
// Add a line here when a page asks for a list in a new way.

import { describe, expect, it } from "vitest";
import { listChallengesQuerySchema } from "../validators/challenge.validator";
import { featuredQuerySchema } from "../validators/moderation.validator";
import { continueReadingQuerySchema, pageQuerySchema } from "../validators/social.validator";
import { listStoriesQuerySchema } from "../validators/story.validator";

const requests = [
  ["My stories", listStoriesQuerySchema, { limit: "50" }],
  ["Stories by tag", listStoriesQuerySchema, { tag: "fantasy", limit: "24" }],
  ["Featured (admin)", featuredQuerySchema, { limit: "20", mature: "true" }],
  ["Challenges", listChallengesQuerySchema, { status: "active", limit: "50" }],
  ["Continue reading", continueReadingQuerySchema, { limit: "20" }],
  ["Blocked people and reports", pageQuerySchema, { limit: "50" }],
  ["Feed and followers", pageQuerySchema, { page: "2", limit: "20" }],
] as const;

describe("website requests", () => {
  it.each(requests)("%s is accepted", (_name, schema, query) => {
    expect(schema.safeParse(query).success).toBe(true);
  });
});
