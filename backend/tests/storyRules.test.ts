// Project: Inkwell
// Location: backend/tests/storyRules.test.ts
// Purpose: What the story forms and story lists accept.

import { describe, expect, it } from "vitest";
import {
  createStorySchema,
  listStoriesQuerySchema,
  updateStorySchema,
} from "../validators/story.validator";

describe("story rules", () => {
  it("fills in sensible defaults", () => {
    expect(createStorySchema.parse({ title: "Night" })).toMatchObject({
      language: "en",
      isMature: false,
      kind: "STORY",
      tags: [],
    });
  });

  it("limits tags and refuses insecure covers", () => {
    const tags = Array.from({ length: 11 }, (_, index) => `tag${index}`);
    expect(createStorySchema.safeParse({ title: "Night", tags }).success).toBe(false);
    expect(createStorySchema.safeParse({ title: "Night", coverUrl: "http://example.com/a.jpg" }).success).toBe(false);
  });

  it("refuses a change with nothing in it", () => {
    expect(updateStorySchema.safeParse({}).success).toBe(false);
  });

  it("hides mature stories unless asked and caps the page size", () => {
    expect(listStoriesQuerySchema.parse({}).mature).toBe(false);
    expect(listStoriesQuerySchema.parse({ mature: "true" }).mature).toBe(true);
    expect(listStoriesQuerySchema.safeParse({ limit: "1000" }).success).toBe(false);
  });
});
