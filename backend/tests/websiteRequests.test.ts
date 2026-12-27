// Project: Inkwell
// Location: backend/tests/websiteRequests.test.ts
// Purpose: The website's list requests must stay within the server's limits, and
// every filter it sends must be one the server reads (unknown ones are dropped
// without an error). Add a line here when a page asks in a new way.

import { describe, expect, it } from "vitest";
import { listChallengesQuerySchema } from "../validators/challenge.validator";
import { analyticsQuerySchema } from "../validators/creator.validator";
import { searchQuerySchema } from "../validators/discovery.validator";
import { featuredQuerySchema } from "../validators/moderation.validator";
import { continueReadingQuerySchema, pageQuerySchema } from "../validators/social.validator";
import { listStoriesQuerySchema } from "../validators/story.validator";

const requests = [
  ["My stories", listStoriesQuerySchema, { limit: "50" }],
  ["Stories by tag", listStoriesQuerySchema, { tag: "fantasy", limit: "24" }],
  ["Writer's stories", listStoriesQuerySchema, { author: "writer", limit: "12", page: "2" }],
  ["Story finder (admin)", listStoriesQuerySchema, { q: "night", mature: "true", limit: "10" }],
  ["Search", searchQuerySchema, { q: "night" }],
  ["Analytics", analyticsQuerySchema, { days: "90" }],
  ["Featured (admin)", featuredQuerySchema, { limit: "20", mature: "true" }],
  ["Challenges", listChallengesQuerySchema, { status: "active", limit: "50" }],
  ["Continue reading", continueReadingQuerySchema, { limit: "20" }],
  ["Blocked people and reports", pageQuerySchema, { limit: "50" }],
  ["Feed and followers", pageQuerySchema, { page: "2", limit: "20" }],
] as const;

describe("website requests", () => {
  it.each(requests)("%s is accepted and fully read", (_name, schema, query) => {
    const parsed = schema.parse(query);
    for (const filter of Object.keys(query)) expect(parsed).toHaveProperty(filter);
  });
});
